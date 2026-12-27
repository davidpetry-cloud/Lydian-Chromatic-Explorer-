// The only place that touches localStorage. Values are JSON. Every access is
// wrapped, so a private window or blocked storage never breaks the app.
export function readPref(key, fallback) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** The saved volume, 0–100 (default 70), whatever is in storage. */
export function volumePref() {
  const v = readPref('lce.volume', 70);
  return Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : 70;
}

/** Whether "Hold the drone underneath" is ticked: off unless the player ticked it (David, 2026-12-04). */
export const holdDronePref = () => readPref('lce.holdDrone', false) === true;

/** Whether "Show notation" is on: off unless the player turned it on (David, 2026-12-09). */
export const showNotationPref = () => readPref('lce.showNotation', false) === true;

/** Whether Learn shows notation: on unless the player turned it off, since the staves are part of the lesson (David, 2026-12-14). */
export const learnNotationPref = () => readPref('lce.learnNotation', true) !== false;

/** How the Gravity view draws the order: 'circle' unless the player chose another drawing (David, 2026-12-22). */
export const gravityLayoutPref = () => {
  const v = readPref('lce.gravityLayout', 'circle');
  return ['spiral', 'well', 'hill'].includes(v) ? v : 'circle';
};

/**
 * The Display panel's choices (David, 2026-12-27). `contrast` is null until
 * the reader picks one, so the device's own setting can decide.
 * theme-init.js reads the same setting before the page paints.
 */
export function displayPref() {
  const v = readPref('lce.display', null) ?? {};
  const pick = (value, known, fallback) => (known.includes(value) ? value : fallback);
  return {
    contrast: pick(v.contrast, ['standard', 'high'], null),
    text: pick(v.text, ['standard', 'large', 'larger'], 'standard'),
    space: pick(v.space, ['standard', 'roomy'], 'standard'),
  };
}

/** The saved Chord loop voicing: one of the given voicing ids, else 'close' (the default). */
export function loopVoicingPref(ids) {
  const v = readPref('lce.loopVoicing', 'close');
  return ids.includes(v) ? v : 'close';
}

/** "Stop after" choices in bars; 0 means until Stop is pressed. */
export const STOP_AFTER_CHOICES = Object.freeze([2, 4, 6, 8, 0]);

/**
 * The saved "Stop after" limit in bars (default 2, David 2026-12-04: short is
 * gentler), whatever is in storage. "Until I press Stop" (0) holds for the
 * visit it was chosen in only: a later visit starts at 2 bars again, so
 * nothing loops endlessly by default (David, 2026-12-14).
 */
export function stopAfterPref() {
  const v = readPref('lce.stopAfterBars', 2);
  return STOP_AFTER_CHOICES.includes(v) && v !== 0 ? v : 2;
}

/** How a "Stop after" limit reads in a sentence: "8 bars". */
export const describeLimit = (bars) => `${bars} bars`;

/** The saved drone sound: 'pad' (the default since 2026-12-04, David: gentler), 'organ', 'bass' or 'piano'. */
export function droneSoundPref() {
  const v = readPref('lce.droneSound', 'pad');
  return ['organ', 'pad', 'bass', 'piano'].includes(v) ? v : 'pad';
}

const DRONE_DEFAULT = Object.freeze({ mode: 'bass', note: 'C' });

/** The saved drone choice, { mode, note }, falling back to the bass note. */
export function dronePref() {
  const v = readPref('lce.drone', null);
  const modes = ['bass', 'tonic', 'root', 'other'];
  if (!v || typeof v !== 'object' || !modes.includes(v.mode) || typeof v.note !== 'string') return { ...DRONE_DEFAULT };
  if (!/^[A-G](#|b)?$/.test(v.note)) return { ...DRONE_DEFAULT }; // one of the twelve picker notes
  return { mode: v.mode, note: v.note };
}

export function writePref(key, value) {
  try {
    globalThis.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
