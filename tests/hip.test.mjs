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
    const found = [...textOf(card).matchAll(CITATION)].flatMap((m) => m[1].split('; ')); // APA 7: several works in one parenthesis, by semicolons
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

import { chordNotes } from '../public/js/theory/chords.js';
import { pc } from '../public/js/theory/notes.js';

// Final review fixes (2026-12-21).
test('every source with an in-text key is APA 7, not only the hip ones', () => {
  for (const src of SOURCES.filter((x) => x.cite)) {
    assert.match(src.cite, /^.+,”? (\d{4}[a-z]?|n\.d\.(-[a-z])?)$/, src.id);
    assert.match(src.citation, /\((\d{4}[a-z]?|n\.d\.(-[a-z])?)\)\./, src.id);
  }
});

test('Hutchinson’s undated works are lettered a, b, c… in title order (APA 7 §9.47)', () => {
  const nd = SOURCES.filter((x) => /^Hutchinson, n\.d\.-[a-z]$/.test(x.cite ?? ''));
  const title = (x) => x.citation.split('). ')[1].toLowerCase();
  const byTitle = [...nd].sort((a, b) => title(a).localeCompare(title(b)));
  assert.deepEqual(byTitle.map((x) => x.cite.at(-1)), byTitle.map((_, i) => 'abcdefghij'[i]));
});

const card = (id) => HIP.find((c) => c.id === id);
const hasTritone = (midis) => midis.some((a) => midis.some((b) => Math.abs(a - b) % 12 === 6));

test('the fourths card counts its tritone stacks right', () => {
  const climb = card('fourths').examples[1];
  const n = climb.chords.filter((c) => hasTritone(c.midis)).length;
  assert.equal(n, 2);
  assert.match(climb.description, /Two of the stacks/);
});

test('So What over G: named for its notes, and read from the same tonic as over D', () => {
  const [onD, overG] = card('so-what').examples;
  assert.equal(onD.chords[1].display, 'D–7');
  assert.equal(overG.chords[0].display, 'G9sus4');
  const t = (c) => noteName(notesReading(parseChord(c.symbol), c.midis).tonic);
  assert.equal(t(onD.chords[0]), 'F');
  assert.equal(t(overG.chords[0]), 'F');
  assert.doesNotMatch(card('so-what').tieIn, /bass moves the Lydian tonic/);
});

test('the held triad sounds over guide tones, so each chord is played, not only named', () => {
  const held = card('triads-over').examples.find((e) => /One group/.test(e.label));
  for (const c of held.chords) {
    const notes = chordNotes(parseChord(c.symbol)).map(pc);
    const played = c.midis.map((m) => m % 12);
    assert.ok(played.includes(notes[1]) && played.includes(notes[3]), `${c.symbol} has its 3rd and 7th`);
  }
});

test('citations in example descriptions are listed among the card’s sources too', () => {
  const keyOf = new Map(SOURCES.map((x) => [x.cite, x.id]));
  for (const c of HIP) {
    for (const e of c.examples) {
      for (const m of e.description.matchAll(CITATION)) {
        assert.ok(c.sources.includes(keyOf.get(m[1])), `${c.id}: ${m[1]}`);
      }
    }
  }
});

// "Maiden Voyage" changes on the Hancock card (David, 2026-12-21).
test('the Hancock card plays the changes of “Maiden Voyage”, with original voicings and the source disagreement named', () => {
  const ex = card('sus-triad').examples.find((e) => /Maiden Voyage/.test(e.label));
  assert.ok(ex, 'a Maiden Voyage example');
  assert.deepEqual(ex.chords.map((c) => c.display), ['A–7/D', 'C–7/F', 'B♭–7/E♭', 'C♯–13', 'A–7/D']);
  assert.deepEqual(ex.chords.map((c) => noteName(parseChord(c.symbol).bass)), ['D', 'F', 'E♭', 'C♯', 'D']);
  const tonics = ex.chords.map((c) => noteName(notesReading(parseChord(c.symbol), c.midis).tonic));
  assert.deepEqual(tonics, ['C', 'E♭', 'D♭', 'E', 'C']);
  assert.match(ex.description, /Real Book/);
  assert.match(ex.description, /Owens/);
  assert.match(ex.description, /original/);
  assert.ok(card('sus-triad').examples.length <= 4);
});

// Review item (2026-12-21): the fallback, when the chord's own parent scale
// doesn't hold the notes played, reads them from a plain Lydian tonic.
test('notesReading falls back to the chord’s own tonic in plain Lydian when that holds the notes', () => {
  const r = notesReading(parseChord('C7#11'), [52, 55, 59, 62]); // C E G B D: B is outside C Lydian ♭7
  assert.equal(noteName(r.tonic), 'C');
  assert.equal(r.parentScale, 'lydian');
});

test('notesReading falls back to another Lydian tonic when the chord’s own one does not hold the notes', () => {
  const r = notesReading(parseChord('C7#11'), [52, 53, 57, 58]); // C E F A B♭
  assert.equal(noteName(r.tonic), 'B♭');
  assert.equal(r.parentScale, 'lydian');
  assert.deepEqual(r.ranks, [3, 7, 2, 6, 1]); // C E F A B♭ counted from B♭
});
