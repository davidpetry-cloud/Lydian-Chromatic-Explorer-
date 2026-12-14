// Whether "Show notation" is on, held in memory so the switches work even
// when the browser blocks storage; saving it is only a side effect.
// Practice (and its Voicings and next-chord views) and Learn keep separate
// settings: Practice starts off, Learn starts on (David, 2026-12-14).
import { writePref, showNotationPref, learnNotationPref } from '../prefs.js';

function notationSetting(key, initial) {
  let on = initial;
  const listeners = new Set();
  return {
    isOn: () => on,
    set(value) {
      on = value;
      writePref(key, value);
      for (const fn of listeners) fn(on);
    },
    onChange(fn) { listeners.add(fn); },
  };
}

const practice = notationSetting('lce.showNotation', showNotationPref());
export const notationOn = practice.isOn;
export const setNotation = practice.set;
export const onNotationChange = practice.onChange;

const learn = notationSetting('lce.learnNotation', learnNotationPref());
export const learnNotationOn = learn.isOn;
export const setLearnNotation = learn.set;
export const onLearnNotationChange = learn.onChange;
