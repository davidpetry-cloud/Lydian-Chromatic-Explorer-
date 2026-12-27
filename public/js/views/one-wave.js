// The labeled wave at the top of the Sine waves card: the Lydian tonic drawn
// over time, with its peak, trough, still line, amplitude and one period
// named. The drawing is hidden from screen readers because the list under it
// says the same thing in words. Pictures only: nothing here makes a sound.
import { noteName } from '../theory/notes.js';
import { oneWaveLayout } from './wave-geometry.js';

const SVG = 'http://www.w3.org/2000/svg';

export function mountOneWave() {
  const svg = document.getElementById('one-wave-svg');
  let ms = '';

  const add = (tag, attrs, text) => {
    const el = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (text) el.textContent = text;
    svg.append(el);
    return el;
  };
  const label = (text, anchor = 'start') => add('text', { x: 0, y: 0, 'text-anchor': anchor }, text);
  const put = (el, x, y) => { el.setAttribute('x', x); el.setAttribute('y', y); };
  const widthOf = (el) => el.getComputedTextLength();

  // Labels are written first and measured, so the margin and their places fit
  // the reader's own font size and text spacing.
  function draw() {
    const W = svg.clientWidth;
    if (!W || !ms) return; // hidden: the observer draws it once it shows
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${W} ${svg.clientHeight}`);
    const amplitude = label('Amplitude', 'end');
    const still = label('Still air', 'end');
    const { mid, amp, x, axis, path } = oneWaveLayout(W, Math.ceil(Math.max(widthOf(amplitude), widthOf(still))) + 26, svg.clientHeight - 100);
    const row = parseFloat(getComputedStyle(still).fontSize) * 1.22; // one line of a label: 17 at the standard size
    const top = mid - amp;
    const bottom = mid + amp;
    const bracket = top - 18;

    let lines = ['One period', `${ms} thousandths of a second`];
    const period = lines.map((t) => label(t));
    if (widthOf(period[1]) > W) {
      period[1].textContent = `${ms} thousandths`;
      period.push(label('of a second'));
      lines = lines.concat('of a second');
    }
    const left = Math.max(0, Math.min(x(0.25), W - Math.max(...period.map(widthOf))));
    period.forEach((el, i) => put(el, left, bracket + 4 - (period.length - i) * row));

    add('line', { class: 'one-still', x1: axis - 6, x2: W, y1: mid, y2: mid });
    add('line', { class: 'one-still', x1: axis - 6, x2: x(0.25), y1: top, y2: top });
    add('path', { class: 'one-curve', d: path });
    const [a, b] = [x(0.25), x(1.25)];
    add('path', { class: 'one-mark', d: `M${a} ${top - 6}V${bracket - 6}M${b} ${top - 6}V${bracket - 6}M${a} ${bracket}H${b}M${a + 7} ${bracket - 5}L${a} ${bracket}l7 5M${b - 7} ${bracket - 5}L${b} ${bracket}l-7 5` });
    add('path', { class: 'one-mark', d: `M${axis} ${mid}V${top}M${axis - 5} ${top + 8}L${axis} ${top}l5 8M${axis - 5} ${mid - 8}L${axis} ${mid}l5 -8` });
    put(amplitude, axis - 9, mid - amp / 2 + 5);
    put(still, axis - 9, mid + 5);
    const centered = (text, at, y) => {
      const el = label(text, 'middle');
      const half = widthOf(el) / 2;
      put(el, Math.min(Math.max(at, half), W - half), y);
    };
    add('circle', { class: 'one-dot', cx: x(2.25), cy: top, r: 5 });
    centered('Peak', x(2.25), top - 14);
    add('circle', { class: 'one-dot', cx: x(0.75), cy: bottom, r: 5 });
    centered('Trough', x(0.75), bottom + 24);
  }

  // The card changes size when it first shows, when the window does, and when
  // the reader changes text size or spacing: each time, draw again to fit.
  new ResizeObserver(draw).observe(document.getElementById('waves'));

  return {
    /** Draws the tonic `note`, which sounds at `hz` waves a second. */
    show(note, hz) {
      ms = (1000 / hz).toFixed(1);
      const values = { note: noteName(note), ms, hz: hz.toFixed(1) };
      for (const el of document.querySelectorAll('[data-one-wave]')) el.textContent = values[el.dataset.oneWave];
      draw();
    },
  };
}
