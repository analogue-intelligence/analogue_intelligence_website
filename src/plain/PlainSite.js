import { ORG, EMAIL } from '../data/content.js';
import { MEMBERS } from '../data/people.js';
import { LAB, SECTIONS, CONTACT } from './copy.js';
import { SPONSORS, SPONSOR_PITCH, SLOTS } from '../data/sponsors.js';
import { PUBLICATIONS, PUBLICATIONS_COPY } from '../data/publications.js';
import { C } from '../brand.js';
import { mosaic, tileStrip, tileBlock, textRects } from '../ui/mosaic.js';

// -----------------------------------------------------------------------------
// PlainSite — the reading version of the lab website.
//
// Laid out the way a research group site normally is. A header with the group
// name and section links, a short statement of what the group does, then
// sections of equal cards, then people, then how to get in touch.
//
// It shares its colours, type and tile vocabulary with the building (see
// brand.js and styles/tokens.css). Sponsors come from data/sponsors.js, the
// same list the sponsor wall in the Partners Room is built from.
//
// Two rules the first version broke:
//
//   1. Every row is full. Each section declares how many columns it wants and
//      carries a matching number of cards, so no card is left sitting alone at
//      the end of a row. Below 1040px everything drops to two columns, below
//      660px to one, and both divide the counts used here (2, 3 and 4) evenly.
//   2. The page is short. Each card is a few sentences. The full text of every
//      object is in the building, which is one click away at all times.
//
// The words come from plain/copy.js rather than data/content.js, so the
// website and the building can each be written in their own voice without
// either drifting from the facts.
// -----------------------------------------------------------------------------

const esc = (s) => String(s).replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));

/** Short link keys in copy.js, so the copy file holds no URLs. */
function href(key) {
  if (key === 'email') return EMAIL;
  if (key === 'org') return ORG;
  return `${ORG}/${key}`;
}

/** Royal blue is the one logo colour dark enough to need light text on it. */
const dark = (hex) => String(hex).toLowerCase() === C.royal;
const EMAIL_TEXT = 'Contact';//EMAIL.replace('mailto:', '');

export class PlainSite {
  constructor(root = document.getElementById('ui-root')) {
    this.root = root;
  }

  mount() {
    this._stylesheet();
    document.title = `${LAB.name}, ${LAB.strap}`;
    const el = document.createElement('main');
    el.className = 'plain';
    el.innerHTML = this._html();
    this.root.appendChild(el);
    this.el = el;
    this._art();
    this._nav();
    window.AI = { mode: 'page', site: this };     // the boot watchdog stands down
  }

  /** Only the people who chose this version ever fetch this stylesheet. */
  _stylesheet() {
    if (document.querySelector('link[data-plain]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = './src/styles/plain.css';
    link.dataset.plain = '1';
    document.head.appendChild(link);
  }

  _html() {
    const nav = SECTIONS.map((s) => `<a href="#${s.id}">${esc(s.nav)}</a>`).join('')
      + '<a href="#contact">Contact</a>';

    return `
      <header class="p-top">
        <a class="p-wordmark" href="#top">
          <img src="./assets/logo.svg" alt="" />
          <span>${esc(LAB.name)}</span>
        </a>
        <nav class="p-nav" aria-label="Sections">${nav}</nav>
        <a class="p-switch" href="?mode=building">Explore the building</a>
      </header>

      <section class="p-hero" id="top">
        <canvas class="p-hero-art" aria-hidden="true"></canvas>
        <div class="p-hero-text">
          <h1>${esc(LAB.name)}</h1>
          <p class="p-sub">${esc(LAB.strap)}</p>
          ${LAB.intro.map((b) => `<p class="p-lead">${esc(b)}</p>`).join('')}
          <div class="p-actions">
            <a class="p-btn" href="#contact">Get in touch</a>
            <a class="p-btn ghost" href="${ORG}" target="_blank" rel="noopener">Code on GitHub</a>
            <a class="p-btn ghost" href="?mode=building">Walk through the lab</a>
          </div>
          <p class="p-aff">${esc(LAB.affiliation)}</p>
        </div>
      </section>

      ${SECTIONS.map((s, i) => this._section(s, i)).join('')}
      ${this._contact()}

      <footer class="p-foot">
        <img src="./assets/logo.svg" alt="" />
        <p>${esc(LAB.name)}, ${esc(LAB.affiliation)}</p>
        <p class="p-foot-links">
          <a href="${EMAIL}">${esc(EMAIL_TEXT)}</a>
          <a href="${ORG}" target="_blank" rel="noopener">GitHub</a>
          <a href="?mode=building">Explore the building</a>
        </p>
      </footer>`;
  }

  _section(spec, index) {
    let body = '';
    let after = '';
    let title = spec.title, lead = spec.lead;
    if (spec.style === 'people') body = this._people(spec.open);
    else if (spec.style === 'publications') {
      title = PUBLICATIONS_COPY.title; lead = PUBLICATIONS_COPY.lead;
      return this._publications(spec, index, title, lead);
    }
    else if (spec.style === 'sponsors') {
      title = SPONSOR_PITCH.title; lead = SPONSOR_PITCH.lead;
      body = this._sponsors();
      after = `<p class="p-sponsor-cta"><a class="p-btn" href="${EMAIL}?subject=Sponsoring%20the%20Analogue%20Intelligence%20Lab">${esc(SPONSOR_PITCH.cta)}</a></p>`;
    } else body = spec.cards.map((c) => this._card(c, spec.style ?? 'outline')).join('');

    return `
      <section class="p-section" id="${spec.id}">
        <div class="p-section-head" style="--strip:url(${tileStrip(index * 7 + 3)})">
          <h2>${esc(title)}</h2>
          ${lead ? `<p class="p-section-lead">${esc(lead)}</p>` : ''}
        </div>
        <div class="p-grid" style="--cols:${spec.cols}">
          ${body}
        </div>
        ${after}
      </section>`;
  }

  _card(c, style) {
    const action = c.action
      ? `<a class="p-card-action" href="${href(c.action.href)}"${c.action.href === 'email' ? '' : ' target="_blank" rel="noopener"'}>${esc(c.action.label)}</a>`
      : '';
    // The label is only printed where it adds something. On the research tiles
    // it repeats the heading, and on the plain statements the heading is enough.
    const labelled = (style === 'block' || style === 'outline') && c.kicker && c.kicker !== c.title;
    const kicker = labelled ? `<p class="p-card-cat${dark(c.accent) ? ' on-dark' : ''}">${esc(c.kicker)}</p>` : '';
    const tone = style === 'block' && dark(c.accent) ? ' on-dark' : '';
    return `
      <article class="p-card p-card-${style}${tone}" style="--accent:${c.accent}">
        ${kicker}
        <h3>${esc(c.title)}</h3>
        ${c.sub ? `<p class="p-card-sub">${esc(c.sub)}</p>` : ''}
        <p class="p-card-body">${esc(c.body)}</p>
        ${action}
      </article>`;
  }

  /**
   * Name and role. What each person says in the building is a conversation you
   * steer with questions, and flattening that into a biography here would
   * represent neither well. The tile block is drawn from the person's name, so
   * everyone gets their own and it never changes.
   */
  _people(open) {
    const people = MEMBERS.map((m) => `
      <article class="p-person">
        <img src="${tileBlock(m.name, 2, 38)}" alt="" />
        <h3>${esc(m.name)}</h3>
        <p class="p-person-role">${esc(m.role)}</p>
      </article>`);
    // An open place, like the sponsors', when it is needed to finish the row
    // of four. With a full row it is left out.
    if (open && MEMBERS.length % 4) {
      people.push(`
      <a class="p-person p-person-open" href="#contact">
        <span class="p-person-plus" aria-hidden="true">+</span>
        <h3>${esc(open.title)}</h3>
        <p class="p-person-role">${esc(open.body)}</p>
      </a>`);
    }
    return people.join('');
  }

  /**
   * A list rather than a grid: titles are long, and a reader scans down the
   * statuses and venues. Each row carries its research area's colour.
   */
  _publications(spec, index, title, lead) {
    const AREA = { software: C.royal, ai: C.violet, robotics: C.cyan, creative: C.mint };
    const rows = PUBLICATIONS.map((p) => {
      const meta = [p.authors, p.venue, p.year].filter(Boolean).map(esc).join(' · ');
      const links = (p.links ?? []).map((l) =>
        `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
      return `
        <li class="p-pub" style="--accent:${AREA[p.area] ?? C.cream}">
          <p class="p-pub-status">${esc(p.status ?? '')}</p>
          <div class="p-pub-main">
            ${p.project && !p.title.startsWith(p.project) ? `<p class="p-pub-project">${esc(p.project)}</p>` : ''}
            <h3>${esc(p.title)}</h3>
            ${meta ? `<p class="p-pub-meta">${meta}</p>` : ''}
          </div>
          <p class="p-pub-links">${links}</p>
        </li>`;
    }).join('');
    return `
      <section class="p-section" id="${spec.id}">
        <div class="p-section-head" style="--strip:url(${tileStrip(index * 7 + 3)})">
          <h2>${esc(title)}</h2>
          ${lead ? `<p class="p-section-lead">${esc(lead)}</p>` : ''}
        </div>
        ${PUBLICATIONS.length
          ? `<ol class="p-pubs">${rows}</ol>`
          : `<p class="p-pubs-empty">${esc(PUBLICATIONS_COPY.empty)}</p>`}
      </section>`;
  }

  /** Named sponsors first, then open places up to SLOTS. */
  _sponsors() {
    const filled = SPONSORS.map((s) => {
      const tone = s.color === 'royal' ? ' on-dark' : '';
      const inner = `
        <span class="p-sponsor-kind">${esc(s.kind)}</span>
        ${s.logo ? `<img src="${esc(s.logo)}" alt="${esc(s.name)}" />` : `<span class="p-sponsor-name">${esc(s.name)}</span>`}`;
      const style = `style="--accent:${C[s.color] ?? C.mint}"`;
      return s.url
        ? `<a class="p-sponsor${tone}" ${style} href="${esc(s.url)}" target="_blank" rel="noopener">${inner}</a>`
        : `<div class="p-sponsor${tone}" ${style}>${inner}</div>`;
    });
    // open places: at least one, and enough to finish the row of three
    const open = Math.max(1, Math.min(SLOTS - SPONSORS.length, (3 - (SPONSORS.length % 3)) % 3 || 3));
    for (let i = 0; i < open; i++) {
      filled.push(`
        <a class="p-sponsor p-sponsor-open" href="${EMAIL}?subject=Sponsoring%20the%20Analogue%20Intelligence%20Lab">
          <span class="p-sponsor-name">${esc(SPONSOR_PITCH.open)}</span>
          ${i === 0 ? `<p>${esc(SPONSOR_PITCH.openBody)}</p>` : ''}
        </a>`);
    }
    return filled.join('');
  }

  _contact() {
    return `
      <section class="p-contact" id="contact">
        <canvas aria-hidden="true"></canvas>
        <div class="p-contact-inner">
          <h2>${esc(CONTACT.title)}</h2>
          ${CONTACT.body.map((b) => `<p>${esc(b)}</p>`).join('')}
          <a class="p-mail" href="${EMAIL}">${esc('Get in touch')}</a>
        </div>
      </section>`;
  }

  /** The two tile bursts: behind the name, and again behind the address. */
  _art() {
    const narrow = window.innerWidth < 760;
    const hero = this.el.querySelector('.p-hero');
    mosaic(hero.querySelector('canvas'), {
      seed: 7, focus: narrow ? [0.62, 0.1] : [0.74, 0.42],
      // keep the tiles off the words
      avoid: () => textRects(hero.querySelector('.p-hero-text'), hero),
    });
    const contact = this.el.querySelector('.p-contact');
    mosaic(contact.querySelector('canvas'), {
      seed: 23, reach: 0.5, focus: narrow ? [1.0, 1.0] : [0.82, 0.5],
      avoid: () => textRects(contact.querySelector('.p-contact-inner'), contact),
    });
  }

  /** Highlight whichever section is under the reader. */
  _nav() {
    const links = [...this.el.querySelectorAll('.p-nav a')];
    if (!('IntersectionObserver' in window)) return;
    const spy = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${e.target.id}`));
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    this.el.querySelectorAll('.p-section, .p-contact').forEach((s) => spy.observe(s));
  }
}
