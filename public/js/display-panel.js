// The Display panel: contrast, text size and spacing, for readers who want
// more than the standard look. Choices change the page at once by setting
// data-contrast, data-text and data-space on <html> (css/tokens.css does the
// rest) and are kept on this device only. theme-init.js applies the saved
// ones before the page first paints. Contrast follows the device's own
// "more contrast" setting until the reader picks one.
import { displayPref, writePref } from './prefs.js';

const KINDS = ['contrast', 'text', 'space'];

export function mountDisplayPanel({ announce, root = document.documentElement }) {
  const toggle = document.getElementById('displayToggle');
  const panel = document.getElementById('display-panel');
  const heading = document.getElementById('h-display');
  const saved = document.getElementById('display-saved');
  const header = document.querySelector('.app-header');
  const device = matchMedia('(prefers-contrast: more)');
  let choice = displayPref();
  let place = null; // what the reader was looking at when the panel opened

  function apply() {
    const now = { ...choice, contrast: choice.contrast ?? (device.matches ? 'high' : 'standard') };
    for (const kind of KINDS) {
      if (now[kind] === 'standard') root.removeAttribute(`data-${kind}`); else root.setAttribute(`data-${kind}`, now[kind]);
      for (const radio of panel.querySelectorAll(`input[name="display-${kind}"]`)) radio.checked = radio.value === now[kind];
    }
  }

  function keep(next) {
    choice = next;
    apply();
    const kept = writePref('lce.display', choice);
    saved.textContent = kept ? 'Saved on this device only.' : 'Your browser is blocking storage, so these last until you leave the page.';
  }

  function open() {
    const under = header.getBoundingClientRect().bottom + 8;
    const el = scrollY > 0 ? document.elementFromPoint(innerWidth / 2, under) : null;
    place = el && { el, top: el.getBoundingClientRect().top };
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    scrollTo({ top: 0, behavior: 'instant' });
    heading.focus({ preventScroll: true });
  }

  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus({ preventScroll: true });
    // Back to the same words, unless another view has been opened since.
    if (place?.el.getClientRects().length) scrollBy({ top: place.el.getBoundingClientRect().top - place.top, behavior: 'instant' });
    place = null;
  }

  toggle.addEventListener('click', () => { if (panel.hidden) open(); else close(); });
  document.getElementById('display-close').addEventListener('click', close);
  // Esc closes the panel and goes on to stop any sound, as it does everywhere.
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.isComposing) close(); });
  panel.addEventListener('change', (e) => {
    const kind = KINDS.find((k) => e.target.name === `display-${k}`);
    if (kind) keep({ ...choice, [kind]: e.target.value });
  });
  document.getElementById('display-reset').addEventListener('click', () => {
    keep({ contrast: null, text: 'standard', space: 'standard' });
    announce('Display settings reset');
  });
  device.addEventListener('change', apply);
  apply();
}
