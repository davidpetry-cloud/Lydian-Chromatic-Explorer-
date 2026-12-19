import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNote, pc, noteName, lineOfFifths, noteOnLineOfFifths } from '../public/js/theory/notes.js';
import { gravitySpiral, gravityOrder } from '../public/js/theory/gravity.js';

const n = (s) => parseNote(s);

test('line of fifths: each note counts fifths from C, flats to the left', () => {
  const want = { C: 0, G: 1, F: -1, 'F#': 6, Bb: -2, 'C#': 7, Db: -5, B: 5, Eb: -3 };
  for (const [name, i] of Object.entries(want)) assert.equal(lineOfFifths(n(name)), i, name);
});

test('line of fifths: every place with at most two accidentals spells back to itself', () => {
  for (let i = -15; i <= 19; i++) {
    const note = noteOnLineOfFifths(i);
    assert.ok(note, `index ${i}`);
    assert.equal(lineOfFifths(note), i, `index ${i} is ${noteName(note)}`);
  }
  assert.equal(noteOnLineOfFifths(-16), null);
  assert.equal(noteOnLineOfFifths(20), null);
});

test('gravity spiral from C: ranks sit at their fifths, A♭ and C♯ are the gaps', () => {
  const { tones, ghosts } = gravitySpiral(n('C'));
  assert.deepEqual(tones.map((t) => t.fifths), [0, 1, 2, 3, 4, 5, 6, 8, -3, -2, -1, -5]);
  assert.deepEqual(tones.map((t) => t.rank), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(ghosts.map((g) => [noteName(g.note), g.fifths]), [['A♭', -4], ['C♯', 7]]);
});

test('gravity spiral: every tonic, spelled ones too, places each tone on its own fifth', () => {
  for (const name of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B', 'Fb']) {
    const tonic = n(name);
    const { tones, ghosts } = gravitySpiral(tonic);
    assert.equal(tones.length, 12, name);
    assert.deepEqual(tones.map((t) => noteName(t.note)), gravityOrder(tonic).map(noteName), name);
    for (const t of tones) {
      assert.equal(pc(noteOnLineOfFifths(lineOfFifths(tonic) + t.fifths)), pc(t.note), `${name} rank ${t.rank}`);
    }
    assert.equal(ghosts.length, 2, name);
    for (const g of ghosts) assert.equal(lineOfFifths(g.note) - lineOfFifths(tonic), g.fifths, name);
  }
});
