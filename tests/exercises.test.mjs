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
