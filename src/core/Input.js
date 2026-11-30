import * as THREE from 'three';

// -----------------------------------------------------------------------------
// Input — keyboard, mouse, touch and gamepad, reduced to one small answer.
//
// The scheme is the one third-person games settled on, so nobody has to learn
// it:
//
//   W A S D          move, relative to the camera (W is always "away from me")
//   ↑ ↓              also move forward and back
//   ← →              turn the camera
//   Shift            run
//   drag (mouse)     look around: sideways turns the camera, up and down tilts it
//   wheel / pinch    zoom
//   E / click        read the nearest thing, or talk to the nearest person
//
//   touch            left half of the screen is a thumbstick that appears where
//                    the thumb lands; dragging on the right half looks around
//   gamepad          left stick moves, right stick looks, A interacts, B or
//                    either trigger runs
//
// The figure turns to face wherever it is walking; the camera only turns when
// it is asked to (or, gently, to come round behind a long sideways walk).
//
// A press that ends quickly and close to where it started is a *tap*, and a
// tap on an exhibit or a person opens it. A tap on bare floor does nothing.
//
// Keys typed into a text field (the name box in the prologue, say) are never
// treated as shortcuts.
// -----------------------------------------------------------------------------

export const IS_TOUCH = (() => {
  try {
    return window.matchMedia('(pointer: coarse)').matches
      || navigator.maxTouchPoints > 0;
  } catch { return false; }
})();

const TAP_MS = 320;          // longer than this and it was a drag, not a tap
const TAP_PX = 12;
const DRAG_START_PX = 8;     // travel before a press becomes a drag
const DRAG_RANGE_PX = 64;    // thumbstick travel for full deflection
const DEAD_ZONE = 0.14;
const STICK_ZONE = 0.5;      // touches left of this fraction of the width are the stick
const PAD_DEAD = 0.18;       // gamepad stick dead zone

const FORWARD = ['w', 'arrowup'];
const BACK = ['s', 'arrowdown'];
const LEFT = ['a'];
const RIGHT = ['d'];
const TURN_LEFT = ['arrowleft'];
const TURN_RIGHT = ['arrowright'];
const RUN = ['shift'];
const ALL_MOVE = [...FORWARD, ...BACK, ...LEFT, ...RIGHT, ...TURN_LEFT, ...TURN_RIGHT];

/** True when a key event is somebody typing, not somebody playing. */
function isTyping(e) {
  const t = e.target;
  if (!t || t === window || t === document.body) return false;
  const tag = (t.tagName || '').toLowerCase();
  if (tag === 'textarea' || tag === 'select') return true;
  if (tag === 'input') {
    const type = (t.type || 'text').toLowerCase();
    return !['range', 'checkbox', 'radio', 'button', 'submit', 'color'].includes(type);
  }
  return !!t.isContentEditable;
}

export class Input {
  constructor(engine) {
    this.engine = engine;
    this.keys = new Set();
    this.enabled = true;
    this.pointer = new THREE.Vector2();
    this._clickHandlers = [];
    this._keyHandlers = new Map();
    // The thumbstick, in the camera's frame: x +1 is full right, y +1 is full
    // forward. Written by the pointer handlers below.
    this.axis = { x: 0, y: 0 };
    // Look input since the last frame, in pixels. Player takes it and zeroes it.
    this.look = { dx: 0, dy: 0 };
    this.isTouch = IS_TOUCH;
    this.dragging = false;
    // UI hooks for drawing the pad under the finger (see core/Touch.js)
    this.onDragStart = () => {};
    this.onDragMove = () => {};
    this.onDragEnd = () => {};
    this._down = null;
    this._pointers = new Map();

    window.addEventListener('keydown', (e) => {
      if (isTyping(e)) return;
      const k = e.key.toLowerCase();
      if (ALL_MOVE.includes(k) || RUN.includes(k)) {
        this.keys.add(k);
        if (k.startsWith('arrow')) e.preventDefault();   // stop the page scrolling
      }
      if (e.repeat) return;                              // one-shot keys fire once
      const hs = this._keyHandlers.get(k);
      if (hs) hs.forEach((fn) => fn(e));
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => { this.keys.clear(); this._endDrag(); });

    const canvas = engine.canvas;
    // The page must not scroll or zoom under a drag.
    canvas.style.touchAction = 'none';

    canvas.style.cursor = 'grab';

    canvas.addEventListener('pointerdown', (e) => {
      this._pointers.set(e.pointerId, e);
      // A second finger means a pinch, which is neither a walk nor a look.
      if (this._pointers.size > 1) { this._endDrag(); this._down = null; return; }
      if (!this.enabled) return;
      if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
      // A finger on the left half is the thumbstick; anything else looks.
      const stick = e.pointerType !== 'mouse' && e.clientX < window.innerWidth * STICK_ZONE;
      this._down = {
        x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY,
        t: performance.now(), id: e.pointerId, drag: false, stick,
      };
      try { canvas.setPointerCapture(e.pointerId); } catch { /* not fatal */ }
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    canvas.addEventListener('pointermove', (e) => {
      if (this._pointers.has(e.pointerId)) this._pointers.set(e.pointerId, e);
      const d = this._down;
      if (!d || e.pointerId !== d.id) return;
      if (!this.enabled) { this._endDrag(); this._down = null; return; }
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      const dist = Math.hypot(dx, dy);
      if (!d.drag) {
        if (dist < DRAG_START_PX) return;             // still might be a tap
        d.drag = true;
        this.dragging = true;
        d.lx = e.clientX; d.ly = e.clientY;           // no jump on the first frame
        if (d.stick) this.onDragStart(d.x, d.y);
        else canvas.style.cursor = 'grabbing';
      }
      if (d.stick) {
        const k = Math.min(dist, DRAG_RANGE_PX) / (dist || 1);
        const nx = (dx * k) / DRAG_RANGE_PX, ny = (dy * k) / DRAG_RANGE_PX;
        const mag = Math.hypot(nx, ny);
        this.axis.x = mag < DEAD_ZONE ? 0 : nx;
        this.axis.y = mag < DEAD_ZONE ? 0 : -ny;
        this.onDragMove(nx * DRAG_RANGE_PX, ny * DRAG_RANGE_PX);
      } else {
        this.look.dx += e.clientX - d.lx;
        this.look.dy += e.clientY - d.ly;
        d.lx = e.clientX; d.ly = e.clientY;
      }
    });

    const up = (e, cancelled) => {
      this._pointers.delete(e.pointerId);
      const d = this._down;
      if (!d || e.pointerId !== d.id) return;
      this._down = null;
      const wasDrag = d.drag;
      this._endDrag();
      if (cancelled || wasDrag || !this.enabled) return;
      if (performance.now() - d.t > TAP_MS) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > TAP_PX) return;
      this._setPointer(e);
      this._act();
    };
    canvas.addEventListener('pointerup', (e) => up(e, false));
    canvas.addEventListener('pointercancel', (e) => up(e, true));
    canvas.addEventListener('lostpointercapture', (e) => {
      if (this._down && e.pointerId === this._down.id) { this._down = null; this._endDrag(); }
    });

    // the wheel pulls the camera in and out
    canvas.addEventListener('wheel', (e) => {
      if (!this.enabled) return;
      e.preventDefault();
      this.engine.zoomBy(Math.exp(Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * 0.0016));
    }, { passive: false });
  }

  _endDrag() {
    const was = this.dragging;
    this.dragging = false;
    this.axis.x = 0;
    this.axis.y = 0;
    this.engine.canvas.style.cursor = 'grab';
    if (was) this.onDragEnd();
  }

  onObjectClick(fn) { this._clickHandlers.push(fn); }

  /** onKey('e', fn) — one-shot key, fires once per press. */
  onKey(key, fn) {
    const k = key.toLowerCase();
    if (!this._keyHandlers.has(k)) this._keyHandlers.set(k, []);
    this._keyHandlers.get(k).push(fn);
  }

  /** A tap: objects first, then people. A tap on bare floor does nothing. */
  _act() {
    for (const h of this._clickHandlers) { if (h(this.pointer)) return; }
  }

  _setPointer(e) {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  /** The first connected gamepad, read fresh (browsers only update on poll). */
  _pad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) if (p && p.connected && p.axes.length >= 2) return p;
    return null;
  }

  /**
   * What the visitor is asking for this frame, in the camera's frame:
   *   { x: -1..1 (right +), y: -1..1 (forward +), turn: -1..1 (right +),
   *     lookX, lookY (pixels of drag since last frame), run }
   * Never null while enabled, so held velocity can ease out; returns null
   * only when input is switched off.
   */
  drive() {
    const lookX = this.look.dx, lookY = this.look.dy;
    this.look.dx = 0; this.look.dy = 0;
    if (!this.enabled) return null;

    let x = 0, y = 0, turn = 0;
    const held = (list) => list.some((k) => this.keys.has(k));
    if (held(FORWARD)) y += 1;
    if (held(BACK)) y -= 1;
    if (held(LEFT)) x -= 1;
    if (held(RIGHT)) x += 1;
    if (held(TURN_LEFT)) turn -= 1;
    if (held(TURN_RIGHT)) turn += 1;
    let run = held(RUN);

    x += this.axis.x; y += this.axis.y;

    const pad = this._pad();
    if (pad) {
      const dz = (v) => (Math.abs(v) < PAD_DEAD ? 0 : (v - Math.sign(v) * PAD_DEAD) / (1 - PAD_DEAD));
      x += dz(pad.axes[0]); y -= dz(pad.axes[1]);
      if (pad.axes.length >= 4) turn += dz(pad.axes[2]);
      const b = (i) => !!pad.buttons[i]?.pressed;
      if (b(1) || b(6) || b(7)) run = true;
      // A is E, once per press
      if (b(0) && !this._padA) this.press('e');
      this._padA = b(0);
    }

    // diagonals are not faster than straight lines, but a half-pushed stick
    // is still a walk rather than a run
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y, turn: THREE.MathUtils.clamp(turn, -1, 1), lookX, lookY, run };
  }

  /** Fire a bound key handler from somewhere other than the keyboard. */
  press(key) {
    const hs = this._keyHandlers.get(key.toLowerCase());
    if (hs) hs.forEach((fn) => fn({ key }));
  }
}
