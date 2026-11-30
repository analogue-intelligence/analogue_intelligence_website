import * as THREE from 'three';
import { DEFAULT_APPEARANCE, buildOf } from './appearance.js';
import { tex } from '../world/textures.js';

let _brush = null;
function brushworkMap() {
  if (!_brush) _brush = tex('brushwork', { repeat: [1, 1] });
  return _brush;
}

// -----------------------------------------------------------------------------
// figure.js — one chibi, built to order.
//
// Proportions are the whole game here. The first version was about two and a
// half heads tall, which is stylised but still reads as a small adult: the head
// was not big enough to be the thing you look at, and the limbs were long
// enough to look like limbs. These are just under two heads — an oversized
// round skull, a body barely taller than it, and short thick limbs that read as
// gestures rather than anatomy. Everything else scales from HEAD_R, so the
// whole silhouette can be retuned from one number.
//
// Big head, short limbs, chunky silhouette: the Animal Crossing read. Everything
// the character creator can change is a parameter here — skin, hair style and
// colour, coat, trousers, accessory, build and height — and the same function
// makes the player, the Curator and the three team members.
//
// Returns { group, parts, animate } where animate(t, moving, pace) drives a
// walk cycle, an idle breath and a blink.
// -----------------------------------------------------------------------------

// The single number the whole figure is built around, and the factor that
// carries the hair and the accessories along with it.
const HEAD_R = 0.78;
const HS = HEAD_R / 0.63;
// Half-extent of the painted face patch, in radians round the skull.
const FACE_HALF_W = 0.84;
const FACE_HALF_H = 0.66;

export function buildFigure(opts = {}) {
  const a = { ...DEFAULT_APPEARANCE, ...opts };
  const b = buildOf(a.build);
  const skin = a.skin;
  const coat = a.coat;
  const trim = shade(coat, -0.22);

  const M = (c, o = {}) => new THREE.MeshStandardMaterial({
    map: o.bare ? null : brushworkMap(),
    normalMap: null,
    color: c, roughness: o.roughness ?? 0.88, metalness: 0,
    emissive: o.emissive ?? '#000000', emissiveIntensity: o.emissiveIntensity ?? 0,
    flatShading: o.flat ?? false,
    transparent: o.opacity !== undefined, opacity: o.opacity ?? 1,
  });

  const group = new THREE.Group();
  const skinMat = M(skin);
  const coatMat = M(coat, { roughness: 0.92 });
  const trimMat = M(trim, { roughness: 0.92 });
  const hairMat = M(a.hairColor, { roughness: 0.95 });

  // ---------------------------------------------------------------- legs ---
  // Short and thick. A chibi's legs are a suggestion that it can walk, not a
  // mechanism — most of the motion reads off the body bob and the shoes.
  const legGeo = new THREE.CylinderGeometry(0.19 * b.body, 0.22 * b.body, 0.52, 8);
  const legMat = M(a.trousers);
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.24, 0.34, 0);
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.24, 0.34, 0);

  // Rounded rather than boxy — a squashed sphere with a slight forward stretch
  // reads as a little boot and softens the whole silhouette at the ground.
  const shoeGeo = new THREE.SphereGeometry(0.23, 14, 10);
  const shoeMat = M(shade(a.trousers, -0.4), { roughness: 0.6 });
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat);
  shoeL.position.set(-0.24, 0.14, 0.06); shoeL.scale.set(0.82, 0.66, 1.15);
  const shoeR = new THREE.Mesh(shoeGeo, shoeMat);
  shoeR.position.set(0.24, 0.14, 0.06); shoeR.scale.set(0.82, 0.66, 1.15);

  // ---------------------------------------------------------------- body ---
  // Barely taller than the head, and wider at the bottom, so the whole figure
  // is a stable little pear with a ball on top.
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48 * b.shoulder, 0.7 * b.body, 1.02, 12), coatMat);
  body.position.y = 1.24;
  // a soft dome across the bottom so the silhouette is a pear rather than a tin
  const bodyCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.7 * b.body, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    coatMat);
  bodyCap.position.y = 0.74;
  bodyCap.scale.y = 0.42;

  const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.71 * b.body, 0.72 * b.body, 0.12, 14), trimMat);
  hem.position.y = 0.75;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.52, 0.19, 12), trimMat);
  collar.position.y = 1.79;
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.86, 0.06), trimMat);
  placket.position.set(0, 1.26, 0.5 * b.body);

  // Two buttons down the front. Tiny, but they are what turns a coloured
  // cylinder into a coat.
  const buttonMat = M(shade(coat, 0.45), { roughness: 0.5 });
  const buttons = [1.46, 1.14].map((y) => {
    const bt = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), buttonMat);
    bt.position.set(0, y, (y > 1.3 ? 0.515 : 0.565) * b.body);
    bt.scale.z = 0.5;
    return bt;
  });

  // ---------------------------------------------------------------- arms ---
  const armGeo = new THREE.CylinderGeometry(0.155 * b.shoulder, 0.185 * b.shoulder, 0.66, 8);
  // The tilt was inverted: a positive Z rotation swings the *top* of the arm
  // outward and the bottom in, so the shoulders splayed while the hands tucked
  // under the body and did not meet the sleeve. Narrow at the shoulder, open at
  // the hand, which is also the friendlier shape.
  const armL = new THREE.Mesh(armGeo, coatMat);
  armL.position.set(-0.5 * b.shoulder, 1.4, 0); armL.rotation.z = -0.26;
  const armR = new THREE.Mesh(armGeo, coatMat);
  armR.position.set(0.5 * b.shoulder, 1.4, 0); armR.rotation.z = 0.26;

  // Mitten hands: a squashed sphere reads rounder and cuter than a ball, and
  // sits exactly where the sleeve ends.
  const handGeo = new THREE.SphereGeometry(0.2, 12, 10);
  const handL = new THREE.Mesh(handGeo, skinMat);
  handL.position.set(-0.585 * b.shoulder, 1.07, 0.02); handL.scale.set(1, 0.86, 1.1);
  const handR = new THREE.Mesh(handGeo, skinMat);
  handR.position.set(0.585 * b.shoulder, 1.07, 0.02); handR.scale.set(1, 0.86, 1.1);

  // a soft shoulder cap so the torso does not end in a hard rim
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.49 * b.shoulder, 14, 10), coatMat);
  shoulders.position.y = 1.72; shoulders.scale.set(1, 0.62, 0.92);

  // ---------------------------------------------------------------- head ---
  // No neck, and deliberately oversized: the head should be the first thing the
  // eye lands on and roughly half the figure's height.
  const head = new THREE.Group(); head.position.y = 2.26;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(HEAD_R, 20, 16), skinMat);
  skull.scale.set(1, 0.96, 0.93);
  // The face is painted on a curved patch that hugs the front of the skull,
  // not on a flat card standing in front of it. A card only lines up with the
  // head when you look at it square-on; from the three-quarter view the game
  // camera actually uses, the features slid off the side of the face. The
  // patch is the skull's own surface, a hair larger, so the eyes stay where
  // eyes go from every angle.
  const faceOpen = faceTexture(a, false);
  const faceShut = faceTexture(a, true);
  const faceMat = new THREE.MeshBasicMaterial({
    map: faceOpen, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  });
  const face = new THREE.Mesh(
    new THREE.SphereGeometry(HEAD_R * 1.012, 20, 14,
      Math.PI / 2 - FACE_HALF_W, FACE_HALF_W * 2, Math.PI / 2 - FACE_HALF_H, FACE_HALF_H * 2),
    faceMat);
  face.scale.copy(skull.scale);
  face.renderOrder = 3;
  const ear = (s) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.13 * HS, 8, 6), skinMat);
    e.position.set(s * 0.6 * HS, 0, -0.02); e.scale.set(0.6, 1, 0.8);
    return e;
  };
  head.add(skull, face, ear(-1), ear(1));

  // Hair and head-worn accessories were authored against the old 0.63 skull, so
  // they ride in a scaled group rather than needing every offset rewritten.
  const headArt = new THREE.Group();
  headArt.scale.setScalar(HS);
  head.add(headArt);
  addHair(headArt, a, hairMat, M);
  addAccessory(headArt, group, a, M, skinMat, b);

  group.add(legL, legR, shoeL, shoeR, hem, body, bodyCap, shoulders, collar, placket,
    ...buttons, armL, armR, handL, handR, head);
  // Only the bulk of the body casts. Eighteen tiny shadow casters per person,
  // times five people, is a real cost for shadows of an ear.
  for (const o of [body, hem, head, legL, legR, armL, armR]) {
    o.traverse?.((c) => { if (c.isMesh) c.castShadow = true; });
    if (o.isMesh) o.castShadow = true;
  }
  group.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
  group.scale.setScalar(a.height ?? 1);

  const blinkEvery = 3.1 + Math.random() * 2.2;
  const blinkPhase = Math.random() * 5;
  const doubleBlink = Math.random() < 0.35;

  const baseHeadY = head.position.y;
  const baseBodyY = body.position.y;

  return {
    group,
    appearance: a,
    parts: { head, body, bodyCap, shoulders, armL, armR, legL, legR, shoeL, shoeR, handL, handR },
    /**
     * t: seconds. moving: whether to run the walk cycle. pace: speed as a
     * fraction of walking pace (1 = walk, ~1.7 = run), which quickens the
     * step and deepens the bounce.
     */
    animate(t, moving, pace = 1) {
      const run = Math.min(Math.max(pace, 0.6), 1.8);
      const amp = moving ? 0.5 + 0.12 * run : 0;
      const beat = t * (7.2 + 2.6 * run);
      const s = Math.sin(beat);
      legL.rotation.x = s * amp; legR.rotation.x = -s * amp;
      shoeL.position.z = 0.07 + s * amp * 0.22; shoeR.position.z = 0.07 - s * amp * 0.22;
      shoeL.position.y = 0.14 + Math.max(0, -s) * amp * 0.1;
      shoeR.position.y = 0.14 + Math.max(0, s) * amp * 0.1;
      armL.rotation.x = -s * amp * 0.9; armR.rotation.x = s * amp * 0.9;
      handL.position.z = 0.02 + s * amp * 0.26; handR.position.z = 0.02 - s * amp * 0.26;

      // A bounce on every step while walking; a slow breath when standing.
      const bob = moving ? Math.abs(Math.sin(beat)) * 0.06 * run : Math.sin(t * 1.6) * 0.02;
      head.position.y = baseHeadY + bob;
      body.position.y = baseBodyY + bob * 0.5;
      shoulders.position.y = 1.72 + bob * 0.5;
      bodyCap.position.y = 0.74 + bob * 0.35;
      // the head sways with the step, and tips a little to one side at rest
      head.rotation.z = moving ? Math.sin(beat * 0.5) * 0.045 : Math.sin(t * 0.8) * 0.035;
      head.rotation.x = moving ? 0.05 * run : Math.sin(t * 0.55 + 1.3) * 0.02;

      // Blink: shut for a tenth of a second, every three to five seconds, on a
      // rhythm that is each figure's own so a room of people does not blink
      // in unison.
      const cycle = (t + blinkPhase) % blinkEvery;
      const shut = cycle < 0.11 || (cycle > 0.3 && cycle < 0.38 && doubleBlink);
      const want = shut ? faceShut : faceOpen;
      if (faceMat.map !== want) { faceMat.map = want; }
    },
  };
}

// ---------------------------------------------------------------------------
// Hair.
//
// Coordinates in here are in a space where the skull has radius 0.63 (the
// whole hair group rides in a scaled child of the head). The eyes sit at about
// y = -0.02 and the brow at about y = 0.14 in this space, so nothing at the
// front may hang below FRINGE_FLOOR or the face ends up inside the hair.
//
// Every style is the same three ideas, which is what makes them read as hair
// rather than as a helmet:
//
//   1. a cap that is clearly bigger than the skull, so the hair has volume and
//      throws its own outline,
//   2. a fringe made of separate rounded tufts along the hairline, so the edge
//      over the forehead is scalloped instead of a straight cut,
//   3. one or two pieces that break the silhouette: a cowlick, a bun, tails.
// ---------------------------------------------------------------------------
const FRINGE_FLOOR = 0.2;
const CAP_R = 0.705;

/** A rounded lump of hair: a sphere, squashed and turned. */
function tuft(mat, x, y, z, sx, sy, sz, rz = 0, rx = 0, r = 0.2) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.set(rx, 0, rz);
  return m;
}

/**
 * A row of tufts along the front hairline.
 * `drop` is how far each one hangs (in order, left to right as you face the
 * figure); the row follows the curve of the forehead.
 */
function fringe(head, mat, drops, o = {}) {
  const n = drops.length;
  const span = o.span ?? 1.5;                 // radians of forehead covered
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    const ang = t * span;
    const drop = drops[i];
    const r = 0.6;
    const y = Math.max(0.47 - drop * 0.5, FRINGE_FLOOR + 0.15 * drop);
    head.add(tuft(mat,
      Math.sin(ang) * r, y, Math.cos(ang) * r * 0.94,
      (o.width ?? 1.0), 0.62 + drop * 1.1, 0.62,
      -ang * 0.35 + (o.sweep ?? 0), 0.25, 0.19));
  }
}

function addHair(head, a, hairMat, M) {
  const style = a.hairStyle ?? 'crop';
  // under a hat, anything that stands up off the crown would poke through it
  const hat = a.accessory === 'beanie';
  if (style === 'shaved') return addShaved(head, a, M);

  // The cap: over the top and down the back to the nape, stopping above the
  // brow at the front. theta = PI..2PI is the rear half in three's sphere
  // winding, so the back piece can come low without ever crossing the face.
  const crown = new THREE.Mesh(new THREE.SphereGeometry(CAP_R, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.40), hairMat);
  crown.position.y = 0.035;
  const back = new THREE.Mesh(
    new THREE.SphereGeometry(CAP_R + 0.008, 20, 10, Math.PI, Math.PI, Math.PI * 0.38, Math.PI * 0.36), hairMat);
  back.position.y = 0.035;
  head.add(crown, back);
  // sideburns: a small lock in front of each ear closes the gap between the
  // cap and the cheek, which is where a bare skull used to show through
  for (const s of [-1, 1]) head.add(tuft(hairMat, s * 0.62, 0.12, 0.14, 0.55, 1.25, 1.0, 0, 0, 0.22));

  switch (style) {
    case 'crop': return addCrop(head, hairMat, hat);
    case 'bob': return addBob(head, hairMat);
    case 'bun': return addBun(head, hairMat, M, hat);
    case 'curls': return addCurls(head, hairMat, hat);
    case 'long': return addLong(head, hairMat);
    case 'tails': return addTails(head, hairMat, M);
    case 'puffs': return addPuffs(head, hairMat, hat);
    default: return undefined;
  }
}

function addCrop(head, mat, hat) {
  // swept to one side, shortest at the parting
  fringe(head, mat, [0.5, 0.42, 0.3, 0.18, 0.1], { sweep: -0.28, span: 1.55 });
  if (hat) return;
  // the cowlick that never lies flat
  head.add(tuft(mat, 0.1, 0.74, -0.02, 0.5, 1.15, 0.5, -0.5, 0, 0.16));
  head.add(tuft(mat, -0.02, 0.72, -0.08, 0.45, 0.9, 0.45, 0.35, 0, 0.14));
}

function addBob(head, mat) {
  // a blunt fringe straight across, and length to the jaw
  fringe(head, mat, [0.42, 0.5, 0.52, 0.52, 0.5, 0.42], { span: 1.62, width: 0.95 });
  for (const s of [-1, 1]) {
    head.add(tuft(mat, s * 0.62, -0.14, -0.02, 0.5, 1.7, 0.95, 0, 0, 0.3));
    head.add(tuft(mat, s * 0.56, -0.5, 0.04, 0.9, 0.8, 0.9, 0, 0, 0.2));     // the curl-under
  }
  head.add(tuft(mat, 0, -0.2, -0.32, 1.06, 1.25, 0.72, 0, 0, 0.44));
}

function addBun(head, mat, M, hat) {
  // a top-knot, right on the crown (or low at the back, under a hat), with a
  // band in the lab's violet
  const by = hat ? 0.1 : 0.86, bz = hat ? -0.78 : -0.1;
  head.add(tuft(mat, 0, by, bz, 1, 0.92, 1, 0, 0, 0.27));
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 8, 16), M('#9e6fd8', { roughness: 0.85 }));
  band.position.set(0, hat ? 0.1 : 0.69, hat ? -0.62 : -0.08);
  band.rotation.x = hat ? 0 : Math.PI / 2;
  head.add(band);
  // a centre parting, and two loose strands in front of the ears
  fringe(head, mat, [0.36, 0.14, 0.14, 0.36], { span: 1.5 });
  for (const s of [-1, 1]) head.add(tuft(mat, s * 0.6, -0.12, 0.14, 0.42, 1.5, 0.55, s * 0.08, 0, 0.16));
}

function addCurls(head, mat, hat) {
  // Two staggered rings and a top, all the same size: regular enough to read
  // as curls, uneven enough not to read as a ball.
  const ring = (n, radius, y, r, phase) => {
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + phase;
      const front = Math.cos(ang) > 0.25;                 // z forward
      head.add(tuft(mat,
        Math.sin(ang) * radius, front ? Math.max(y, 0.36) : y, Math.cos(ang) * radius * (front ? 0.86 : 1),
        1, 1, 1, 0, 0, r));
    }
  };
  ring(11, 0.6, 0.2, 0.21, 0);
  if (!hat) {
    ring(9, 0.45, 0.52, 0.22, 0.35);
    ring(5, 0.22, 0.74, 0.21, 0.1);
  }
  // and down the back
  for (const x of [-0.34, 0, 0.34]) head.add(tuft(mat, x, -0.12, -0.56, 1, 1, 0.9, 0, 0, 0.21));
}

function addLong(head, mat) {
  // a soft side-swept fringe, and one curtain down the back with two falls
  fringe(head, mat, [0.2, 0.3, 0.44, 0.52, 0.4], { sweep: 0.26, span: 1.55 });
  head.add(tuft(mat, 0, -0.52, -0.4, 1.12, 1.9, 0.55, 0, 0, 0.44));
  head.add(tuft(mat, 0, -1.2, -0.42, 1.2, 0.7, 0.6, 0, 0, 0.36));          // the rounded end
  for (const s of [-1, 1]) {
    head.add(tuft(mat, s * 0.62, -0.42, -0.06, 0.55, 2.6, 0.75, s * 0.04, 0, 0.26));
    head.add(tuft(mat, s * 0.6, -1.06, -0.04, 0.8, 0.8, 0.8, 0, 0, 0.19));
  }
}

function addTails(head, mat, M) {
  // two low tails that swing out from behind the ears, tied in cyan
  fringe(head, mat, [0.44, 0.34, 0.28, 0.34, 0.44], { span: 1.58 });
  const tie = M('#3fc8d8', { roughness: 0.85 });
  for (const s of [-1, 1]) {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), tie);
    knot.position.set(s * 0.7, -0.08, -0.16);
    head.add(knot);
    head.add(tuft(mat, s * 0.86, -0.34, -0.2, 0.75, 1.5, 0.75, s * 0.42, 0, 0.24));
    head.add(tuft(mat, s * 0.98, -0.7, -0.2, 0.6, 0.9, 0.6, s * 0.3, 0, 0.19));
  }
}

function addPuffs(head, mat, hat) {
  // two round puffs high on the head, like ears on a soft toy
  fringe(head, mat, [0.3, 0.4, 0.44, 0.4, 0.3], { span: 1.5 });
  // under a hat they sit low, behind the ears
  for (const s of [-1, 1]) {
    head.add(hat ? tuft(mat, s * 0.62, -0.2, -0.4, 1, 1, 1, 0, 0, 0.26)
      : tuft(mat, s * 0.52, 0.72, -0.08, 1, 1, 1, 0, 0, 0.3));
  }
}

function addShaved(head, a, M) {
  const mat = M(shade(a.hairColor, 0.1), { roughness: 1 });
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.648, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.36), mat);
  crown.position.y = 0.04;
  const back = new THREE.Mesh(new THREE.SphereGeometry(0.652, 18, 10, Math.PI, Math.PI, Math.PI * 0.34, Math.PI * 0.3), mat);
  back.position.y = 0.04;
  head.add(crown, back);
  for (const sx of [-1, 1]) head.add(tuft(mat, sx * 0.55, 0.14, -0.12, 0.3, 0.6, 0.78, 0, 0, 0.3));
}

function addAccessory(head, group, a, M, skinMat, b) {
  switch (a.accessory) {
    case 'glasses': {
      const frame = M('#22262b', { roughness: 0.4 });
      for (const s of [-1, 1]) {
        const lens = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.026, 6, 16), frame);
        lens.position.set(s * 0.2, 0.0, 0.6);
        head.add(lens);
        const glass = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14),
          M('#cfe6ee', { opacity: 0.28, roughness: 0.15 }));
        glass.position.set(s * 0.2, 0.0, 0.595);
        head.add(glass);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.026, 0.026), frame);
      bridge.position.set(0, 0.0, 0.62); head.add(bridge);
      break;
    }
    case 'scarf': {
      const scarfMat = M(shade(a.coat, 0.35), { roughness: 0.98 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.12, 8, 14), scarfMat);
      ring.position.y = 1.88; ring.rotation.x = Math.PI / 2;
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.75, 0.1), scarfMat);
      tail.position.set(0.2, 1.42, 0.38); tail.rotation.z = 0.12;
      group.add(ring, tail);
      break;
    }
    case 'beanie': {
      const beanieMat = M(shade(a.coat, 0.22), { roughness: 1 });
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.8, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), beanieMat);
      cap.position.y = 0.16; head.add(cap);
      const brim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.1, 8, 18), beanieMat);
      brim.position.y = 0.26; brim.rotation.x = Math.PI / 2; head.add(brim);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), M('#e8e2d4', { roughness: 1 }));
      pom.position.y = 0.98; head.add(pom);
      break;
    }
    case 'headphones': {
      const shellMat = M('#2b2f34', { roughness: 0.5 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.055, 8, 18, Math.PI), shellMat);
      band.position.y = 0.1; band.rotation.z = Math.PI / 2; band.rotation.y = Math.PI / 2;
      head.add(band);
      for (const s of [-1, 1]) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.14, 12), shellMat);
        cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.7, 0.0, 0);
        head.add(cup);
      }
      break;
    }
    case 'apron': {
      // Front-of-house, and nobody else in the building wears one. Worn with a
      // colour that is deliberately outside the creator's coat palette, so the
      // Curator can never be mistaken for a visitor.
      const apronMat = M('#b9e3b0', { roughness: 0.98 });
      const bib = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.72, 0.1), apronMat);
      bib.position.set(0, 1.5, 0.52 * b.body);
      const skirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62 * b.body, 0.76 * b.body, 0.78, 12, 1, true,
          -Math.PI * 0.42, Math.PI * 0.84), apronMat);
      skirt.position.set(0, 0.92, 0.03);
      const strap = (sx) => {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.5, 0.09), apronMat);
        st.position.set(sx * 0.28, 1.76, 0.36); st.rotation.x = -0.2;
        return st;
      };
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 6, 16), apronMat);
      tie.position.y = 1.24; tie.rotation.x = Math.PI / 2;
      group.add(bib, skirt, strap(-1), strap(1), tie);

      const beardM = M(a.hairColor, { roughness: 1 });
      const bd = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), beardM);
      bd.position.set(0, -0.36, 0.28); bd.scale.set(1.05, 0.8, 0.62);
      head.add(bd);
      break;
    }
    case 'beard': {
      const beardMat = M(a.hairColor, { roughness: 1 });
      // a rounded beard that follows the jaw, rather than a cone hung off it
      const beard = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), beardMat);
      beard.position.set(0, -0.36, 0.28); beard.scale.set(1.08, 0.82, 0.62);
      head.add(beard);
      break;
    }
    default: break;
  }
}

// ---------------------------------------------------------------------------
/**
 * The painted face: two eyes, two cheeks, a mouth. Drawn once per character,
 * once with the eyes open and once shut (for the blink).
 *
 * What makes a face like this read as cute is placement more than drawing:
 *
 *   · the eyes sit *below* the middle of the head and wide apart, which is the
 *     proportion of a small child or a soft toy,
 *   · they are simple dark ovals, taller than wide, with one highlight each,
 *     both on the same side so the figure seems to look at something,
 *   · the blush sits under and outside the eyes, not on top of them,
 *   · the mouth is small and close under the eye line.
 *
 * Everything is drawn in whole, hard-edged shapes with no soft gradients,
 * because the building is rendered as pixel art and a soft edge turns to
 * speckle when it is snapped to the palette.
 */
export function faceTexture(a, shut = false) {
  const S = 256;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.clearRect(0, 0, S, S);

  const EYE_Y = 138, EYE_X = 50;            // from the centre line
  const ink = '#2b1d2b';

  // cheeks first, so the eyes sit on top where they overlap
  g.fillStyle = a.blush ?? '#ef93a4';
  g.globalAlpha = 0.9;
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(128 + s * 80, EYE_Y + 34, 22, 13, 0, 0, 7); g.fill();
  }
  g.globalAlpha = 1;

  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const x = 128 + s * EYE_X;
    if (shut) {
      // a soft downward curve: eyes closed in a smile, not a flat dash
      g.lineWidth = 8;
      g.beginPath(); g.arc(x, EYE_Y - 6, 17, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    } else {
      g.beginPath(); g.ellipse(x, EYE_Y, 17, 23, 0, 0, 7); g.fill();
      // the highlight, upper left on both
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(x - 5, EYE_Y - 9, 7, 0, 7); g.fill();
      g.beginPath(); g.arc(x + 6, EYE_Y + 9, 3, 0, 7); g.fill();
      g.fillStyle = ink;
    }
  }

  // a small smile, close under the eyes
  g.lineWidth = 7;
  g.beginPath(); g.arc(128, EYE_Y + 24, 12, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  return t;
}

/** A hex colour as a canvas rgba() string. */
function rgba(hex, alpha) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/** Lighten (k>0) or darken (k<0) a hex colour. */
export function shade(hex, k) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const out = k >= 0 ? v + (255 - v) * k : v * (1 + k);
    return Math.max(0, Math.min(255, Math.round(out)));
  });
  return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
