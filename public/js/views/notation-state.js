// Whether "Show notation" is on, held in memory so the switch works even
// when the browser blocks storage; saving it is only a side effect.
import { writePref, showNotationPref } from '../prefs.js';

let on = showNotationPref();
export const notationOn = () => on;
export function setNotation(value) {
  on = value;
  writePref('lce.showNotation', value);
}
