import * as THREE from 'three';

// -----------------------------------------------------------------------------
// Postprocess — the pixel-art look.
//
// The building is rendered small (one "pixel" is PIXEL screen pixels across)
// and blown back up without smoothing. On the way, every pixel is:
//
//   · shaded by a cheap contact shadow from the depth buffer,
//   · snapped to the nearest colour of a fixed palette built from the logo,
//     with a 4 x 4 ordered dither to stand in for the shades in between,
//   · and outlined in ink wherever the depth breaks, like the edge of a sprite.
//
// It is one fullscreen pass with no addon dependencies, and it fails soft: if
// depth textures are not available it renders straight to the screen. `P`
// toggles it, which is the quickest way to see what it is doing.
// -----------------------------------------------------------------------------

/** Screen pixels per art pixel. 3 is chunky and readable; 2 is finer; 4 is very retro. */
export const PIXEL = 3;

const VERT = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

// The palette every pixel is snapped to: the logo colours in a few shades each,
// neutrals from ink to cream, the poster yellow, and a short skin ramp so that
// people still look like people. To change the look of the whole building,
// change this list (and PALETTE_N).
const PALETTE_HEX = ['0d0d11', '1b1b2a', '3a3744', '6b6557', 'a39a88', 'd9d0ba', 'f2ecdc', 'fbf8ef', '16297a', '2b4fd1', '6f8bea', 'a9b9f3', '3a2466', '6e45b0', '9e6fd8', 'c6a8ec', 'e6d8f7', '1f7f92', '3fc8d8', '9fe6ec', '3f7a4a', '6fae72', '8cc98a', 'b9e3b0', 'ddf3d6', 'f4d23c', 'b8982a', 'f6d3b4', 'e0a882', 'b37a56', '7a4e38', '4a2e26', 'ef93a4'];

const FRAG = /* glsl */`
precision highp float;

#define PALETTE_N 33

uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform vec2  uTexel;        // one low-res pixel, in uv
uniform vec2  uGrid;         // low-res size in pixels
uniform float uNear;
uniform float uFar;
uniform float uInk;
uniform float uDither;
uniform float uAO;
uniform float uAORadius;
uniform vec2  uRevealC;
uniform float uRevealR;
uniform float uRevealSoft;
uniform float uPersp;
uniform vec3  uPalette[PALETTE_N];

varying vec2 vUv;

float viewDepth(vec2 uv) {
  float d = texture2D(tDepth, uv).x;
  if (uPersp > 0.5) {
    float z = d * 2.0 - 1.0;
    return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear));
  }
  return uNear + d * (uFar - uNear);
}

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

// Contact shadow from the depth buffer, eight taps on a golden-angle disc.
float occlusion(vec2 uv, float dC, vec2 grad, vec2 gradInv) {
  if (uAO <= 0.0) return 1.0;
  float occ = 0.0;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float ang = fi * 2.39996323;
    float rad = uAORadius * sqrt((fi + 0.5) / 8.0);
    vec2 off = vec2(cos(ang), sin(ang)) * rad;
    off.y *= uTexel.y / uTexel.x;
    float predicted = uPersp > 0.5
      ? 1.0 / max(1.0 / dC + dot(off / uTexel, gradInv), 1e-4)
      : dC + dot(off / uTexel, grad);
    float diff = predicted - viewDepth(uv + off);
    occ += clamp(diff / 0.42, 0.0, 1.0) * (1.0 - smoothstep(1.4, 3.0, diff));
  }
  return clamp(1.0 - (occ / 8.0) * uAO, 0.0, 1.0);
}

vec3 toSRGB(vec3 c) {
  return mix(c * 12.92,
             1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055,
             step(vec3(0.0031308), c));
}

// 4 x 4 ordered dither, the classic pixel-art way to fake an in-between shade.
float bayer(vec2 p) {
  vec2 q = floor(mod(p, 4.0));
  float i = q.x + q.y * 4.0;
  float v = 0.0;
  if (i < 0.5) v = 0.0; else if (i < 1.5) v = 8.0; else if (i < 2.5) v = 2.0; else if (i < 3.5) v = 10.0;
  else if (i < 4.5) v = 12.0; else if (i < 5.5) v = 4.0; else if (i < 6.5) v = 14.0; else if (i < 7.5) v = 6.0;
  else if (i < 8.5) v = 3.0; else if (i < 9.5) v = 11.0; else if (i < 10.5) v = 1.0; else if (i < 11.5) v = 9.0;
  else if (i < 12.5) v = 15.0; else if (i < 13.5) v = 7.0; else if (i < 14.5) v = 13.0; else v = 5.0;
  return (v + 0.5) / 16.0 - 0.5;
}

vec3 nearest(vec3 c) {
  vec3 best = uPalette[0];
  float bd = 1e9;
  for (int i = 0; i < PALETTE_N; i++) {
    vec3 d = c - uPalette[i];
    // weight green a little, as the eye does
    float dist = dot(d * d, vec3(0.9, 1.25, 0.85));
    if (dist < bd) { bd = dist; best = uPalette[i]; }
  }
  return best;
}

void main() {
  // The scene was rendered small; read it at the centre of its own pixel so
  // every screen pixel inside one block gets exactly the same answer.
  vec2 cell = floor(vUv * uGrid);
  vec2 uv = (cell + 0.5) / uGrid;
  vec3 col = texture2D(tDiffuse, uv).rgb;

  float dC = viewDepth(uv);
  float dR = viewDepth(uv + vec2(uTexel.x, 0.0));
  float dL = viewDepth(uv - vec2(uTexel.x, 0.0));
  float dU = viewDepth(uv + vec2(0.0, uTexel.y));
  float dD = viewDepth(uv - vec2(0.0, uTexel.y));
  float inWorld = step(dC, uFar * 0.995);

  vec2 grad = vec2((dR - dL) * 0.5, (dU - dD) * 0.5);
  vec2 gradInv = vec2((1.0 / dR - 1.0 / dL) * 0.5, (1.0 / dU - 1.0 / dD) * 0.5);
  col *= mix(1.0, occlusion(uv, dC, grad, gradInv), inWorld);

  // The render target holds linear light, brighter than a screen can show.
  // Roll the highlights off (a filmic curve) before converting, or pale walls
  // clip to yellow and then snap to the wrong palette entry.
  col *= 0.74;
  col = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
  col = toSRGB(col);
  // a little more punch before snapping, so mid-tones land on the brights
  float L = luma(col);
  col = mix(vec3(L), col, 1.12);
  col = clamp((col - 0.5) * 1.04 + 0.515, 0.0, 1.0);

  col = nearest(col + bayer(cell) * uDither);

  // One-pixel outline wherever depth breaks: the silhouette line of a sprite.
  float edge;
  if (uPersp > 0.5) {
    float iC = 1.0 / dC;
    float lap = abs(1.0 / dR + 1.0 / dL - 2.0 * iC) + abs(1.0 / dU + 1.0 / dD - 2.0 * iC);
    edge = step(0.16, lap * dC * dC / max(1.0, dC * 0.05));
  } else {
    edge = step(0.3, abs(dR - dC) + abs(dL - dC) + abs(dU - dC) + abs(dD - dC));
  }
  col = mix(col, uPalette[0], edge * inWorld * uInk);

  if (uRevealR < 4.0) {
    float aspect = uTexel.x > 0.0 ? uGrid.x / uGrid.y : 1.0;
    float dr = distance(uv * vec2(aspect, 1.0), uRevealC * vec2(aspect, 1.0));
    float m = step(dr, uRevealR + uRevealSoft * 0.5 * (bayer(cell) + 0.5) * 2.0);
    col = mix(uPalette[0], col, m);
  }

  gl_FragColor = vec4(col, 1.0);
}`;

export class Postprocess {
  constructor(renderer) {
    this.renderer = renderer;
    this.enabled = true;
    this.ok = false;

    try {
      const size = renderer.getDrawingBufferSize(new THREE.Vector2());
      // A half-float target needs an extension to be *renderable*, and some
      // phones (older iPhones in particular) do not have it. Rendering into an
      // incomplete target produces nothing at all — a black screen with the
      // interface floating over it — so check, and use 8-bit where we must.
      const caps = renderer.capabilities;
      const ext = renderer.extensions;
      const halfOk = caps.isWebGL2
        ? (ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float'))
        : ext.has('EXT_color_buffer_half_float');
      this.target = new THREE.WebGLRenderTarget(size.x, size.y, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        type: halfOk ? THREE.HalfFloatType : THREE.UnsignedByteType,
        colorSpace: THREE.LinearSRGBColorSpace,
      });
      this.target.depthTexture = new THREE.DepthTexture(size.x, size.y);
      this.target.depthTexture.format = THREE.DepthFormat;
      this.target.depthTexture.type = THREE.UnsignedIntType;

      this.target.depthTexture.minFilter = THREE.NearestFilter;
      this.target.depthTexture.magFilter = THREE.NearestFilter;

      this.uniforms = {
        tDiffuse: { value: this.target.texture },
        tDepth: { value: this.target.depthTexture },
        uTexel: { value: new THREE.Vector2(1 / size.x, 1 / size.y) },
        uGrid: { value: new THREE.Vector2(size.x, size.y) },
        uNear: { value: 0.1 },
        uFar: { value: 200 },
        uInk: { value: 1.0 },
        uDither: { value: 0.085 },
        uAO: { value: 0.7 },
        uAORadius: { value: 0.012 },
        uRevealC: { value: new THREE.Vector2(0.5, 0.5) },
        uRevealR: { value: 9.0 },
        uRevealSoft: { value: 0.14 },
        uPersp: { value: 0 },
        uPalette: { value: PALETTE_HEX.map((h) => new THREE.Color().setStyle('#' + h, THREE.LinearSRGBColorSpace)) },
      };

      const quad = new THREE.BufferGeometry();
      quad.setAttribute('position', new THREE.BufferAttribute(
        new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
      quad.setAttribute('uv', new THREE.BufferAttribute(
        new Float32Array([0, 0, 2, 0, 0, 2]), 2));

      this.scene = new THREE.Scene();
      this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.mesh = new THREE.Mesh(quad, new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, uniforms: this.uniforms,
        depthTest: false, depthWrite: false,
      }));
      this.mesh.frustumCulled = false;
      this.scene.add(this.mesh);
      this.ok = true;
    } catch (e) {
      console.warn('[post] pixel pass unavailable, rendering direct:', e);
      this.ok = false;
    }
  }

  setSize(w, h) {
    if (!this.ok) return;
    // sized in CSS pixels on purpose: an art pixel should be the same size on
    // a retina laptop as on an ordinary monitor
    const bw = Math.max(64, Math.round(w / PIXEL)), bh = Math.max(64, Math.round(h / PIXEL));
    this.target.setSize(bw, bh);
    this.uniforms.uTexel.value.set(1 / bw, 1 / bh);
    this.uniforms.uGrid.value.set(bw, bh);
  }

  render(scene, camera, dt) {
    const r = this.renderer;
    if (!this.ok || !this.enabled) { r.setRenderTarget(null); r.render(scene, camera); return; }
    this.uniforms.uNear.value = camera.near;
    this.uniforms.uFar.value = camera.far;
    this.uniforms.uPersp.value = camera.isPerspectiveCamera ? 1 : 0;
    r.setRenderTarget(this.target);
    r.clear();
    r.render(scene, camera);
    // First frame only: make sure the target can actually be drawn into. If
    // it cannot, give up on the painted pass rather than show a black screen.
    if (!this._checked) {
      this._checked = true;
      try {
        const gl = r.getContext();
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          console.warn('[post] render target incomplete on this device, rendering direct');
          this.ok = false;
          r.setRenderTarget(null);
          r.render(scene, camera);
          return;
        }
      } catch { /* the check is a courtesy */ }
    }
    r.setRenderTarget(null);
    r.render(this.scene, this.camera);
  }

  /** Scale the expensive terms with the engine's quality tier. */
  setQuality(s) {
    const u = this.uniforms;
    if (!u) return;
    if (u.uAO) u.uAO.value = Math.min(s.ao ?? 0.7, 0.7);
  }

  /**
   * Show only a circle of the frame, centred on a screen point.
   * `radius` is in screen heights; anything at or above 4 disables the effect.
   */
  setReveal(cx, cy, radius, soft = 0.14) {
    const u = this.uniforms;
    if (!u?.uRevealR) return;
    u.uRevealC.value.set(cx, cy);
    u.uRevealR.value = radius;
    u.uRevealSoft.value = soft;
  }

  clearReveal() { this.setReveal(0.5, 0.5, 9.0); }

  toggle() { this.enabled = !this.enabled; return this.enabled; }
}
