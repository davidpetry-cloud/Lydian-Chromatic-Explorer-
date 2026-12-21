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

import { HIP } from '../public/js/data/hip.js';
import { LEARN, CHAPTERS } from '../public/js/data/learn.js';

const chordsOf = (card) => card.examples.flatMap((ex) => ex.chords);
const textOf = (card) => [...card.paragraphs, card.credit, card.tieIn, ...card.ideas].join(' ');
// An APA 7 in-text citation: (Author, Year) or (“Title,” Year), with an optional page.
const CITATION = /\(([^()]*?,”? (?:\d{4}[a-z]?|n\.d\.(?:-[a-z])?))(?:, (?:p|pp)\. [^)]+)?\)/g;

test('hip voicings: a chapter after Voice leading, its cards in order of reach', () => {
  assert.deepEqual(CHAPTERS.at(-1), { id: 'hip', title: 'Hip voicings' });
  assert.deepEqual(HIP.map((c) => c.id), ['fourths', 'so-what', 'sus-triad', 'rootless-ab', 'triads-over', 'upper-structure']);
  assert.deepEqual(LEARN.filter((s) => s.chapter === 'hip').map((s) => s.id), HIP.map((c) => c.id));
  for (let i = 1; i < HIP.length; i++) assert.ok(HIP[i].reach >= HIP[i - 1].reach, HIP[i].id);
});

test('every example chord parses and every note lies in the parent scale it is read from', () => {
  for (const card of HIP) {
    assert.ok(card.examples.length >= 2 && card.examples.length <= 4, card.id);
    for (const ex of card.examples) {
      assert.equal(ex.readFromNotes, true, card.id);
      assert.ok(ex.description.length > 20, `${card.id}: ${ex.label}`);
      for (const { symbol, midis } of ex.chords) {
        const chord = parseChord(symbol);
        assert.ok(!chord.error, `${card.id}: ${symbol}`);
        assert.ok(notesReading(chord, midis), `${card.id}: ${symbol} ${midis}`);
      }
    }
  }
});

test('each card’s reach is the largest computed rank, and its tie-in names it', () => {
  for (const card of HIP) {
    const top = Math.max(...chordsOf(card).map(({ symbol, midis }) => notesReading(parseChord(symbol), midis).top));
    assert.equal(card.reach, top, card.id);
    assert.ok(card.tieIn.includes(`rank ${top}`), card.id);
    assert.match(card.tieIn, /\(Russell, 2001\)/, card.id);
  }
});

test('every in-text citation matches a source the card lists', () => {
  for (const card of HIP) {
    const cites = new Set(card.sources.map((id) => SOURCES.find((x) => x.id === id)?.cite).filter(Boolean));
    const found = [...textOf(card).matchAll(CITATION)].map((m) => m[1]);
    assert.ok(found.length >= 2, card.id);
    for (const key of found) assert.ok(cites.has(key), `${card.id}: ${key}`);
  }
});

test('every pianist named has two independent sources the card lists', () => {
  for (const card of HIP) {
    for (const p of card.pianists) {
      assert.ok(new Set(p.sources).size >= 2, `${card.id}: ${p.name}`);
      for (const id of p.sources) assert.ok(card.sources.includes(id), `${card.id}: ${id}`);
      assert.ok(card.credit.includes(p.name), `${card.id}: ${p.name}`);
    }
  }
});

test('no card says a voicing resolves or should move, and each says its examples are original', () => {
  for (const card of HIP) {
    assert.doesNotMatch(textOf(card), /\b(resolves?|should)\b/i, card.id);
    assert.match(card.credit, /original/i, card.id);
    assert.ok(card.ideas.length >= 2, card.id);
  }
});
