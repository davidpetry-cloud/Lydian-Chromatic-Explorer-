// The numbers and drawings behind the Gravity view's Sine waves card.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNote, noteName } from '../public/js/theory/notes.js';
import { pureRatio, wavePair } from '../public/js/theory/waves.js';
import { wavePath, swellPath, oneWaveLayout } from '../public/js/views/wave-geometry.js';

const C = parseNote('C');
const near = (a, b, within = 0.01) => assert.ok(Math.abs(a - b) <= within, `${a} is not within ${within} of ${b}`);
const points = (d) => [...d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));

test('pure ratios come from stacked fifths, folded into one octave, in gravity order', () => {
  const ratios = Array.from({ length: 12 }, (_, i) => wavePair(C, i + 1, 'pure').ratio.join(':'));
  assert.deepEqual(ratios, ['1:1', '3:2', '9:8', '27:16', '81:64', '243:128', '729:512', '6561:4096', '32:27', '16:9', '4:3', '256:243']);
  for (let k = -12; k <= 12; k++) { const [n, d] = pureRatio(k); assert.ok(n / d >= 1 && n / d < 2, `${k}: ${n}:${d}`); }
});

test('piano tuning gives the piano’s own frequencies, with the tone in the octave above the tonic', () => {
  const g = wavePair(C, 2, 'piano');
  assert.equal(noteName(g.note), 'G');
  near(g.f0, 261.63); near(g.f1, 392.0); near(g.diff, 130.37);
  assert.equal(g.ratio, null);
  assert.equal(g.meets, null); // an equal-tempered fifth never lines up exactly again
  for (const root of ['C', 'F#', 'Bb', 'B']) {
    for (let r = 1; r <= 12; r++) {
      const p = wavePair(parseNote(root), r, 'piano');
      assert.ok(p.f1 >= p.f0 && p.f1 < 2 * p.f0, `${root} rank ${r}`);
    }
  }
});

test('in pure tuning the peaks meet after a whole number of waves of each', () => {
  const g = wavePair(C, 2, 'pure');
  near(g.meets, 2 / g.f0, 1e-9);
  near(g.f1 * g.meets, 3, 1e-9);
});

test('a tone against itself is the same wave: no difference, in either tuning', () => {
  for (const tuning of ['piano', 'pure']) {
    const p = wavePair(C, 1, tuning);
    assert.equal(p.f0, p.f1); assert.equal(p.diff, 0);
  }
});

test('a tonic spelled outside the picker (F♭) works for every rank', () => {
  for (let r = 1; r <= 12; r++) {
    for (const tuning of ['piano', 'pure']) assert.ok(wavePair(parseNote('Fb'), r, tuning).f1 > 0);
  }
});

test('a wave starts at its peak, spans the drawing and stays inside its lane', () => {
  const box = { w: 1000, mid: 60, amp: 40 };
  const one = points(wavePath([250], 0.02, box)); // five whole waves
  assert.deepEqual(one[0], { x: 0, y: 20 });
  assert.equal(one.at(-1).x, 1000);
  near(one.at(-1).y, 20, 0.2);
  const tops = one.filter((p, i) => i && i < one.length - 1 && p.y < one[i - 1].y && p.y <= one[i + 1].y).length;
  assert.equal(tops, 4); // between the first and last peaks
  for (const p of points(wavePath([261.63, 392], 0.1, box))) assert.ok(p.y >= 20 && p.y <= 100, String(p.y));
});

test('the swell drawing dips to nothing once per beat', () => {
  const box = { w: 200, mid: 30, amp: 26 };
  const d = swellPath(2, 1, box);
  assert.match(d, /Z$/);
  const top = points(d).filter((p) => p.y <= 30);
  near(Math.min(...top.map((p) => p.y)), 4, 0.1);
  const quiet = top.filter((p) => Math.abs(p.y - 30) < 0.5).map((p) => p.x);
  assert.ok(quiet.some((x) => Math.abs(x - 50) < 3) && quiet.some((x) => Math.abs(x - 150) < 3), quiet.join(','));
});

test('every citation in the card has its full reference on the Reference page (APA 7)', async () => {
  const { readFileSync } = await import('node:fs');
  const { SOURCES } = await import('../public/js/data/sources.js');
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8').replace(/&amp;/g, '&');
  const card = html.slice(html.indexOf('id="waves"'), html.indexOf('</section>', html.indexOf('id="waves"')));
  const keys = [...card.matchAll(/\(([^()]*(?:\d{4}|n\.d\.)[^()]*)\)/g)].flatMap((m) => m[1].split('; ')).map((k) => k.replace(/, read here as an abstract only$/, '').replace(/, Sections? [\d., ]+$/, ''));
  assert.deepEqual([...new Set(keys)], ['Moebs et al., 2016', 'Wolfe, n.d.', 'Plomp & Levelt, 1965', '“Critical Band,” n.d.']);
  const cites = new Set(SOURCES.map((s) => s.cite));
  for (const k of keys) assert.ok(cites.has(k), k);
});

// The one labeled wave: it starts on the still line past a margin kept for the labels.
test('one labeled wave: two and a half cycles from the margin, peaks and troughs where the labels point', () => {
  const w = oneWaveLayout(600, 100);
  const p = points(w.path);
  assert.deepEqual(p[0], { x: 100, y: w.mid });
  assert.deepEqual(p.at(-1), { x: 600, y: w.mid });
  const at = (x) => p.reduce((best, q) => (Math.abs(q.x - x) < Math.abs(best.x - x) ? q : best));
  for (const c of [0.25, 1.25, 2.25]) near(at(w.x(c)).y, w.mid - w.amp, 0.1);
  for (const c of [0.75, 1.75]) near(at(w.x(c)).y, w.mid + w.amp, 0.1);
  assert.equal(w.x(2.5), 600);
  assert.ok(w.axis < 100, 'the amplitude arrow stands in the margin');
});
