// Whether "Show notation" is on, held in memory so the switch works even
// when the browser blocks storage; saving it is only a side effect.
import { writePref, showNotationPref } from '../prefs.js';

// Practice and Learn each have a switch; both listen here so they agree.
let on = showNotationPref();
const listeners = new Set();
export const notationOn = () => on;
export function setNotation(value) {
  on = value;
  writePref('lce.showNotation', value);
  for (const fn of listeners) fn(on);
}
export function onNotationChange(fn) { listeners.add(fn); }
