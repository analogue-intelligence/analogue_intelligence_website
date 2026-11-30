import * as THREE from 'three';
import { box, cyl, paint, surface, decal, textPlate, glow, FLOOR } from '../materials.js';
import {
  table, chair, plant, plinth,
  bookshelf, rug, plaque, sofa,
} from '../props.js';
import { SPONSORS } from '../../data/sponsors.js';
import { C } from '../../brand.js';

// -----------------------------------------------------------------------------
// rooms/partners.js — partners and sponsors.
//
// Two jobs. The first explains how to work with the lab, on boards you
// read in order: up the west wall (the claim, the track record),
// along the north wall (the people, the directions, how a partnership works).
// The second is the sponsor wall: a free-standing board of logo tiles facing
// the door, one tile per sponsor, with open tiles for whoever is next.
//
// Sponsors come from data/sponsors.js — add an entry there and a tile appears
// here and on the page.
//
// The room is laid out square to its walls, on three bands:
//
//      north wall   people · directions · partnership        (boards)
//      z = -6       the building in miniature, under glass   (centre)
//      z =  1       the meeting table, on its rug            (centre)
//      z =  8       door ─────── clear walk ─────── desk     (the way through)
//      east side    the sponsor wall, facing west toward the door
//
// The walk from the door (west, z = 8) to the writing desk stays clear.
// -----------------------------------------------------------------------------

const WEST = 16.42;          // inner face of the partition wall
const NORTH = -11.22;        // inner face of the north wall

export function buildPartners(ctx) {
  const CX = 25.5;           // the centre line of the table and the model

  // ------------------------------------------------------ the argument ----
  pitchBoard(ctx, {
    id: 'pt_thesis',
    lines: ['WHAT WE DO', '',
      'We test intelligent systems', 'in physical rooms, not only',
      'on benchmarks.'],
    x: WEST, z: 1.6, w: 5.2, h: 3.2, y: 4.3, face: Math.PI / 2,
    tint: '#f4d23c', size: 44, lamp: true,
  });
  pitchBoard(ctx, {
    id: 'pt_evidence',
    lines: ['TRACK RECORD', '',
      'Four projects delivered, a', 'workshop programme in its 25th',
      'year, part of VU Amsterdam.'],
    x: WEST, z: -5.4, w: 5.2, h: 3.2, y: 4.3, face: Math.PI / 2,
    tint: '#3fc8d8', size: 38,
  });
  pitchBoard(ctx, {
    id: 'pt_people',
    lines: ['WHO YOU WORK WITH', '',
      'A small group. The people who', 'answer your email are the',
      'people doing the work.'],
    x: 20.5, z: NORTH, w: 5.2, h: 3.2, y: 4.3, face: 0,
    tint: '#b9e3b0', size: 38,
  });
  pitchBoard(ctx, {
    id: 'pt_directions',
    lines: ['WHAT SUPPORT WOULD FUND', '',
      'Three directions that are', 'ready to start.'],
    x: 27, z: NORTH, w: 5.2, h: 3.2, y: 4.3, face: 0,
    tint: '#9e6fd8', size: 38, lamp: true,
  });
  pitchBoard(ctx, {
    id: 'pt_partnership',
    lines: ['WAYS TO WORK TOGETHER', '',
      'Bring a problem. Fund a', 'direction. Share a student.',
      'Commission an evaluation.'],
    x: 33.5, z: NORTH, w: 5.2, h: 3.2, y: 4.3, face: 0,
    tint: '#6f8bea', size: 36,
  });

  // --------------------------------------------------- the sponsor wall ----
  sponsorWall(ctx, 33.4, 0.4);

  // ==================================================== the middle of it ====
  // The building in miniature, under glass: institutional context, and a small
  // joke — you are standing in the thing on the table.
  const modelBase = plinth(3.0, 1.05, 2.2, 'VU AMSTERDAM');
  ctx.add(modelBase, CX, 0, -6.4);
  ctx.collide(CX, -6.4, 3.1, 2.3, 0);
  ctx.add(miniature(), CX, 1.05, -6.4);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: '#dff0f4', transparent: true, opacity: 0.17,
      roughness: 0.06, metalness: 0.1, side: THREE.DoubleSide,
    }));
  ctx.add(dome, CX, 1.08, -6.4);
  ctx.lamp(0xf4f0e4, CX, 3.6, -6.4, { intensity: 9, distance: 9, size: 2.4, opacity: 0.3 });

  // --- the table you would actually sit at, square on its rug -------------
  const TZ = 1.2;
  ctx.add(rug(8.8, 6.6, [1, 1]), CX, FLOOR.rug, TZ);
  ctx.add(table(4.8, 2.4, 1.15, '#3a2466'), CX, 0, TZ);
  ctx.collide(CX, TZ, 4.8, 2.4, 0);
  for (const dx of [-1.4, 1.4]) {
    // a chair's back is on its -z side, so the south pair is turned round
    ctx.add(chair('#3a2466', '#9e6fd8'), CX + dx, 0, TZ + 2.1, Math.PI);
    ctx.add(chair('#3a2466', '#9e6fd8'), CX + dx, 0, TZ - 2.1, 0);
  }
  ctx.add(cyl(0.16, 0.2, 0.5, paint('#9fe6ec'), 12), CX - 1.5, 1.46, TZ);
  for (let i = 0; i < 3; i++) {
    ctx.add(cyl(0.09, 0.08, 0.2, paint('#f2ecdc'), 10), CX - 0.9 + i * 0.4, 1.31, TZ);
  }
  ctx.add(box(0.9, 0.05, 0.64, paint('#f4d23c'), { rough: 0.01 }), CX + 1.2, 1.24, TZ);
  ctx.lamp(0xf4f0e4, CX, 6.2, TZ, { intensity: 13, distance: 17, size: 3.6, opacity: 0.36 });

  // ===================================================== the way to reply ===
  // One call to action at the end of the walk from the door.
  const DX = 30.5, DZ = 9.6;
  ctx.add(table(3.0, 1.3, 1.1, '#3a2466'), DX, 0, DZ);
  ctx.collide(DX, DZ, 3.0, 1.3, 0);
  ctx.add(chair('#3a2466', '#b9e3b0'), DX, 0, DZ + 1.35, Math.PI);

  const cta = box(2.2, 1.2, 0.12, new THREE.MeshStandardMaterial({
    map: textPlate(['WRITE TO US', '', 'm.verano.merino', '@vu.nl'], {
      w: 440, h: 240, bg: '#0d0d11', border: '#f4d23c', color: '#f4d23c',
      size: 40, font: '"Sometype Mono", monospace', weight: 700,
    }),
    roughness: 0.7, emissive: '#3a3210', emissiveIntensity: 0.5,
  }));
  ctx.add(cta, DX, 1.8, DZ - 0.4, Math.PI);
  ctx.interact('pt_contact', cta, ctx.anchor(DX, 2.8, DZ - 0.6));
  ctx.lamp(0xf4d23c, DX, 3.6, DZ, { intensity: 9, distance: 9, size: 2.4, opacity: 0.3 });

  // ============================================================= comfort ====
  // A sofa against the south wall, out of the way of the walk.
  ctx.add(sofa(3.4, '#6e45b0'), 21.5, 0, 10.7, Math.PI);
  ctx.collide(21.5, 10.7, 3.4, 1.4, 0);
  ctx.add(table(1.2, 1.2, 0.5, '#3a2466'), 24.6, 0, 10.7);
  ctx.collide(24.6, 10.7, 1.2, 1.2, 0);

  ctx.add(bookshelf(2.6, 3.0, 0.8, '#3a2466', 3), 36.9, 0, -8.6, -Math.PI / 2);
  ctx.collide(36.9, -8.6, 0.8, 2.6, 0);

  // plants in the corners, and nowhere else
  for (const [x, z, sc] of [[17.6, -10.2, 1.3], [36.6, 10.6, 1.3], [17.6, 11.0, 1.1]]) {
    ctx.add(plant(sc), x, 0, z);
    ctx.collide(x, z, 1.0, 1.0, 0);
  }

  // inside the door, the same sign as outside, so you know you have arrived
  ctx.add(plaque(['partners + sponsors']), WEST + 0.02, 6.2, 8, Math.PI / 2);
}

// ---------------------------------------------------------------------------
/**
 * The sponsor wall: a free-standing board, three tiles wide and two high, on
 * a low base, facing west toward the door. Filled tiles carry a sponsor's
 * name on that sponsor's colour; open ones are outlined and say so.
 */
function sponsorWall(ctx, x, z) {
  const COLS = 3, ROWS = 2, T = 2.3, GAP = 0.12;
  const W = COLS * T + (COLS + 1) * GAP, H = ROWS * T + (ROWS + 1) * GAP;
  const BASE = 0.5, TITLE = 1.0;
  const g = new THREE.Group();

  const ink = paint('#0d0d11', { bare: true });
  const back = box(W, H + TITLE, 0.3, ink);
  back.position.y = BASE + (H + TITLE) / 2;
  g.add(back);
  const base = box(W + 0.5, BASE, 0.9, paint('#3a2466'));
  base.position.y = BASE / 2;
  g.add(base);

  // heading across the top
  const head = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, TITLE - 0.14),
    new THREE.MeshBasicMaterial({
      map: textPlate('Our sponsors', {
        w: 1024, h: Math.round(1024 * ((TITLE - 0.14) / (W - 0.3))), bg: '#0d0d11', color: '#f2ecdc',
        size: 96, font: '"Bitcount Prop Single", sans-serif', weight: 500,
      }),
    }));
  head.position.set(0, BASE + H + TITLE / 2, 0.16);
  g.add(head);

  const slots = [...SPONSORS];
  while (slots.length < COLS * ROWS) slots.push(null);
  slots.slice(0, COLS * ROWS).forEach((sp, i) => {
    const cx = -W / 2 + GAP + T / 2 + (i % COLS) * (T + GAP);
    const cy = BASE + H - GAP - T / 2 - Math.floor(i / COLS) * (T + GAP);
    const tile = new THREE.Mesh(new THREE.PlaneGeometry(T, T),
      new THREE.MeshBasicMaterial({ map: sponsorTile(sp, i) }));
    tile.position.set(cx, cy, 0.16);
    g.add(tile);
  });

  // the board faces west (toward the door), so its long side runs north-south
  ctx.add(g, x, 0, z, -Math.PI / 2);
  ctx.collide(x, z, 1.0, W + 0.5, 0);
  ctx.interact('pt_sponsors', back, ctx.anchor(x - 0.9, 3.0, z));
  ctx.lamp(0xf4f0e4, x - 2.4, 5.6, z, { intensity: 16, distance: 13, size: 3.8, opacity: 0.34 });
}

/** One square of the sponsor wall, drawn to a canvas. */
function sponsorTile(sp, i) {
  const S = 384;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  if (sp) {
    const ground = C[sp.color] ?? C.mint;
    const dark = sp.color === 'royal';
    g.fillStyle = ground; g.fillRect(0, 0, S, S);
    // the logo's mark in the corner: a circle or a square, alternating
    g.fillStyle = dark ? C.mint : C.ink;
    if (i % 2) g.fillRect(S - 92, 36, 56, 56);
    else { g.beginPath(); g.arc(S - 64, 64, 30, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = dark ? C.cream : C.ink;
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.font = '600 26px "Host Grotesk", sans-serif';
    g.fillText(sp.kind, 34, 70);
    // the name, wrapped, set large from the bottom up
    const words = (sp.short ?? sp.name).split(' ');
    let size = 66;
    let lines = [];
    for (; size > 30; size -= 4) {
      g.font = `500 ${size}px "Bitcount Prop Single", sans-serif`;
      lines = []; let line = '';
      for (const w of words) {
        const t = line ? `${line} ${w}` : w;
        if (g.measureText(t).width > S - 68 && line) { lines.push(line); line = w; } else line = t;
      }
      lines.push(line);
      if (lines.length <= 3 && lines.every((l) => g.measureText(l).width <= S - 68)) break;
    }
    lines.forEach((l, k) => g.fillText(l, 34, S - 40 - (lines.length - 1 - k) * size * 0.95));
  } else {
    g.fillStyle = '#17171f'; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(242,236,220,0.55)'; g.lineWidth = 6; g.setLineDash([22, 16]);
    g.strokeRect(22, 22, S - 44, S - 44);
    g.fillStyle = C.cream; g.textAlign = 'left';
    g.font = '500 50px "Bitcount Prop Single", sans-serif';
    g.fillText('Your name', 48, S - 100);
    g.fillText('here', 48, S - 52);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ---------------------------------------------------------------------------
/** One beat of the argument: a lit panel on a wall, readable and clickable. */
function pitchBoard(ctx, o) {
  const frame = box(o.w + 0.3, o.h + 0.3, 0.14, paint(o.tint));
  const panel = box(o.w, o.h, 0.1, new THREE.MeshStandardMaterial({
    map: textPlate(o.lines, {
      w: 640, h: Math.round(640 * (o.h / o.w)),
      bg: '#0d0d11', border: o.tint, color: '#f2ecdc',
      size: o.size ?? 40, font: '"Sometype Mono", monospace', weight: 500,
    }),
    roughness: 0.84,
  }));

  const dx = o.face === 0 ? 0 : 0.09;
  const dz = o.face === 0 ? 0.09 : 0;
  ctx.add(frame, o.x, o.y, o.z, o.face);
  ctx.add(panel, o.x + dx, o.y, o.z + dz, o.face);
  ctx.interact(o.id, panel, ctx.anchor(
    o.x + dx * 8, o.y - o.h / 2 - 0.3, o.z + dz * 8));

  if (o.lamp) {
    ctx.lamp(0xf1ecdb, o.x + dx * 18, o.y + o.h / 2 + 1.2, o.z + dz * 18,
      { intensity: 8, distance: 9, size: 2.2, opacity: 0.28 });
  }
}

/** A rough massing model of the building it stands inside. */
function miniature() {
  const g = new THREE.Group();
  const base = box(2.6, 0.1, 1.9, paint('#544071'));
  g.add(base);

  const wallMat = surface({ map: 'plaster', repeat: [1, 1], color: '#d1cdbe', roughness: 0.9 });
  const roofMat = paint('#593a88');

  // west wing (the lab), hall, east wing, lobby, library above
  const parts = [
    [-0.85, 0.34, 0.0, 1.1, 0.5, 0.9],
    [0.05, 0.34, 0.0, 0.75, 0.5, 0.9],
    [0.72, 0.3, 0.0, 0.5, 0.42, 0.9],
    [0.05, 0.26, 0.62, 0.55, 0.34, 0.34],
    [0.05, 0.74, -0.34, 0.75, 0.36, 0.5],
  ];
  for (const [x, y, z, w, h, d] of parts) {
    const b = box(w, h, d, wallMat);
    b.position.set(x, y + 0.05, z);
    g.add(b);
    const roof = box(w + 0.06, 0.05, d + 0.06, roofMat);
    roof.position.set(x, y + h / 2 + 0.08, z);
    g.add(roof);
  }

  // a speck of lawn, and the tiny stained-glass glow
  const lawn = decal(2.4, 1.75, paint('#53b04c'), 0.055);
  lawn.position.y = 0.055;
  g.add(lawn);
  const spark = glow('#f3d23f', 0.5, 0.35);
  spark.position.set(-0.85, 0.5, 0.5);
  g.add(spark);

  return g;
}
