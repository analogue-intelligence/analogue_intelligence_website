// -----------------------------------------------------------------------------
// boot.js — the front door.
//
// Two ways in, and nothing heavy loads until one of them is chosen:
//
//   · the building — the explorable 3D version (src/main.js)
//   · the page     — the same lab, written down (src/plain/PlainSite.js)
//
// Both are dynamic imports. Someone who wants the facts in ten seconds never
// downloads three.js, never compiles a shader, and never waits for a building
// to be raised; someone who wants the walkthrough gets exactly what they got
// before, one click later.
//
// The choice can be skipped with ?mode=page or ?mode=building (handy for
// links, and for anyone who wants to bookmark their preference), and it is
// remembered for a returning visitor — the door still opens on the chooser,
// but their last choice is the one already focused.
// -----------------------------------------------------------------------------

const KEY = 'ai.mode';
const root = document.getElementById('ui-root');

/** Start one of the two sites. Everything below just decides which. */
async function enter(mode) {
  window.AI_MODE = mode;                  // tells the boot watchdog we started
  try { localStorage.setItem(KEY, mode); } catch { /* private browsing */ }
  document.body.classList.add(`mode-${mode}`);
  if (mode === 'page') {
    const { PlainSite } = await import('./plain/PlainSite.js');
    new PlainSite().mount();
  } else {
    await import('./main.js');
  }
}

function chooser(previous) {
  document.body.classList.add('choosing');
  const el = document.createElement('div');
  el.className = 'chooser';
  el.innerHTML = `
    <canvas class="chooser-art" aria-hidden="true"></canvas>
    <div class="chooser-card">
      <div class="chooser-head">
        <div class="chooser-mark" aria-hidden="true"><img src="./assets/logo.svg" alt="" /></div>
        <h1>Analogue Intelligence Lab</h1>
        <p class="chooser-sub">Software, AI and creativity</p>
      </div>
      <div>
        <div class="chooser-options">
          <button class="chooser-opt" data-mode="building" type="button">
            <span class="chooser-kicker">Walk in</span>
            <span class="chooser-title">The building</span>
            <span class="chooser-body">Walk through the lab in 3D: the projects, the research lab, the classroom and the library. It takes a moment to load.</span>
            <span class="chooser-go">Enter the building</span>
          </button>
          <button class="chooser-opt" data-mode="page" type="button">
            <span class="chooser-kicker">Just read</span>
            <span class="chooser-title">The page</span>
            <span class="chooser-body">The same information on one page: projects, research, publications, teaching, people, sponsors and contact details.</span>
            <span class="chooser-go">Read the page</span>
          </button>
        </div>
        <p class="chooser-note">You can switch between the two at any time.</p>
      </div>
    </div>`;

  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));

  // The tile burst behind the name. Loaded on its own so that a problem with
  // it can never stop the two doors from working.
  let art = null;
  import('./ui/mosaic.js').then(({ mosaic, textRects }) => {
    const opts = el.querySelector('.chooser-options');
    art = mosaic(el.querySelector('.chooser-art'), {
      seed: 7, focus: window.innerWidth < 720 ? [0.7, 0.08] : [0.74, 0.36],
      avoid: () => textRects(el.querySelector('.chooser-head'), el),
      // and nothing at all behind the two doors
      floor: () => opts.getBoundingClientRect().top - 14,
    });
  }).catch(() => { /* the doors work without it */ });


  const pick = (mode) => {
    document.body.classList.remove('choosing');
    el.classList.remove('on');
    el.classList.add('leaving');
    setTimeout(() => { art?.destroy(); el.remove(); }, 420);
    enter(mode);
  };

  for (const b of el.querySelectorAll('.chooser-opt')) {
    b.addEventListener('click', () => pick(b.dataset.mode));
  }
  // a returning visitor's last choice is the one under the cursor already
  const first = el.querySelector(`.chooser-opt[data-mode="${previous || 'building'}"]`)
    || el.querySelector('.chooser-opt');
  if (previous) {
    const tag = document.createElement('span');
    tag.className = 'chooser-last';
    tag.textContent = 'Where you went last time';
    first.insertBefore(tag, first.firstChild);
  }
  first.focus({ preventScroll: true });
}

const asked = new URLSearchParams(location.search).get('mode');
let remembered = null;
try { remembered = localStorage.getItem(KEY); } catch { /* ignore */ }

// The lab todo board and timeline: unlisted, never remembered as a preference.
if (asked === 'todos') {
  window.AI_MODE = 'todos';
  document.body.classList.add('mode-page');   // borrow the reading layout
  import('./todos/TodoBoard.js').then(({ TodoBoard }) => new TodoBoard().mount());
} else if (asked === 'timeline') {
  window.AI_MODE = 'timeline';
  document.body.classList.add('mode-page');
  import('./todos/Timeline.js').then(({ Timeline }) => new Timeline().mount());
} else if (asked === 'page' || asked === 'building') enter(asked);
else chooser(remembered);
