import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOWTO } from '../public/js/data/howto.js';
import { SOURCES } from '../public/js/data/sources.js';
import { parseChord } from '../public/js/theory/chords.js';

const known = new Set(SOURCES.map((s) => s.id));

test('eight situation cards, in order', () => {
  assert.deepEqual(HOWTO.map((c) => c.id), ['vamp', 'two-five-one', 'major-seven', 'dominant', 'minor-seven', 'comping', 'writing', 'ear']);
});

test('every card has a title, a when line, two to four steps marked idea or not, and two known sources', () => {
  for (const c of HOWTO) {
    assert.ok(c.title && c.when, c.id);
    assert.ok(c.how.length >= 2 && c.how.length <= 4, `${c.id}: ${c.how.length} steps`);
    assert.equal(c.ideas.length, c.how.length, c.id);
    assert.ok(c.ideas.every((x) => typeof x === 'boolean'), c.id);
    assert.ok(c.sources.length >= 2, c.id);
    for (const id of c.sources) assert.ok(known.has(id), `${c.id}: ${id}`);
  }
});

test('every example chord and Try chord is one the app supports', () => {
  for (const c of HOWTO) {
    assert.ok(!parseChord(c.tryChord).error, `${c.id}: ${c.tryChord}`);
    if (!c.example) continue;
    for (const { symbol, beats } of c.example.chords) {
      assert.ok(!parseChord(symbol).error, `${c.id}: ${symbol}`);
      assert.ok(beats > 0, `${c.id}: ${symbol}`);
    }
  }
});

test('where Russell and common teaching differ, the card names both', () => {
  for (const id of ['two-five-one', 'major-seven', 'dominant', 'minor-seven']) {
    const c = HOWTO.find((x) => x.id === id);
    assert.ok(c.differ, id);
    assert.match(c.differ, /Russell/, id);
    assert.match(c.differ, /textbook|method book|chord–scale|jazz teach/i, id);
  }
});

test('the dominant card does not pair 7♭9 with a scale (only one source does)', () => {
  const c = HOWTO.find((x) => x.id === 'dominant');
  assert.doesNotMatch([c.when, ...c.how, c.differ].join(' '), /♭9.*(diminished|octatonic)|(diminished|octatonic).*♭9/i);
});

// ---------- Final review fixes ----------
import { voiceProgression } from '../public/js/theory/voicing.js';
import { lydianAnalysis } from '../public/js/theory/chords.js';
import { readFileSync } from 'node:fs';

test('the dominant card gives Russell’s 7♯5 scale, which the app ships, next to the textbook whole-tone', () => {
  const c = HOWTO.find((x) => x.id === 'dominant');
  const a = lydianAnalysis(parseChord('C7#5'));
  assert.equal(a.tonic.letter, 'E');
  assert.doesNotMatch(c.differ, /doesn’t give Russell’s scale/);
  assert.match(c.differ, /E Lydian Augmented/);
  assert.match(c.differ, /whole-tone/);
});

test('an example that says a note sits “on top” really voices it highest', () => {
  for (const c of HOWTO) {
    if (!c.example || !/on top/.test(c.example.description)) continue;
    const chords = c.example.chords.map((x) => parseChord(x.symbol));
    const last = voiceProgression(chords).at(-1).upper;
    assert.equal(Math.max(...last) % 12, 6, `${c.id}: F♯ is not the top voice (${last})`);
  }
});

test('the ◐ step does not claim a row changes exactly one tone', () => {
  assert.doesNotMatch(HOWTO.find((x) => x.id === 'dominant').how.join(' '), /◐ change one\./);
});

test('drone steps say how to put the drone on the Lydian tonic (it plays the bass note by default)', () => {
  for (const id of ['vamp', 'ear']) assert.match(HOWTO.find((x) => x.id === id).how[0], /Drone on.*Lydian tonic/, id);
});
