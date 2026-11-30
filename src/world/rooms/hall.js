import * as THREE from 'three';
import { M, box, cyl, lathe, paint, surface, decal, textPlate , FLOOR } from '../materials.js';
import {
  plinth, exhibitSpot, pendant, framedArt, plant, bookshelf, rug, tilePath, bladeSign,
} from '../props.js';
import { STUDIO_DOOR_Z } from '../floorplan.js';

// -----------------------------------------------------------------------------
// rooms/hall.js — the Hall of Fame.
//
// The lab's projects, each on its own lit plinth in its own bay, with the
// totem at the far end of a clear centre aisle. The room is laid out on a
// grid: you can see every exhibit, and every door, from the doorway.
// -----------------------------------------------------------------------------

export function buildHall(ctx) {
  // ------------------------------------------------------------- surfaces --
  // Everything in this room sits on one grid. Four bays, two either side of a
  // clear centre aisle that runs from the lobby door to the totem; each bay is
  // a rug with one thing standing in the middle of it. The west door (the
  // lab) and the east door (partners and sponsors) are each reached by a line
  // of floor tiles in that room's colour, so the ways out are the most
  // visible things on the floor.
  const BAY_X = 8, BAY_Z = [-4.5, 4.5];
  // The south-east bay holds FOUNDMUSIC. The tile path to the partners door
  // runs at z = STUDIO_DOOR_Z, clear of its rug, so the way out stays open.
  for (const sx of [-1, 1]) for (const z of BAY_Z) {
    ctx.add(rug(4.4, 4.4, [1, 1]), sx * BAY_X, FLOOR.rug, z);
  }

  // wayfinding: to the Research Lab (west) and to Partners + Sponsors (east)
  tilePath(ctx, [-3.2, 0], [-14.4, 0], 'cyan', 'ink');
  tilePath(ctx, [3.2, STUDIO_DOOR_Z], [14.4, STUDIO_DOOR_Z], 'violet', 'mint');

  // a colour-block frieze across the back wall, the group's own mark
  const FRIEZE = [['#2b4fd1', '#b9e3b0'], ['#3fc8d8', '#9e6fd8'],
    ['#9e6fd8', '#b9e3b0'], ['#b9e3b0', '#2b4fd1'], ['#3fc8d8', '#2b4fd1']];
  FRIEZE.forEach(([outer, inner], i) => {
    const x = -12 + i * 6;
    ctx.add(box(5.0, 3.4, 0.08, paint(outer)), x, 5.0, -11.2);
    ctx.add(i % 2
      ? box(2.0, 2.0, 0.1, paint(inner))
      : cyl(1.15, 1.15, 0.1, paint(inner), 28, { rot: [Math.PI / 2, 0, 0] }), x, 5.0, -11.12);
  });

  // ---------------------------------------------------------------- light --
  for (const z of [-6, 1, 8]) {
    ctx.add(pendant(['#2b4fd1', '#3fc8d8', '#f4d23c'][[-6, 1, 8].indexOf(z)], 2.4, 0.85), 0, 5.6, z);
    ctx.lamp(0xf4f0e4, 0, 5.1, z, { intensity: 26, distance: 22, size: 5.4, opacity: 0.4 });
    // the beam the pendant hangs from
    ctx.add(box(30, 0.3, 0.5, M.wood('#2d213e', [6, 1])), 0, 7.9, z);
  }

  // ------------------------------------------------------------- exhibits --
  // One per bay, each dead centre on its rug.
  const EXHIBITS = [
    { id: 'ex_zephyr', x: -BAY_X, z: BAY_Z[0], label: 'ZEPHYR · 2026', build: droneExhibit, h: 1.9 },
    { id: 'ex_atlas', x: -BAY_X, z: BAY_Z[1], label: 'ATLAS · 2025', build: footballExhibit, h: 1.55 },
    { id: 'ex_daedalus', x: BAY_X, z: BAY_Z[0], label: 'DAEDALUS · 2025', build: printExhibit, h: 2.3 },
    { id: 'ex_foundmusic', x: BAY_X, z: BAY_Z[1], label: 'FOUNDMUSIC', build: soundExhibit, h: 1.7 },
  ];

  for (const ex of EXHIBITS) {
    const base = plinth(1.8, 1.15, 1.8, ex.label);
    ctx.add(base, ex.x, 0, ex.z);
    ctx.collide(ex.x, ex.z, 1.9, 1.9, 0);

    const piece = ex.build(ctx, ex.x, 1.15, ex.z);
    ctx.interact(ex.id, piece, ctx.anchor(ex.x, ex.h + 0.75, ex.z));

    ctx.add(exhibitSpot(), ex.x, 7.6, ex.z);
    ctx.lamp(0xf1ecdb, ex.x, 4.6, ex.z, { intensity: 9, distance: 8, size: 2.4, opacity: 0.3 });
  }

  // ------------------------------------------------ the lab's own totem ----
  const totem = albersTotem(ctx);
  ctx.add(totem, 0, 0, -9);
  ctx.collide(0, -9, 2.4, 2.4, 0);
  ctx.interact('ex_origin', totem, ctx.anchor(0, 3.6, -9));
  ctx.lamp(0xf1ecdb, 0, 5.2, -8.6, { intensity: 22, distance: 14, size: 4.6, opacity: 0.45 });
  ctx.add(exhibitSpot(0xf1ecdb), 0, 7.4, -9);

  // ------------------------------------------------------------ dressing ---
  // Two benches against the south wall, one either side of the lobby door,
  // square to the room.
  for (const [x, tint] of [[-6.5, '#b9e3b0'], [6.5, '#9e6fd8']]) {
    const z = 10.9;
    ctx.add(box(3.0, 0.42, 1.0, paint(tint)), x, 0.6, z);
    for (const sx of [-1, 1]) ctx.add(box(0.16, 0.6, 0.85, M.wood('#2d213e')), x + sx * 1.25, 0.3, z);
    ctx.collide(x, z, 3.1, 1.1, 0);
  }

  // plants in the three corners that are not a doorway or a staircase
  for (const [x, z, sc] of [[-14.6, 10.6, 1.4], [-14.6, -10.2, 1.3], [10.2, -10.2, 1.15]]) {
    ctx.add(plant(sc), x, 0, z);
    ctx.collide(x, z, 1.0, 1.0, 0);
  }

  // framed plates on the west wall, two either side of the lab door
  [-8.4, -4.8, 4.8, 8.4].forEach((z, i) => {
    const art = framedArt(1.5, 1.15, ['#b9e3b0', '#2b4fd1', '#3fc8d8', '#9e6fd8'][i]);
    ctx.add(art, -15.6, 4.2, z, Math.PI / 2);
  });

  // The room's introduction, on the west wall above the lab door where it is
  // the first thing you face on walking in from the lobby and turning left.
  // (It used to hang on the east wall directly over the partners door, which
  // is most of why nobody could find that door.)
  const panel = box(4.4, 1.5, 0.12, new THREE.MeshStandardMaterial({
    map: textPlate(['THE HALL OF FAME', 'Walk up to anything and press E'], {
      w: 880, h: 300, bg: '#0d0d11', border: '#f4d23c', color: '#f2ecdc',
      size: 64, font: '"Sometype Mono", monospace', weight: 600,
    }),
    roughness: 0.8,
  }));
  ctx.add(panel, -15.6, 6.7, 0, Math.PI / 2);

  // ---------------------------------------------- the way to the sponsors --
  // The partners door is in the east wall at the foot of the stairs. It is
  // announced three ways: the violet tiles on the floor, a yellow sign that
  // stands out from the wall above it (readable as you walk up the hall), and
  // a lamp over the threshold.
  ctx.add(bladeSign(['Partners', '+ sponsors'], { w: 3.2, h: 1.5, size: 150 }), 14.6, 6.5, STUDIO_DOOR_Z);
  ctx.lamp(0xc6a8ec, 14.4, 4.6, STUDIO_DOOR_Z, { intensity: 14, distance: 9, size: 3.0, opacity: 0.4 });

  // a reading nook on the north wall, west of the totem
  ctx.add(bookshelf(3, 3.6, 0.9, '#342053', 3), -8, 0, -10.6);
  ctx.collide(-8, -10.6, 3, 0.9, 0);

  // dust in the pendant light
  const dust = makeDust(ctx);
  ctx.add(dust.points, 0, 0, 0);
  ctx.tick(dust.tick);
}

// ---------------------------------------------------------------------------
// the exhibits themselves
// ---------------------------------------------------------------------------

/** ZEPHYR — a quadrotor hovering above its plinth, rotors idling. */
function droneExhibit(ctx, x, y, z) {
  const g = new THREE.Group();
  const shell = M.metal('#dad8d3', 0.5);
  const dark = paint('#2c2c33', { roughness: 0.6 });

  const body = box(0.86, 0.24, 0.62, shell);
  g.add(body);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    paint('#24346d', { roughness: 0.35, metalness: 0.3 }));
  canopy.scale.set(1, 0.7, 1.2); canopy.position.y = 0.12; g.add(canopy);

  const props = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const arm = box(0.9, 0.07, 0.11, dark);
    arm.position.set(sx * 0.44, 0.02, sz * 0.34);
    arm.rotation.y = -sx * sz * 0.62;
    g.add(arm);

    const ax = sx * 0.78, az = sz * 0.62;
    g.add(cyl(0.1, 0.12, 0.16, dark, 8, { pos: [ax, 0.08, az] }));
    const rotor = new THREE.Group();
    for (let b = 0; b < 2; b++) {
      const blade = box(0.9, 0.02, 0.1, paint('#4c4b57', { roughness: 0.5 }));
      blade.rotation.y = b * Math.PI / 2;
      rotor.add(blade);
    }
    rotor.position.set(ax, 0.18, az);
    g.add(rotor);
    props.push(rotor);

    const leg = box(0.06, 0.34, 0.06, dark);
    leg.position.set(sx * 0.3, -0.2, sz * 0.24); g.add(leg);
  }
  const skid1 = box(0.08, 0.06, 0.9, dark); skid1.position.set(-0.3, -0.38, 0);
  const skid2 = skid1.clone(); skid2.position.x = 0.3;
  g.add(skid1, skid2);

  // status LED, so the thing looks powered
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6),
    paint('#a4dfa0', { emissive: '#a4dfa0', emissiveIntensity: 3 }));
  led.position.set(0, 0.02, 0.33); g.add(led);

  ctx.add(g, x, y + 0.95, z, Math.PI / 4);
  let t = Math.random() * 9;
  ctx.tick((dt) => {
    t += dt;
    g.position.y = y + 0.95 + Math.sin(t * 1.1) * 0.055;
    g.rotation.z = Math.sin(t * 0.8) * 0.035;
    for (let i = 0; i < props.length; i++) props[i].rotation.y += dt * (7 + i * 0.4);
  });
  return g;
}

/** ATLAS — a match ball, slowly turning. */
function footballExhibit(ctx, x, y, z) {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2),
    surface({ map: 'canvas', repeat: [2, 2], color: '#f0efea', roughness: 0.72 }));
  g.add(ball);
  // dark panels, laid on the icosahedron's own vertex directions
  const geo = new THREE.IcosahedronGeometry(0.42, 0);
  const pos = geo.attributes.position;
  const seen = new Set();
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i).normalize();
    const key = v.toArray().map((n) => n.toFixed(2)).join(',');
    if (seen.has(key)) continue;
    seen.add(key);
    const patch = new THREE.Mesh(new THREE.CircleGeometry(0.145, 5), paint('#24232a', { roughness: 0.65 }));
    patch.position.copy(v).multiplyScalar(0.415);
    patch.lookAt(v.clone().multiplyScalar(2));
    g.add(patch);
  }
  const tee = cyl(0.16, 0.2, 0.1, M.metal('#807e92', 0.5), 12);
  tee.position.y = -0.44; g.add(tee);

  ctx.add(g, x, y + 0.58, z);
  let t = 0;
  ctx.tick((dt) => { t += dt; g.rotation.y += dt * 0.35; g.rotation.x = Math.sin(t * 0.5) * 0.12; });
  return g;
}

/** DAEDALUS — a framed generative print on a small easel. */
function printExhibit(ctx, x, y, z) {
  const g = new THREE.Group();
  const art = new THREE.MeshStandardMaterial({ map: generativePrintTexture(), roughness: 0.9 });
  const frame = framedArt(1.15, 1.45, art, '#2d213e');
  frame.position.y = 0.95;
  frame.rotation.x = -0.12;
  g.add(frame);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = box(0.07, 1.5, 0.07, M.wood('#3d295c'));
    leg.position.set(Math.cos(a) * 0.4, 0.6, Math.sin(a) * 0.4 - 0.1);
    leg.rotation.set(-Math.sin(a) * 0.16, 0, Math.cos(a) * 0.16);
    g.add(leg);
  }
  ctx.add(g, x, y, z, 0);
  return g;
}



/**
 * FOUNDMUSIC: a studio speaker and a small field recorder, with a row of short
 * bars in front that rise and fall like grains of sound being played back.
 */
function soundExhibit(ctx, x, y, z) {
  const g = new THREE.Group();
  const cab = box(0.8, 1.1, 0.7, paint('#17171f'));
  cab.position.set(-0.25, 0.55, -0.1);
  g.add(cab);
  for (const [cy, r] of [[0.78, 0.2], [0.32, 0.12]]) {
    const cone = cyl(r, r * 0.8, 0.06, paint('#b9e3b0'), 20, { rot: [Math.PI / 2, 0, 0] });
    cone.position.set(-0.25, cy, 0.26);
    g.add(cone);
  }
  const rec = box(0.32, 0.5, 0.14, paint('#9e6fd8'));
  rec.position.set(0.5, 0.25, 0.1);
  rec.rotation.y = -0.4;
  g.add(rec);
  const mic = cyl(0.06, 0.06, 0.18, paint('#d6d0c2'), 10);
  mic.position.set(0.5, 0.58, 0.1);
  g.add(mic);

  const bars = [];
  for (let i = 0; i < 7; i++) {
    const b = box(0.09, 1, 0.09, paint(['#3fc8d8', '#b9e3b0', '#9e6fd8'][i % 3], { emissiveIntensity: 0.3 }));
    b.position.set(-0.6 + i * 0.2, 0.05, 0.62);
    b.scale.y = 0.1;
    g.add(b);
    bars.push(b);
  }
  let t = 0;
  ctx.tick((dt) => {
    t += dt;
    bars.forEach((b, i) => {
      const h = 0.12 + 0.28 * Math.abs(Math.sin(t * (1.3 + i * 0.37) + i * 1.7));
      b.scale.y = h;
      b.position.y = h / 2;
    });
  });
  ctx.add(g, x, y, z, 0);
  return g;
}

/** The lab's own mark: Albers-style nested squares, standing on a base. */
function albersTotem(ctx) {
  const g = new THREE.Group();
  const base = box(2.2, 0.5, 2.2, M.stone([1, 1]));
  base.position.y = 0.25; g.add(base);
  const column = box(0.5, 3.0, 0.5, M.wood('#2d213e', [1, 2]));
  column.position.y = 1.9;
  g.add(column);

  const cols = ['#f2cd2c', '#f2cd2c', '#2f49a8', '#5c3a88'];
  const sizes = [2.6, 2.0, 1.4, 0.85];
  const squares = [];
  for (let i = 0; i < 4; i++) {
    const s = box(sizes[i], sizes[i], 0.12 + i * 0.03,
      paint(cols[i], { emissive: cols[i], emissiveIntensity: 0.28, roughness: 0.6 }));
    s.position.set(0, 3.4, 0.06 + i * 0.05);
    g.add(s);
    squares.push(s);
  }
  let t = 0;
  ctx.tick((dt) => {
    t += dt;
    for (let i = 0; i < squares.length; i++) {
      squares[i].material.emissiveIntensity = 0.22 + Math.sin(t * 0.8 + i * 0.9) * 0.16;
      squares[i].rotation.z = Math.sin(t * 0.25 + i) * 0.012 * (i + 1);
    }
  });
  return g;
}

// ---------------------------------------------------------------------------
// canvas art
// ---------------------------------------------------------------------------

/** Stand-in for a DAEDALUS output: layered CPPN-ish contours. */
function generativePrintTexture() {
  const c = document.createElement('canvas'); c.width = 384; c.height = 480;
  const g = c.getContext('2d');
  g.fillStyle = '#edebe3'; g.fillRect(0, 0, 384, 480);
  const pal = ['#2f49a8', '#4e8849', '#f2cd2c', '#5c3a88', '#3c6939'];
  for (let layer = 0; layer < 5; layer++) {
    g.strokeStyle = pal[layer];
    g.globalAlpha = 0.55;
    g.lineWidth = 1.1 + layer * 0.25;
    for (let k = 0; k < 26; k++) {
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const t = i / 120 * Math.PI * 2;
        const r = 60 + layer * 22 + Math.sin(t * (3 + layer) + k * 0.24) * (18 + k * 0.7)
          + Math.cos(t * (7 - layer) + layer) * 9;
        const x = 192 + Math.cos(t) * r * 0.8;
        const y = 240 + Math.sin(t) * r;
        i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.closePath(); g.stroke();
    }
  }
  g.globalAlpha = 1;
  g.fillStyle = '#1f182a';
  g.font = '500 15px "Sometype Mono", monospace';
  g.fillText('daedalus / cppn-neat / clip', 22, 456);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Inlaid floor medallion where the aisles cross. */
function medallionTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#503d6c'; g.beginPath(); g.arc(256, 256, 254, 0, 7); g.fill();
  g.fillStyle = '#634a88'; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.fill();
  g.strokeStyle = '#b39cd6'; g.lineWidth = 5;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * 60, 256 + Math.sin(a) * 60);
    g.lineTo(256 + Math.cos(a) * 205, 256 + Math.sin(a) * 205);
    g.stroke();
  }
  g.fillStyle = '#f2cd2c'; g.beginPath(); g.arc(256, 256, 58, 0, 7); g.fill();
  g.fillStyle = '#1f182a'; g.beginPath(); g.arc(256, 256, 30, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Motes drifting through the pendant light. */
function makeDust(ctx) {
  const N = 150;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3), vel = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 30;
    pos[i * 3 + 1] = Math.random() * 7;
    pos[i * 3 + 2] = -11 + Math.random() * 23;
    vel[i] = 0.08 + Math.random() * 0.18;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xf5f1e5, size: 0.055, transparent: true, opacity: 0.4,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const HOME_PT = new THREE.Vector3(0, 3, 0);
  const tick = (dt, playerPos) => {
    // no point animating motes nobody is in the room to see
    if (playerPos && playerPos.distanceToSquared(HOME_PT) > 1200) return;
    const a = geo.attributes.position.array;
    for (let i = 0; i < N; i++) {
      a[i * 3 + 1] += vel[i] * dt;
      if (a[i * 3 + 1] > 7) a[i * 3 + 1] = 0.2;
      a[i * 3] += Math.sin(performance.now() * 0.0003 + i) * dt * 0.1;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return { points, tick };
}
