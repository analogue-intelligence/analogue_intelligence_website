import { C, drawTile, randomTile, rng } from '../brand.js';

// -----------------------------------------------------------------------------
// mosaic.js — the tile burst behind the headings.
//
// The same idea as the PCD Amsterdam poster: a field of small pixel tiles that
// is dense at one point and scatters as it leaves it. Here the tiles are the
// logo's own (a circle or a square on a coloured ground, the odd code glyph on
// black), and the field reacts: tiles under the pointer flip between circle
// and square.
//
// It is one canvas and it only redraws the tiles that change, so it is cheap
// enough to sit behind a whole hero. With prefers-reduced-motion it draws once
// and holds still.
//
//   const m = mosaic(canvas, { focus: [0.78, 0.46], cell: 34, seed: 7 });
//   m.destroy();
// -----------------------------------------------------------------------------

const CALM = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mosaic(canvas, o = {}) {
  const g = canvas.getContext('2d');
  const focus = o.focus ?? [0.75, 0.5];
  const reach = o.reach ?? 0.7;          // how far the burst carries, in canvas widths
  const avoid = o.avoid ?? null;          // () => [[x0,y0,x1,y1], …] in canvas px, kept clear
  let cells = [], cell = 32, W = 0, H = 0, dpr = 1, raf = 0, t0 = 0, alive = true;

  function layout() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(r.width); H = Math.round(r.height);
    if (!W || !H) return;
    canvas.width = W * dpr; canvas.height = H * dpr;
    cell = o.cell ?? Math.max(22, Math.min(40, Math.round(W / 34)));
    const rand = rng(o.seed ?? 11);
    const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
    const fx = focus[0] * W, fy = focus[1] * H;
    const R = reach * Math.max(W, 520);
    const keep = avoid ? avoid() : [];
    const floor = o.floor ? o.floor() : Infinity;   // nothing below this line
    // a few rays, so the burst has arms instead of being a round blob
    const rays = Array.from({ length: 9 }, () => [rand() * Math.PI * 2, 0.7 + rand() * 0.7]);
    cells = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = i * cell, y = j * cell;
        const cx = x + cell / 2, cy = y + cell / 2;
        const tile = randomTile(rand, 0.1);
        const roll = rand(), big = rand();
        if (y + cell > floor) continue;
        if (keep.some((k) => x + cell > k[0] && x < k[2] && y + cell > k[1] && y < k[3])) continue;
        const d = Math.hypot(cx - fx, (cy - fy) * 1.15) / R;
        const ang = Math.atan2(cy - fy, cx - fx);
        let arm = 0;
        for (const [a, w] of rays) {
          const da = Math.abs(((ang - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
          arm = Math.max(arm, Math.exp(-(da * da) / 0.022) * w);
        }
        // solid at the heart, thinning out, with stragglers along the arms
        const p = Math.max(0, 1.05 - d * 3.1) + arm * Math.max(0, 1.05 - d * 0.82) + 0.016;
        if (roll > p) continue;
        cells.push({
          x, y, tile, d,
          k: d > 0.42 && big < 0.5 ? 0.5 : 1,        // stragglers are half size
          flip: 0, born: d * 620 + rand() * 160,
        });
      }
    }
    t0 = performance.now();
    drawAll(CALM() ? Infinity : 0);
    if (!CALM()) { cancelAnimationFrame(raf); raf = requestAnimationFrame(arrive); }
  }

  function drawCell(c, pop = 1) {
    const s = cell * c.k, off = (cell - s) / 2;
    g.clearRect(c.x, c.y, cell, cell);
    if (pop <= 0) return;
    drawTile(g, c.x + off, c.y + off, s, c.tile[0], c.tile[1], c.tile[2], pop);
  }

  function drawAll(elapsed) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    for (const c of cells) if (elapsed >= c.born) drawCell(c);
  }

  // The one orchestrated moment: the burst lands from its centre outward.
  function arrive(now) {
    if (!alive) return;
    const e = now - t0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    let pending = false;
    for (const c of cells) {
      if (c.done) continue;
      if (e < c.born) { pending = true; continue; }
      drawCell(c); c.done = true;
    }
    if (pending) raf = requestAnimationFrame(arrive);
  }

  function swap(c) {
    const [a, b, sh] = c.tile;
    if (sh === 'circle') c.tile = [a, b, 'square'];
    else if (sh === 'square') c.tile = [a, b, 'circle'];
    else c.tile = [a, b === 'cyan' ? 'violet' : 'cyan', sh];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCell(c);
  }

  let last = null;
  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < 0 || y < 0 || x > W || y > H) { last = null; return; }
    const hit = cells.find((c) => x >= c.x && x < c.x + cell && y >= c.y && y < c.y + cell);
    if (hit && hit !== last && hit.done !== false) { swap(hit); }
    last = hit ?? null;
  }

  const ro = new ResizeObserver(() => layout());
  ro.observe(canvas);
  if (!CALM()) window.addEventListener('pointermove', onMove, { passive: true });
  layout();

  return {
    destroy() {
      alive = false; cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener('pointermove', onMove);
    },
  };
}

/**
 * The boxes the words inside `container` actually occupy, relative to `frame`,
 * with a margin. A heading is a full-width block even when its text is short,
 * so this measures the text itself rather than the element.
 */
export function textRects(container, frame, pad = 26) {
  const f = frame.getBoundingClientRect();
  const out = [];
  for (const n of container.children) {
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    out.push([r.left - f.left - pad, r.top - f.top - pad, r.right - f.left + pad, r.bottom - f.top + pad]);
  }
  return out;
}

/** A one-row strip of tiles as a data URL, for section dividers. */
export function tileStrip(seed = 3, n = 48, s = 12) {
  const c = document.createElement('canvas');
  c.width = n * s * 2; c.height = s * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    if (r() < 0.38) continue;                       // gaps let the page breathe
    const t = randomTile(r, 0.08);
    drawTile(g, i * s, 0, s, t[0], t[1], t[2]);
  }
  return c.toDataURL();
}

/** A small tile block (n × n) as a data URL, seeded by a string. */
export function tileBlock(key, n = 2, s = 32) {
  let h = 2166136261;
  for (const ch of String(key)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const r = rng(h);
  const c = document.createElement('canvas');
  c.width = c.height = n * s * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  for (let i = 0; i < n * n; i++) {
    const t = randomTile(r, 0.2);
    drawTile(g, (i % n) * s, Math.floor(i / n) * s, s, t[0], t[1], t[2]);
  }
  return c.toDataURL();
}

export { C };
