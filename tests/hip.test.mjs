// Hip voicings (Learn chapter): each hand-written voicing is read from the
// notes played. See docs/superpowers/specs/2026-12-20-hip-voicings-design.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseChord } from '../public/js/theory/chords.js';
import { noteName } from '../public/js/theory/notes.js';
import { notesReading } from '../public/js/theory/voicing-reading.js';

test('fourths on D–7 read from F, not the most ingoing G', () => {
  const r = notesReading(parseChord('Dm7'), [52, 57, 62, 67]);
  assert.equal(noteName(r.tonic), 'F');
  assert.deepEqual(r.ranks, [4, 6, 5, 4, 3]);
  assert.equal(r.top, 6);
});

test('adding B (the So What shape) reaches rank 7', () => {
  assert.equal(notesReading(parseChord('Dm7'), [52, 57, 62, 67, 71]).top, 7);
});

test('D over C7 read as C7♯11: tonic C, Lydian Flat Seventh, the ♭7 is rank 10', () => {
  const r = notesReading(parseChord('C7#11'), [52, 58, 62, 66, 69]);
  assert.equal(noteName(r.tonic), 'C');
  assert.equal(r.parentScale, 'lydian-flat-seventh');
  assert.deepEqual(r.ranks, [1, 5, 10, 3, 7, 4]);
});

test('the same notes over plain C7 fit no parent, so the reader refuses', () => {
  assert.equal(notesReading(parseChord('C7'), [52, 58, 62, 66, 69]), null);
});

test('an F triad over G (G7sus4) reads from F: ranks 3 · 1 5 2', () => {
  assert.deepEqual(notesReading(parseChord('G7sus4'), [53, 57, 60]).ranks, [3, 1, 5, 2]);
});

import { SOURCES } from '../public/js/data/sources.js';
import { HIP_SOURCE_IDS } from '../public/js/data/hip.js';

// APA 7 (David, 2026-12-20): an in-text key "Author, Year" (or "“Title,” Year"
// for a page with no author; n.d. and n.d.-a when there is no date), and a
// reference with the year in brackets.
test('every hip-voicings source is APA 7 with an in-text key', () => {
  assert.ok(HIP_SOURCE_IDS.length > 0);
  for (const id of HIP_SOURCE_IDS) {
    const src = SOURCES.find((x) => x.id === id);
    assert.ok(src, id);
    assert.match(src.cite ?? '', /^.+,”? (\d{4}[a-z]?|n\.d\.(-[a-z])?)$/, id);
    assert.match(src.citation, /\((\d{4}[a-z]?|n\.d\.(-[a-z])?)\)\./, id);
  }
});

test('source ids are unique', () => {
  const ids = SOURCES.map((x) => x.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});
