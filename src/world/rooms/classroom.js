import * as THREE from 'three';
import { M, box, cyl, paint, surface, decal, textPlate, FLOOR } from '../materials.js';
import {
  table, chair, stool, plant, hangingPlant, bookshelf, noticeBoard,
  framedArt, rug, plaque, sofa, monitor,
} from '../props.js';
import { CLASSROOM_X } from '../floorplan.js';

// -----------------------------------------------------------------------------
// rooms/classroom.js — where the teaching happens.
//
// The brief for this room came with a warning built into it: a course is "too
// much of a hassle and too official". So this is not a lecture theatre. There
// are no rows, no lectern, no raked seating and nothing that puts a speaker
// above an audience — a semicircle of unmatched chairs around a rug, a
// whiteboard somebody has clearly been drawing on, and a kettle.
//
// Two things share the space. The taught courses, which are university work
// with enrolment and marks; and the open lecture series, which is the opposite
// of that — one talk every month or two, no registration, aimed at anyone who
// uses these systems without being told how they work. The room is arranged so
// the second one is what you notice first.
//
// Only the west wall (x = -38) and the south wall (z = 12) survive the cutaway
// from inside this room, so everything readable hangs on those.
// -----------------------------------------------------------------------------

const WEST = -37.6;
const SOUTH = 12.35;

export function buildClassroom(ctx) {
  const CX = CLASSROOM_X;

  // ------------------------------------------------------------ the floor --
  ctx.add(rug(11, 8, [1, 1]), CX, FLOOR.rug, 20.5);

  // --------------------------------------------------- the open series -----
  // The centrepiece, on the wall you face as you come in from the lobby.
  const boardFrame = box(7.4, 3.9, 0.16, paint('#312149'));
  ctx.add(boardFrame, WEST, 4.5, 20.5, Math.PI / 2);
  const board = box(7.0, 3.5, 0.1, new THREE.MeshStandardMaterial({
    map: textPlate([
      'WHEN A LANGUAGE MODEL WRITES,', 'WHAT IS IT ACTUALLY DOING?', '',
      'Open lecture · everyone welcome',
      'no registration, no prerequisites',
    ], {
      w: 900, h: 450, bg: '#2a4927', border: '#67ab62', color: '#dfeedd',
      size: 44, font: '"Sometype Mono", monospace', weight: 400,
    }),
    roughness: 0.84,
  }));
  ctx.add(board, WEST + 0.1, 4.5, 20.5, Math.PI / 2);
  ctx.interact('cl_open', board, ctx.anchor(WEST + 1.4, 2.6, 20.5));
  ctx.lamp(0xf1ecdb, WEST + 1.6, 6.2, 20.5, { intensity: 9, distance: 10, size: 2.6, opacity: 0.3 });

  // ----------------------------------------------------- the whiteboard ----
  // Mid-explanation, not wiped clean: a sentence being cut into tokens, with
  // probabilities under the candidates for the next one.
  const wbFrame = box(6.6, 3.3, 0.14, paint('#a28ec0'));
  ctx.add(wbFrame, CX + 1.5, 4.4, SOUTH, 0);
  const wb = box(6.3, 3.0, 0.08, new THREE.MeshStandardMaterial({
    map: whiteboardTexture(), roughness: 0.6,
  }));
  ctx.add(wb, CX + 1.5, 4.4, SOUTH + 0.09, 0);
  ctx.interact('cl_topics', wb, ctx.anchor(CX + 1.5, 2.7, SOUTH + 1.0));

  const tray = box(6.3, 0.12, 0.28, paint('#6c5292'));
  ctx.add(tray, CX + 1.5, 2.78, SOUTH + 0.22);
  const PENS = ['#3c5bc9', '#2f95a0', '#5da558', '#f2cf32'];
  PENS.forEach((c, i) => {
    const pen = cyl(0.05, 0.05, 0.34, paint(c), 8);
    pen.rotation.z = Math.PI / 2;
    ctx.add(pen, CX - 0.4 + i * 0.42, 2.9, SOUTH + 0.22);
  });

  // ------------------------------------------------------ the seating ------
  // Two straight rows, square to the board, with an aisle up the middle. They
  // sit in the northern half of the room so the approach from the doorway is
  // clear, and every chair faces the board (a chair's back is on its -z side,
  // so facing north is a half turn).
  const SEAT = ['#2b4fd1', '#3fc8d8', '#f4d23c', '#b9e3b0', '#9e6fd8'];
  const ROWS = [22.4, 25.2];
  const COLS = [-5.6, -3.4, -1.2, 1.2, 3.4, 5.6];
  ROWS.forEach((z, r) => COLS.forEach((dx, i) => {
    ctx.add(chair(SEAT[(i + r * 2) % SEAT.length], '#f2ecdc'), CX + dx, 0, z, Math.PI);
    ctx.collide(CX + dx, z, 0.9, 0.9, 0);
  }));

  // ------------------------------------------------------- the demo bench --
  // Where whoever is talking actually stands: a low bench off to one side, not
  // a lectern in the middle.
  const bench = table(2.8, 1.1, 1.02, '#4e3278');
  ctx.add(bench, CX - 8.8, 0, 18.6, 0);
  ctx.collide(CX - 8.8, 18.6, 1.3, 2.9, 0);
  ctx.add(monitor(1.3, 0.85), CX - 8.8, 1.06, 18.9, Math.PI);
  ctx.add(box(0.9, 0.05, 0.6, paint('#3e3d47')), CX - 8.2, 1.09, 18.2, 0);

  // ------------------------------------------------- the two taught courses
  // Deliberately smaller than the open series, and side by side, because they
  // are the ordinary university half of what happens here.
  const course = (id, lines, x, tint) => {
    const f = box(3.0, 2.0, 0.14, paint('#312149'));
    ctx.add(f, x, 4.3, SOUTH, 0);
    const p = box(2.75, 1.75, 0.09, new THREE.MeshStandardMaterial({
      map: textPlate(lines, {
        w: 480, h: 300, bg: '#1c1626', border: tint, color: '#edebe3',
        size: 40, font: '"Sometype Mono", monospace', weight: 400,
      }),
      roughness: 0.84,
    }));
    ctx.add(p, x, 4.3, SOUTH + 0.09, 0);
    ctx.interact(id, p, ctx.anchor(x, 3.1, SOUTH + 1.0));
  };
  course('cl_python', ['INTRODUCTION', 'TO PYTHON'], CX - 8.2, '#33a3af');
  course('cl_applied', ['APPLIED', 'PROGRAMMING'], CX + 8.4, '#f2cd2c');

  // ---------------------------------------------------- how to turn up -----
  const pin = noticeBoard(3.6, 2.4);
  ctx.add(pin, WEST + 0.25, 3.4, 15.4, Math.PI / 2);
  ctx.collide(WEST + 0.25, 15.4, 0.4, 3.6, 0);
  const dates = box(0.1, 1.9, 2.9, new THREE.MeshStandardMaterial({
    map: textPlate(['NEXT UP', '', 'reinforcement learning',
      'version control', 'what CI is for', 'models in production'], {
      w: 420, h: 300, bg: '#201f25', border: '#f2cd2c', color: '#e3e0d5',
      size: 32, font: '"Sometype Mono", monospace', weight: 400,
    }),
    roughness: 0.82,
  }));
  ctx.add(dates, WEST + 0.4, 3.5, 15.4, Math.PI / 2);
  ctx.interact('cl_attend', dates, ctx.anchor(WEST + 1.4, 2.4, 15.4));

  // --------------------------------------------------- the informal half ---
  // A kettle and mugs, because the point of the series is that it is not a
  // lecture, and people should be holding something.
  const side = table(2.2, 0.9, 1.0, '#462e6b');
  ctx.add(side, CX + 8.0, 0, 27.0, 0);
  ctx.collide(CX + 8.0, 27.0, 2.2, 1.0, 0);
  ctx.add(cyl(0.22, 0.26, 0.42, paint('#c4c4cc'), 12), CX + 7.4, 1.22, 27.0);
  const MUG = ['#3c5bc9', '#f2cf32', '#2f95a0', '#5da558', '#5471d8'];
  MUG.forEach((c, i) => {
    ctx.add(cyl(0.13, 0.11, 0.22, paint(c), 10),
      CX + 8.1 + (i % 3) * 0.34, 1.12, 26.7 + Math.floor(i / 3) * 0.4);
  });

  // borrowed machines, for people who arrive without one
  ctx.add(bookshelf(3.2, 2.4, 0.8, '#3d295c', 2), CX - 9.4, 0, 27.4, Math.PI);
  ctx.collide(CX - 9.4, 27.4, 3.2, 0.8, 0);
  for (let i = 0; i < 4; i++) {
    ctx.add(box(0.7, 0.07, 0.5, paint('#3e3d47')), CX - 10.4 + i * 0.68, 1.28, 27.4, 0);
  }

  ctx.add(sofa(3.2, '#604983'), CX - 9.6, 0, 21.5, Math.PI / 2);
  ctx.collide(CX - 9.6, 21.5, 1.3, 3.2, 0);

  // ------------------------------------------------------------ dressing ---
  ctx.add(framedArt(1.6, 1.2, '#5da558'), WEST + 0.2, 4.8, 26.6, Math.PI / 2);
  ctx.add(framedArt(1.4, 1.1, '#7a4fb3'), WEST + 0.2, 2.9, 26.6, Math.PI / 2);
  for (const [x, z, sc] of [[WEST + 1.4, 29.0, 1.4], [CX + 10.4, 13.6, 1.2],
    [CX - 10.8, 13.8, 1.35], [CX + 10.6, 29.0, 1.15]]) {
    ctx.add(plant(sc), x, 0, z);
  }
  ctx.add(hangingPlant(1.0), CX + 4, 6.3, 26.5);
  ctx.add(hangingPlant(0.9), CX - 4, 6.3, 15.5);

  ctx.lamp(0xede7d1, CX, 5.8, 20.5, { intensity: 12, distance: 16, size: 3.4, opacity: 0.34 });
  ctx.lamp(0xe9e1c5, CX + 7, 5.2, 26.0, { intensity: 7, distance: 11, size: 2.4, opacity: 0.26 });

  ctx.add(plaque(['everyone', 'welcome']), -12.4, 5.8, 21, -Math.PI / 2);
}

/** A whiteboard part-way through an explanation, not wiped clean. */
function whiteboardTexture() {
  const c = document.createElement('canvas');
  c.width = 900; c.height = 430;
  const g = c.getContext('2d');
  g.fillStyle = '#f6f6f3'; g.fillRect(0, 0, 900, 430);

  g.font = '600 30px "Sometype Mono", monospace';
  g.fillStyle = '#1c2853';
  g.fillText('the cat sat on the', 60, 74);

  // the same sentence, cut into tokens
  const toks = ['the', ' cat', ' sat', ' on', ' the'];
  const cols = ['#3c5bc9', '#2f95a0', '#5da558', '#7a4fb3', '#f2cd2c'];
  let x = 60;
  g.font = '600 26px "Sometype Mono", monospace';
  for (let i = 0; i < toks.length; i++) {
    const w = toks[i].length * 16 + 14;
    g.strokeStyle = cols[i]; g.lineWidth = 2.5;
    g.strokeRect(x, 108, w, 44);
    g.fillStyle = cols[i];
    g.fillText(toks[i].trim(), x + 9, 139);
    x += w + 9;
  }

  // candidates for the next token, with bars
  g.fillStyle = '#1c2853';
  g.font = '600 24px "Sometype Mono", monospace';
  g.fillText('next?', 60, 208);
  const cands = [['mat', 0.41], ['floor', 0.22], ['roof', 0.11], ['bus', 0.03]];
  cands.forEach(([w, p], i) => {
    const y = 244 + i * 40;
    g.fillStyle = '#1c2853';
    g.font = '400 22px "Sometype Mono", monospace';
    g.fillText(w, 70, y + 16);
    g.fillStyle = '#5da558';
    g.fillRect(210, y, 420 * p, 20);
    g.fillStyle = '#6e6c7f';
    g.fillText(p.toFixed(2), 650, y + 16);
  });

  g.strokeStyle = '#3c5bc9'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(700, 200); g.lineTo(840, 200); g.stroke();
  g.fillStyle = '#3c5bc9';
  g.font = '400 20px "Sometype Mono", monospace';
  g.fillText('temperature', 700, 190);
  g.fillText('flattens this', 700, 232);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
