// -----------------------------------------------------------------------------
// Timeline: what is coming up, at ?mode=timeline. Not linked from anywhere
// except the Projects page.
//
// No calendar and no empty days: just the things there are, in date order, as
// stops along one bar that runs left to right and wraps onto the next line.
// The stops share each line between them, so with a few they are wide, and as
// more are added they shrink and the rest slide along to make room, until a
// line is full and the bar carries on below.
//
// Two kinds of stop: events (lab.events, db/005_events.sql), added here, and
// open todos with a due date, from the Projects board. What is over is left
// out unless "Show past" is ticked; open todos stay even when late, since they
// still need doing.
//
// The page is the todo board's connection, live updates and dialogs with a
// different thing drawn: it extends TodoBoard and replaces what it loads and
// renders.
// -----------------------------------------------------------------------------

import { TodoBoard, labNav, esc, COLORS, recolor, on, strip } from './TodoBoard.js';
import { C } from '../brand.js';

const DEFAULT_COLOR = C.royal;
const PREFS = 'ai.timeline';
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Dates are days, handled as local 'YYYY-MM-DD' strings like the database's.
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => new Date(`${s}T00:00`);
const between = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);   // days from a to b
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** "Thu 17 Dec", "17–26 Dec", "30 Dec – 2 Jan" (in the reader's own date style), with the year only when it is not this one. */
function when(a, b) {
  const da = parse(a);
  const db = parse(b);
  const year = db.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined;
  if (a === b) return da.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year });
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year }).formatRange(da, db);
}

/** "tomorrow", "in 3 days", "in 2 weeks", "in 4 months". */
function ahead(days) {
  if (days === 1) return 'tomorrow';
  if (days < 14) return `in ${days} days`;
  if (days < 60) return `in ${Math.round(days / 7)} weeks`;
  return `in ${Math.round(days / 30)} months`;
}

export class Timeline extends TodoBoard {
  constructor(root) {
    super(root);
    this.events = [];
    let prefs = {};
    try { prefs = JSON.parse(localStorage.getItem(PREFS)) || {}; } catch { /* private browsing */ }
    this.showTodos = prefs.showTodos ?? true;
    this.showPast = prefs.showPast ?? false;
  }

  get stylesheets() { return [...super.stylesheets, './src/styles/timeline.css']; }

  mount() {
    this._stylesheets();
    document.title = 'Timeline · Analogue Intelligence Lab';
    const el = document.createElement('main');
    el.className = 'plain todos timeline';
    el.innerHTML = this._shell();
    this.root.appendChild(el);
    this.el = el;
    this.track = el.querySelector('.tl-track');
    this.grid = this.track;          // so the board's _rects/_flip slide the stops around
    window.AI = { mode: 'timeline', site: this };   // the boot watchdog stands down

    el.querySelector('[data-retry]').addEventListener('click', () => this._connect());
    el.querySelector('[data-new-event]').addEventListener('click', () => this._editEvent(null));
    for (const [sel, key] of [['[data-show-todos]', 'showTodos'], ['[data-show-past]', 'showPast']]) {
      el.querySelector(sel).addEventListener('change', (e) => {
        this[key] = e.target.checked;
        this._savePrefs();
        this._render();
      });
    }
    this.track.addEventListener('click', (e) => {
      const card = e.target.closest('[data-event]');
      if (card) this._editEvent(this.events.find((ev) => ev.id === Number(card.dataset.event)));
    });

    this._eventDialog();
    this._connect();
    this._live();
  }

  _shell() {
    return `
      <header class="p-top ready">
        <a class="p-wordmark" href="?mode=page">
          <img src="./assets/logo.png" alt="" />
          <span>Analogue Intelligence Lab</span>
        </a>
        ${labNav('timeline')}
        <span class="t-conn" data-state="probing">Connecting…</span>
      </header>

      <section class="p-section t-head">
        <div class="t-head-row" style="${strip(19)}">
          <h1>Timeline</h1>
          <span class="t-tag">Lab only</span>
          <button class="t-btn" type="button" data-new-event data-needs-db disabled>+ Add</button>
        </div>
        <p class="t-hint">Everything coming up, in order. Click something to change it.</p>
        <div class="t-error" hidden>
          <p><strong>Could not reach the lab database.</strong> This page only works on the lab network or over Tailscale.</p>
          <p class="t-error-detail"></p>
          <button class="t-btn ghost" type="button" data-retry>Try again</button>
        </div>
        <div class="t-error tl-missing" hidden>
          <p><strong>The timeline's table is not there yet.</strong> Run <code>db/005_events.sql</code> on the lab machine (see db/README.md).</p>
        </div>
      </section>

      <section class="tl-wrap">
        <div class="tl-options">
          <label class="tl-check"><input type="checkbox" data-show-todos${this.showTodos ? ' checked' : ''} /> Todo due dates</label>
          <label class="tl-check"><input type="checkbox" data-show-past${this.showPast ? ' checked' : ''} /> Show past</label>
        </div>
        <div class="tl-track"></div>
        <p class="t-empty tl-none" hidden>Nothing scheduled. Add the first thing.</p>
      </section>`;
  }

  _savePrefs() {
    try { localStorage.setItem(PREFS, JSON.stringify({ showTodos: this.showTodos, showPast: this.showPast })); } catch { /* ignore */ }
  }

  // ---------------------------------------------------------------- data

  async _load() {
    // One after another, like the board (see TodoBoard._req).
    let events = [];
    let missing = false;
    try {
      events = await this._req('/events?select=*,project:projects(id,key,name,color)&order=starts_on.asc,ends_on.asc,id.asc');
    } catch (e) {
      // PostgREST answers 404 "Could not find the table" before the migration has run
      if (!/schema cache|does not exist|^404$/i.test(e.message)) throw e;
      missing = true;
    }
    const projects = await this._req('/projects?select=id,key,name,color,todos(id,key,title,status,due)&order=position.asc,id.asc&todos.due=not.is.null');
    const changes = await this._req('/changes?select=version').catch(() => []);
    this.events = recolor(events);
    this.projects = recolor(projects);
    this.version = changes[0]?.version;
    this.missing = missing;
    this.loaded = true;
  }

  /** The stops, in date order: events, and open todos with a due date if shown. */
  _items() {
    const today = iso(new Date());
    const items = [];
    for (const ev of this.events) {
      const over = ev.ends_on < today;
      if (over && !this.showPast) continue;
      const now = !over && ev.starts_on <= today;
      const left = between(today, ev.ends_on);
      items.push({
        key: `e${ev.id}`, kind: 'event', ev, title: ev.title, date: ev.starts_on,
        color: ev.color || ev.project?.color || DEFAULT_COLOR,
        when: when(ev.starts_on, ev.ends_on),
        state: over ? 'past' : now ? 'now' : '',
        rel: over ? `${plural(between(ev.ends_on, today), 'day')} ago`
          : now ? (left ? `now · ${plural(left + 1, 'day')} left` : 'today')
          : ahead(between(today, ev.starts_on)),
      });
    }
    if (this.showTodos) {
      for (const p of this.projects) {
        for (const t of p.todos) {
          if (!t.due || t.status === 'done') continue;
          const d = between(today, t.due);
          items.push({
            key: `t${t.id}`, kind: 'todo', t, p, title: t.title, date: t.due, color: p.color,
            when: when(t.due, t.due),
            state: d < 0 ? 'late' : d === 0 ? 'now' : '',
            rel: d < 0 ? `${plural(-d, 'day')} late` : d === 0 ? 'due today' : `due ${ahead(d)}`,
          });
        }
      }
    }
    // by date; on the same day events before todos, then by name
    return items.sort((a, b) => a.date.localeCompare(b.date)
      || (a.kind === b.kind ? 0 : a.kind === 'event' ? -1 : 1)
      || a.title.localeCompare(b.title));
  }

  // -------------------------------------------------------------- drawing

  _render() {
    if (!this.el) return;
    this.el.querySelector('.tl-missing').hidden = !this.missing;
    this.el.querySelector('[data-new-event]').disabled = !this.api || this.missing;

    // Keyed, like the project blocks: a stop that was already there is kept,
    // so it slides and resizes to its new place instead of being redrawn.
    const items = this._items();
    const before = this._rects();
    const seen = new Set();
    for (const it of items) {
      let node = this.track.querySelector(`:scope > [data-id="${it.key}"]`);
      const fresh = !node;
      if (fresh) {
        node = document.createElement('article');
        node.dataset.id = it.key;
      }
      node.className = `tl-node tl-${it.kind}${it.state ? ` ${it.state}` : ''}`;
      node.style.setProperty('--c', it.color);
      node.style.setProperty('--c-on', on(it.color));
      node.innerHTML = this._node(it);
      this.track.appendChild(node);                // appending in order is the reorder
      seen.add(it.key);
      if (fresh && this.drawn && !calm()) {
        node.animate([{ opacity: 0, transform: 'scale(0.85)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
      }
    }
    for (const node of [...this.track.children]) {
      if (!seen.has(node.dataset.id)) node.remove();
    }
    this.el.querySelector('.tl-none').hidden = items.length > 0 || !this.loaded;
    this._flip(before);
    this.drawn = true;
  }

  _node(it) {
    const head = `
      <div class="tl-when"><span class="tl-date">${esc(it.when)}</span><span class="tl-rel">${esc(it.rel)}</span></div>
      <div class="tl-axis" aria-hidden="true"><span class="tl-dot"></span></div>`;
    if (it.kind === 'todo') {
      return `${head}
        <a class="tl-card" href="?mode=todos" title="${esc(it.t.key)} ${esc(it.t.title)} · ${esc(it.p.name)}">
          <span class="t-key">${esc(it.t.key)}</span>
          <span class="tl-title">${esc(it.t.title)}</span>
          ${it.t.status === 'doing' ? '<span class="tl-sub">In progress</span>' : ''}
        </a>`;
    }
    const ev = it.ev;
    const days = between(ev.starts_on, ev.ends_on) + 1;
    return `${head}
      <button class="tl-card" type="button" data-event="${ev.id}" title="${esc(ev.title)}${ev.notes ? `\n${esc(ev.notes)}` : ''}">
        ${ev.project ? `<span class="t-key">${esc(ev.project.key)}</span>` : ''}
        <span class="tl-title">${esc(ev.title)}</span>
        ${ev.notes ? `<span class="tl-notes">${esc(ev.notes)}</span>` : ''}
        ${days > 1 ? `<span class="tl-sub">${plural(days, 'day')}</span>` : ''}
      </button>`;
  }

  // --------------------------------------------------------------- dialog

  _eventDialog() {
    const swatches = ['', ...COLORS].map((c, i) => `
      <label class="t-swatch-opt${c ? '' : ' tl-auto'}" style="--c:${c || 'transparent'}" title="${c || "The project's colour"}">
        <input type="radio" name="color" value="${c}"${i === 0 ? ' checked' : ''} />
        <span></span>
      </label>`).join('');

    this.openEventForm = this._dialog(`
      <label>What <input name="title" required maxlength="200" autocomplete="off" placeholder="Paper deadline, conference, away…" /></label>
      <div class="t-row t-row-2">
        <label>From <input name="starts_on" type="date" required /></label>
        <label>Until <input name="ends_on" type="date" /></label>
      </div>
      <label>Project <select name="project_id" data-project-pick></select></label>
      <label>Notes <textarea name="notes" rows="2"></textarea></label>
      <fieldset class="t-colors"><legend>Colour</legend>${swatches}</fieldset>`, {
      read: (f) => ({
        title: f.get('title').trim(),
        starts_on: f.get('starts_on'),
        ends_on: f.get('ends_on') || f.get('starts_on'),     // empty: a single day
        project_id: f.get('project_id') ? Number(f.get('project_id')) : null,
        notes: f.get('notes').trim(),
        color: f.get('color') || null,
      }),
      onSave: async (fields) => {
        if (this.editingEvent) {
          const rows = await this._req(`/events?id=eq.${this.editingEvent.id}`, { method: 'PATCH', body: JSON.stringify(fields) });
          if (!rows.length) throw new Error('this was deleted in the meantime.');
        } else {
          await this._req('/events', { method: 'POST', body: JSON.stringify(fields), headers: { Prefer: 'return=minimal' } });
        }
      },
      onDelete: {
        confirm: () => `Delete "${this.editingEvent.title}"?`,
        run: () => this._req(`/events?id=eq.${this.editingEvent.id}`, { method: 'DELETE' }),
      },
    });

    // the end follows the start, and can't be put before it
    const form = this.el.querySelector('[data-project-pick]').form;
    form.elements.starts_on.addEventListener('change', () => {
      const { starts_on: s, ends_on: e } = form.elements;
      e.min = s.value;
      if (e.value && e.value < s.value) e.value = s.value;
    });
  }

  _editEvent(ev) {
    if (!this.api || this.missing) return;
    this.editingEvent = ev;
    const pick = this.el.querySelector('[data-project-pick]');
    pick.innerHTML = `<option value="">None</option>${this.projects.map((p) =>
      `<option value="${p.id}">${esc(p.key)} · ${esc(p.name)}</option>`).join('')}`;
    this.openEventForm(ev ? 'Edit' : 'Add to the timeline', ev, (form, x) => {
      for (const k of ['title', 'starts_on', 'ends_on', 'notes']) form.elements[k].value = x[k] ?? '';
      form.elements.project_id.value = x.project_id ?? '';
      const radio = [...form.elements.color].find((r) => r.value === (x.color ?? ''));
      if (radio) radio.checked = true;
    });
    const form = pick.form;
    if (!ev) form.elements.starts_on.value = iso(new Date());
    form.elements.ends_on.min = form.elements.starts_on.value;
  }
}
