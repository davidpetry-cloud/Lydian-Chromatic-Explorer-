// Boots the app: theme toggle, view switching by URL hash, shared audio,
// the saved chord, and the three views.
import { mountThemeToggle } from './theme-toggle.js';
import { mountDisplayPanel } from './display-panel.js';
import { viewFromHash, isViewHash, VIEWS } from './router.js';
import { readPref, volumePref, stopAfterPref, writePref, describeLimit, STOP_AFTER_CHOICES, droneSoundPref } from './prefs.js';
import { parseChord } from './theory/chords.js';
import { createEngine } from './audio/engine.js';
import { createTransport } from './audio/transport.js';
import { mountPractice } from './views/practice.js';
import { mountHalves } from './views/halves.js';
import { mountGravity } from './views/gravity.js';
import { mountReference } from './views/reference.js';
import { mountMidiPanel } from './views/midi-panel.js';
import { mountLearn } from './views/learn.js';

const DEFAULT_CHORD = 'Cmaj7';

// While the piano recordings load (once, on the first press), every
// "now playing" line says so; each line gets its own text back afterwards.
const waiting = new Map();
let fellBack = false;
function soundChanged(sound) {
  const loadingText = { loading: 'Loading the piano…', 'bass-loading': 'Loading the upright bass…' }[sound];
  if (loadingText) {
    for (const el of document.querySelectorAll('.now-playing')) {
      if (!waiting.has(el)) waiting.set(el, el.textContent);
      el.textContent = loadingText;
    }
    announce(loadingText.slice(0, -1));
    return;
  }
  // Loaded, or not: each line gets its own text back. (A bass that fell back
  // to the organ is announced with the drone's own label, by the view.)
  for (const [el, text] of waiting) if (/^Loading the /.test(el.textContent)) el.textContent = text;
  waiting.clear();
  if (sound === 'electric') announce("The piano recordings didn't load, so you're hearing the built-in electric piano instead.");
  if (sound === 'piano' && fellBack) announce('The piano has loaded after all.');
  if (sound === 'electric') fellBack = true;
}

export const app = {
  engine: createEngine({ volume: volumePref() / 100, onSound: soundChanged }),
  live: document.getElementById('live'),
  events: new EventTarget(),
};
app.transport = createTransport(app.engine, { limit: stopAfterPref() });
app.droneSound = droneSoundPref(); // shared by Practice and Gravity

// "Stop after" appears in Practice and Gravity; both show one shared setting.
const stopAfter = [...document.querySelectorAll('.stop-after')];
for (const select of stopAfter) {
  select.value = String(stopAfterPref());
  select.addEventListener('change', () => {
    const bars = Number(select.value);
    if (!STOP_AFTER_CHOICES.includes(bars)) return;
    app.transport.setLimit(bars);
    writePref('lce.stopAfterBars', bars);
    for (const other of stopAfter) other.value = select.value;
  });
}

/** Says something to screen readers through the polite live region. */
export function announce(text) {
  app.live.textContent = '';
  // A fresh text node on the next frame makes repeat messages re-announce.
  requestAnimationFrame(() => { app.live.textContent = text; });
}

function initialChord() {
  const saved = readPref('lce.chord', DEFAULT_CHORD);
  const parsed = typeof saved === 'string' ? parseChord(saved) : { error: 'bad' };
  return parsed.error
    ? { text: DEFAULT_CHORD, chord: parseChord(DEFAULT_CHORD) }
    : { text: saved.trim(), chord: parsed };
}

function showView(name, { focus }) {
  for (const v of VIEWS) {
    document.getElementById(`view-${v}`).hidden = v !== name;
    const tab = document.getElementById(`tab-${v}`);
    if (v === name) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
  }
  if (focus) document.getElementById(`h-${name}`).focus();
}

mountThemeToggle(document.getElementById('themeToggle'));
mountDisplayPanel({ announce });
mountReference();
mountLearn({ app, announce });
app.gravity = mountGravity({ app, announce });
app.practice = mountPractice({ app, announce, initialText: initialChord() });
mountHalves(document.getElementById('halves'));
mountMidiPanel({ setChord: app.practice.setChord, announce, onActivity: () => app.transport.poke() });

// While anything plays, a Stop bar is pinned to the screen, and Esc stops it (David, 2026-12-04).
const stopBar = document.getElementById('stop-bar');
// Its words stay fixed ("Sound is playing"), so they never go stale; each
// view's own "Playing: …" line says what plays.
app.transport.onPlay(() => {
  stopBar.hidden = false;
  document.documentElement.classList.add('has-stop-bar');
});
app.transport.onStop(() => {
  // Focus on the bar's own Stop would be lost when it hides: keep it in the page.
  if (stopBar.contains(document.activeElement)) document.getElementById('main').focus({ preventScroll: true });
  stopBar.hidden = true;
  document.documentElement.classList.remove('has-stop-bar');
});
document.getElementById('stop-bar-stop').addEventListener('click', () => app.transport.stop('user'));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented) return;
  // In a search box with text, Esc clears the search first; the next Esc stops.
  if (e.target.matches?.('input[type="search"]') && e.target.value) return;
  // Always stop: this also cancels a press still waiting for the piano, and a fade in progress.
  app.transport.stop('user');
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') app.transport.stop('hidden');
});
app.transport.onStop((reason) => {
  if (reason === 'limit') { announce(`Faded out after ${describeLimit(app.transport.limit())}`); return; }
  const why = { idle: ' after 20 quiet minutes', hidden: ' because the tab was hidden', done: '' }[reason] ?? '';
  announce(`Stopped${why}`);
});

showView(viewFromHash(location.hash), { focus: false });
window.addEventListener('hashchange', () => {
  if (isViewHash(location.hash)) showView(viewFromHash(location.hash), { focus: true });
});
// Easy navigation (David, 2026-12-14): Back to top at the end of each view
// returns to the top and puts focus on the view's heading.
for (const btn of document.querySelectorAll('.view-end .to-top')) {
  btn.addEventListener('click', () => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    btn.closest('.view').querySelector('h1').focus({ preventScroll: true });
  });
}

// The skip link moves focus to the content without touching the URL or the view.
document.getElementById('skip').addEventListener('click', (e) => {
  e.preventDefault();
  document.getElementById('main').focus();
});
