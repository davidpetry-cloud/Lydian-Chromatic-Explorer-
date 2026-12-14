import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES } from '../public/js/data/exercises.js';
import { SOURCES } from '../public/js/data/sources.js';
import { parseChord, chordNotes, lydianAnalysis } from '../public/js/theory/chords.js';

const known = new Set(SOURCES.map((s) => s.id));
const byId = (id) => EXERCISES.find((x) => x.id === id);
const name = (n) => n.letter + (n.acc > 0 ? '♯'.repeat(n.acc) : '♭'.repeat(-n.acc));

test('five exercises, in order', () => {
  assert.deepEqual(EXERCISES.map((x) => x.id), ['drone-ladder', 'scale-walk', 'one-sound-251', 'guide-tones', 'voicing-into']);
});

test('every exercise has a title, a goal, three to six steps, a listen line and two known sources', () => {
  for (const x of EXERCISES) {
    assert.ok(x.title && x.goal && x.listen, x.id);
    assert.ok(x.steps.length >= 3 && x.steps.length <= 6, `${x.id}: ${x.steps.length} steps`);
    assert.ok(x.sources.length >= 2, x.id);
    for (const id of x.sources) assert.ok(known.has(id), `${x.id}: ${id}`);
  }
});

test('every Try chord and example chord is one the app supports', () => {
  for (const x of EXERCISES) {
    assert.ok(Boolean(x.tryChord) !== Boolean(x.tryView), `${x.id}: one Try target`);
    if (x.tryChord) assert.ok(!parseChord(x.tryChord).error, `${x.id}: ${x.tryChord}`);
    for (const { symbol, beats } of x.example?.chords ?? []) {
      assert.ok(!parseChord(symbol).error, `${x.id}: ${symbol}`);
      assert.ok(beats > 0, `${x.id}: ${symbol}`);
    }
  }
});

test('the guide-tone notes named in the steps are each chord’s real 3rd and 7th', () => {
  const x = byId('guide-tones');
  const text = x.steps.join(' ');
  for (const symbol of ['Dm7', 'G7', 'Cmaj7']) {
    const [, third, , seventh] = chordNotes(parseChord(symbol)).map(name);
    assert.match(text, new RegExp(`${third} and ${seventh} over ${symbol[0]}\\b`), symbol);
  }
});

test('one-sound-251: Dm7 and G7 share one Lydian scale, and the landing note is Cmaj7’s 3rd', () => {
  const x = byId('one-sound-251');
  const text = x.steps.join(' ');
  assert.match(text, /F Lydian/);
  for (const symbol of ['Dm7', 'G7']) assert.equal(name(lydianAnalysis(parseChord(symbol)).tonic), 'F', symbol);
  assert.match(text, /land on E, its 3rd/);
  assert.equal(name(chordNotes(parseChord('Cmaj7'))[1]), 'E');
});

test('steps name controls the app really has', async () => {
  const { readFile } = await import('node:fs/promises');
  const { WAYS } = await import('../public/js/theory/voiceleading.js');
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const text = EXERCISES.flatMap((x) => x.steps).join(' ');
  for (const label of ['Chord loop', 'Drone on', 'Into a next chord', 'Next chord', 'Show notation']) {
    if (text.includes(label)) assert.ok(html.includes(label), `${label} is not in the page`);
  }
  for (const way of ['Smooth', 'Same shape']) {
    if (text.includes(way)) assert.ok(WAYS.some((w) => w.name === way), way);
  }
  assert.match(text, /Chord loop/);
  assert.match(text, /Into a next chord/);
});

// ---------- Final review fixes (part B) ----------
import { planeInto, smoothInto } from '../public/js/theory/voiceleading.js';
import { voiceAs } from '../public/js/theory/voicings.js';

test('voicing-into: the drill’s pair keeps one chord type, so Same shape planes and differs from Smooth', () => {
  const x = byId('voicing-into');
  const text = x.steps.join(' ');
  const [from, to] = [x.tryChord, text.match(/type ([A-G]\S*) as the Next chord/)[1]];
  const [a, b] = [parseChord(from), parseChord(to)];
  for (const id of ['close', 'drop2']) {
    const start = voiceAs(id, a);
    const plane = planeInto(id, start, a, b);
    assert.equal(plane.parallel, true, id);
    assert.notDeepEqual(smoothInto(start, b, id).midis ?? smoothInto(start, b, id), plane.midis, id);
  }
});

test('scale-walk: a step sets Stop after so the loop lasts the whole walk', async () => {
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const text = byId('scale-walk').steps.join(' ');
  assert.match(text, /Stop after/);
  // A long but finite limit: endless loops are never what an exercise asks for (David, 2026-12-14).
  assert.match(text, /8 bars/);
  assert.doesNotMatch(text, /Until I press Stop/);
  assert.ok(html.includes('<option value="8">8 bars</option>'));
});

test('an exercise without a chord opens a real view', async () => {
  for (const x of EXERCISES.filter((e) => e.tryView)) assert.ok(['practice', 'gravity'].includes(x.tryView), x.id);
});
