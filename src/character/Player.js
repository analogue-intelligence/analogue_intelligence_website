import * as THREE from 'three';
import { buildFigure } from './figure.js';

// -----------------------------------------------------------------------------
// Player — the visitor.
//
// Moves the way a character in a third-person game moves. Two directions are
// kept apart:
//
//   heading   where the camera is looking. W walks along it, A and D across it.
//             Dragging (or ← →, or the right stick) turns it.
//   facing    where the figure is pointing. It turns, quickly, to face wherever
//             it is walking, so pressing S walks toward the camera rather than
//             shuffling backwards.
//
// Velocity builds and bleeds off over about a tenth of a second: quick enough
// to feel direct, slow enough not to look like a cursor. When you walk
// sideways for a while without touching the camera it drifts round behind
// you, so the keyboard alone is enough to get anywhere.
//
// Movement is axis-separated so sliding along a wall feels right instead of
// stopping dead, and every candidate position is checked against Nav, which
// answers with a floor height or a refusal. Colliders carry the floor they sit
// on, so a bookshelf upstairs can't block you downstairs.
// -----------------------------------------------------------------------------

const LOOK_SENS = 0.0052;      // radians of camera turn per pixel dragged
const TILT_SENS = 0.0032;      // radians of camera tilt per pixel dragged
const ACCEL = 16;              // 1/s, speeding up
const BRAKE = 20;              // 1/s, stopping
const FACE_RATE = 14;          // 1/s, how fast the figure turns to its direction
const RECENTRE_AFTER = 0.9;    // seconds without a manual look before the camera follows
const RECENTRE_RATE = 1.15;    // radians per second, at a pure sidestep

const wrap = (a) => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;

export class Player {
  constructor(colliders, nav, appearance) {
    this.colliders = colliders;
    this.nav = nav;
    // Brisk. The building is about a hundred units end to end, and at 7.6 the
    // walk between the two far rooms was long enough to be a chore.
    this.speed = 7.4;           // walking pace
    this.runSpeed = 12.5;       // with Shift held
    this.turnSpeed = 2.6;       // radians per second, ← → or the right stick
    this.radius = 0.62;
    this.heading = Math.PI;     // the camera's direction: -z, toward the building
    this.facing = Math.PI;      // the figure's direction
    this.tilt = 0;              // camera tilt asked for by dragging; the engine reads it
    this._vel = new THREE.Vector2();   // world velocity: x, z
    this._speed = 0;            // |velocity|, kept for anything that reads it
    this._sinceLook = 9;        // seconds since the camera was last turned by hand
    this._targetY = 0;
    this._stepAccum = 0;
    this._t = 0;
    this.onFootstep = () => {};
    this.moving = false;
    this.group = new THREE.Group();
    this.figure = null;

    this.lamp = new THREE.PointLight(0xffffff, 4, 8, 2);
    this.lamp.position.set(0, 2.2, 0);
    this.group.add(this.lamp);

    this.setAppearance(appearance);
    this.group.scale.setScalar(0.001);
    this.revealed = false;
  }

  /** Rebuild the body from a new appearance — used by the character creator. */
  setAppearance(appearance) {
    if (this.figure) this.group.remove(this.figure.group);
    this.figure = buildFigure(appearance);
    this.appearance = this.figure.appearance;
    this.group.add(this.figure.group);
  }

  get position() { return this.group.position; }
  get y() { return this.group.position.y; }

  setPosition(v) { this.group.position.copy(v); this._targetY = v.y; this._speed = 0; this._vel?.set(0, 0); }

  /** Face a direction outright (radians, 0 = +z). */
  setHeading(h) {
    this.heading = h;
    this.facing = h;
    this.group.rotation.y = h;
    this._sinceLook = 9;
  }

  /** Unit vector along the camera's heading, on the floor plane. */
  forward(out = new THREE.Vector3()) {
    return out.set(Math.sin(this.heading), 0, Math.cos(this.heading));
  }

  reveal() {
    this.revealed = true;
    const start = performance.now();
    const anim = () => {
      const k = Math.min((performance.now() - start) / 480, 1);
      const e = 1 - Math.pow(1 - k, 3);
      this.group.scale.setScalar(0.001 + e);
      if (k < 1) requestAnimationFrame(anim); else this.group.scale.setScalar(1);
    };
    anim();
  }

  update(dt, input) {
    this._t += dt;
    const cmd = this.revealed ? input.drive() : null;
    const mx = cmd?.x ?? 0, my = cmd?.y ?? 0;
    const top = cmd?.run ? this.runSpeed : this.speed;

    // ---- the camera: by hand first --------------------------------------
    const looked = cmd ? Math.abs(cmd.lookX) + Math.abs(cmd.lookY) + Math.abs(cmd.turn) : 0;
    if (cmd) {
      this.heading -= cmd.lookX * LOOK_SENS + cmd.turn * this.turnSpeed * dt;
      this.tilt = THREE.MathUtils.clamp(this.tilt + cmd.lookY * TILT_SENS, -0.2, 0.3);
    }
    this._sinceLook = looked > 0 ? 0 : this._sinceLook + dt;

    // ---- wanted velocity, in the world, relative to the camera -----------
    const f = this.forward(_fwd);
    const rx = -f.z, rz = f.x;                      // right of the heading
    const wx = (f.x * my + rx * mx) * top;
    const wz = (f.z * my + rz * mx) * top;
    const pushing = mx !== 0 || my !== 0;
    const k = Math.min(dt * (pushing ? ACCEL : BRAKE), 1);
    this._vel.x += (wx - this._vel.x) * k;
    this._vel.y += (wz - this._vel.y) * k;
    if (!pushing && this._vel.lengthSq() < 0.01) this._vel.set(0, 0);
    this._speed = this._vel.length();

    // ---- the figure turns to face where it is going ----------------------
    if (pushing && this._speed > 0.4) {
      const want = Math.atan2(this._vel.x, this._vel.y);
      this.facing = wrap(this.facing + wrap(want - this.facing) * Math.min(dt * FACE_RATE, 1));
    }
    this.group.rotation.y = this.facing;

    // ---- and the camera comes round behind a long sideways walk ----------
    // Only the sideways part counts: walking straight toward the camera (S)
    // must not swing it, or you could never walk back the way you came.
    if (pushing && this._sinceLook > RECENTRE_AFTER && Math.abs(mx) > 0.05) {
      const off = wrap(this.facing - this.heading);
      this.heading += Math.sin(off) * RECENTRE_RATE * Math.abs(mx) * dt;
    }
    this.heading = wrap(this.heading);

    this.moving = false;
    if (this._speed > 0.01 && this.revealed) {
      const movedX = this._tryAxis('x', this._vel.x * dt);
      const movedZ = this._tryAxis('z', this._vel.y * dt);
      // Blocked on one axis: drop that part of the velocity and keep the
      // other, which is what sliding along a wall is.
      if (!movedX) this._vel.x *= 0.2;
      if (!movedZ) this._vel.y *= 0.2;

      if (movedX || movedZ) {
        this.moving = this._speed > 0.6;
        this._stepAccum += this._speed * dt;
        if (this._stepAccum > 2.1) { this._stepAccum = 0; this.onFootstep(); }
      }
    }

    this.group.position.y += (this._targetY - this.group.position.y) * Math.min(dt * 12, 1);
    this.figure.animate(this._t, this.moving, this._speed / this.speed);
    this.lamp.intensity = 4;
  }

  /** Try to move on one axis; commit only if there's a legal floor and no prop. */
  _tryAxis(axis, amount) {
    if (Math.abs(amount) < 1e-5) return false;
    const p = this.group.position;
    const nx = axis === 'x' ? p.x + amount : p.x;
    const nz = axis === 'z' ? p.z + amount : p.z;

    const r = this.nav.resolve(nx, nz, this._targetY);
    if (!r.ok) return false;
    if (this._collides(nx, nz, r.y)) return false;

    p[axis] += amount;
    this._targetY = r.y;
    return true;
  }

  _collides(x, z, y) {
    for (const c of this.colliders) {
      if (Math.abs((c.y ?? 0) - y) > 2.2) continue;
      const hx = c.w / 2 + this.radius, hz = c.d / 2 + this.radius;
      if (Math.abs(x - c.x) < hx && Math.abs(z - c.z) < hz) return true;
    }
    return false;
  }
}

const _fwd = new THREE.Vector3();
