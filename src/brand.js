// -----------------------------------------------------------------------------
// brand.js — the visual vocabulary, in one place.
//
// The logo is a 3 × 3 board of tiles. Every tile is a coloured ground with one
// thing on it: a circle, a square, or a code glyph on black. Everything else on
// the site — the mosaic behind the headings, the rugs and the sponsor wall in
// the building, the card markers on the page — is that same tile, repeated.
//
// Change a colour here and it changes everywhere, in the page and in the 3D.
// -----------------------------------------------------------------------------

export const C = {
  ink: '#0d0d11',
  mint: '#b9e3b0',
  violet: '#9e6fd8',
  royal: '#2b4fd1',
  cyan: '#3fc8d8',
  cream: '#f2ecdc',
  yellow: '#f4d23c',       // the PCD poster's attention colour, used sparingly
};

/** Ground / mark pairs that appear in the logo, plus their natural inversions. */
export const PAIRS = [
  ['mint', 'violet'], ['violet', 'mint'], ['mint', 'royal'],
  ['cyan', 'violet'], ['violet', 'cyan'], ['royal', 'mint'], ['cyan', 'royal'],
  ['royal', 'cyan'],
];

/** The logo itself: [ground, mark, shape] per cell, row by row. */
export const LOGO = [
  ['mint', 'violet', 'circle'], ['violet', 'mint', 'square'], ['mint', 'royal', 'square'],
  ['violet', 'mint', 'square'], ['ink', 'violet', 'x'],       ['ink', 'cyan', 'at'],
  ['cyan', 'violet', 'square'], ['violet', 'mint', 'square'], ['mint', 'royal', 'circle'],
];

export const GLYPH_SHAPES = ['x', 'at', 'brace', 'plus', 'o', 'dash'];

// Outlines traced from Sometype Mono Bold, in font units (y up).
const OUTLINES = {"at": {"d": "M321 -46Q173 -46 96.5 48.5Q20 143 20 308Q20 477 98.0 569.5Q176 662 322 662Q433 662 492.0 607.0Q551 552 551 445V160H479L469 200Q408 149 335 149Q265 149 221.5 189.5Q178 230 178 299Q178 371 225.0 410.5Q272 450 349 450H452V451Q452 508 418.5 539.0Q385 570 322 570Q228 570 174.0 502.5Q120 435 120 309Q120 182 174.5 114.0Q229 46 326 46Q364 46 401.5 57.0Q439 68 472 90L507 5Q425 -46 321 -46ZM348 241Q377 241 403.5 252.0Q430 263 452 288V369H360Q318 369 298.0 351.5Q278 334 278 302Q278 273 296.0 257.0Q314 241 348 241Z", "b": [20, -46, 551, 662]}, "brace": {"d": "M402 -210Q305 -210 262.0 -161.5Q219 -113 219 -24Q219 -5 220.5 13.0Q222 31 224 51Q226 69 227.0 85.0Q228 101 228 115Q228 167 209.5 187.5Q191 208 142 208H88V292H142Q191 292 209.5 312.5Q228 333 228 385Q228 399 227.0 415.0Q226 431 224 449Q222 469 220.5 487.0Q219 505 219 524Q219 613 262.0 661.5Q305 710 402 710H487V626H421Q362 626 338.0 600.5Q314 575 314 519Q314 506 315.5 489.0Q317 472 318 456Q320 436 321.5 418.0Q323 400 323 384Q323 326 300.0 295.5Q277 265 232 252V248Q277 235 300.0 205.0Q323 175 323 116Q323 100 321.5 82.0Q320 64 318 44Q317 28 315.5 11.5Q314 -5 314 -19Q314 -75 338.0 -100.5Q362 -126 421 -126H487V-210Z", "b": [88, -210, 487, 710]}};
const _paths = {};
function outline(name) {
  if (!_paths[name]) _paths[name] = new Path2D(OUTLINES[name].d);
  return _paths[name];
}

/**
 * Draw one tile into a 2D context. `s` is the tile's side in pixels.
 * shape: circle | square | x | at | brace | plus | o | dash | blank
 */
export function drawTile(g, x, y, s, ground, mark, shape, k = 1) {
  g.fillStyle = C[ground] ?? ground;
  g.fillRect(x, y, s, s);
  if (shape === 'blank') return;
  const cx = x + s / 2, cy = y + s / 2;
  g.fillStyle = C[mark] ?? mark;
  g.strokeStyle = C[mark] ?? mark;
  if (shape === 'circle') {
    g.beginPath(); g.arc(cx, cy, s * 0.36 * k, 0, Math.PI * 2); g.fill();
  } else if (shape === 'square') {
    const w = s * 0.5 * k; g.fillRect(cx - w / 2, cy - w / 2, w, w);
  } else if (shape === 'x' || shape === 'plus') {
    const w = s * 0.56 * k, t = s * 0.14 * k;
    g.save(); g.translate(cx, cy); if (shape === 'x') g.rotate(Math.PI / 4);
    g.fillRect(-w / 2, -t / 2, w, t); g.fillRect(-t / 2, -w / 2, t, w);
    g.restore();
  } else if (shape === 'dash') {
    const w = s * 0.5 * k, t = s * 0.14 * k; g.fillRect(cx - w / 2, cy - t / 2, w, t);
  } else if (shape === 'o') {
    g.lineWidth = s * 0.13 * k;
    g.beginPath(); g.arc(cx, cy, s * 0.24 * k, 0, Math.PI * 2); g.stroke();
  } else if (OUTLINES[shape]) {
    const [x0, y0, x1, y1] = OUTLINES[shape].b;
    const sc = (s * 0.66 * k) / Math.max(x1 - x0, y1 - y0);
    g.save();
    g.translate(cx - ((x0 + x1) / 2) * sc, cy + ((y0 + y1) / 2) * sc);
    g.scale(sc, -sc);
    g.fill(outline(shape));
    g.restore();
  }
}

/** The whole logo on a canvas of side `size`. */
export function drawLogo(g, x, y, size) {
  const s = size / 3;
  LOGO.forEach(([a, b, sh], i) => drawTile(g, x + (i % 3) * s, y + Math.floor(i / 3) * s, s, a, b, sh));
}

/** Small deterministic generator, so a pattern is the same on every visit. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random tile in the house style: mostly circles and squares, a few glyphs. */
export function randomTile(r, glyphRate = 0.12) {
  if (r() < glyphRate) {
    const mark = ['violet', 'cyan', 'mint', 'yellow'][Math.floor(r() * 3.2)];
    return ['ink', mark, GLYPH_SHAPES[Math.floor(r() * GLYPH_SHAPES.length)]];
  }
  const [a, b] = PAIRS[Math.floor(r() * PAIRS.length)];
  return [a, b, r() < 0.42 ? 'circle' : 'square'];
}
