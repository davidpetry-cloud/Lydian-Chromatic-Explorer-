import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEARN, CHAPTERS } from '../public/js/data/learn.js';
import { SOURCES } from '../public/js/data/sources.js';
import { parseChord } from '../public/js/theory/chords.js';

const tension = ['scale-dial', 'gravity-distance', 'pedal-point', 'harmonic-rhythm', 'line-over-chords', 'suspension', 'passing-diminished'];
const ids = ['what-it-is', 'home-away', 'ingoing-outgoing', 'vertical', 'horizontal', 'why-use-it', 'two-views', ...tension, 'voice-leading-bass', 'fourths', 'so-what', 'sus-triad', 'rootless-ab', 'triads-over', 'upper-structure'];
const known = new Set(SOURCES.map((s) => s.id));

test('twenty-one sections, in chapter order (Hip voicings adds six)', () => {
  assert.deepEqual(LEARN.map((s) => s.id), ids);
});

test('every section names its tradition and cites two or more known sources', () => {
  for (const s of LEARN) {
    assert.ok(['russell', 'classical', 'both'].includes(s.tradition), s.id);
    assert.ok(s.sources.length >= 2, s.id);
    for (const id of s.sources) assert.ok(known.has(id), `${s.id}: ${id}`);
    assert.ok(s.paragraphs.length >= 1, s.id);
  }
});

test('every example chord is a chord the app supports', () => {
  for (const s of LEARN) {
    if (!s.example) continue;
    assert.ok(s.example.description.length > 20, s.id);
    for (const { symbol, beats } of s.example.chords) {
      const c = parseChord(symbol);
      assert.ok(!c.error, `${s.id}: ${symbol}: ${c.error}`);
      assert.ok(beats > 0, `${s.id}: ${symbol}`);
    }
  }
});

test('ingoing/outgoing has at least four practice ideas', () => {
  assert.ok(LEARN.find((s) => s.id === 'ingoing-outgoing').ideas.length >= 4);
});

test('voice leading covers harmonic rhythm, inversions and pedal points', () => {
  const text = LEARN.find((s) => s.id === 'voice-leading-bass').paragraphs.join(' ').toLowerCase();
  for (const word of ['harmonic rhythm', 'inversion', 'pedal']) assert.ok(text.includes(word), word);
});

test('home and away does not claim all twelve tones stack in fifths', () => {
  const text = LEARN.find((s) => s.id === 'home-away').paragraphs.join(' ');
  assert.doesNotMatch(text, /measured it in perfect fifths/);
  assert.match(text, /nearest seven/);
});

test('the tendency-tone examples end on a plain C triad', () => {
  const two = LEARN.find((s) => s.id === 'two-views').example.chords.map((c) => c.symbol);
  assert.deepEqual(two, ['G7', 'C']);
  assert.equal(LEARN.find((s) => s.id === 'voice-leading-bass').example.chords[2].symbol, 'C');
});

test('seven chapters, in order, with their titles', () => {
  assert.deepEqual(CHAPTERS.map((c) => c.id), ['concept', 'theory', 'purpose', 'exercises', 'tension', 'voice-leading', 'hip']);
  assert.deepEqual(CHAPTERS.map((c) => c.title), ['What it is', 'The theory', 'Why use it', 'Exercises', 'Tension and release', 'Voice leading', 'Hip voicings']);
});

test('every section belongs to a chapter, and the stops sit where the plan puts them', () => {
  const valid = new Set(CHAPTERS.map((c) => c.id));
  for (const s of LEARN) assert.ok(valid.has(s.chapter), `${s.id}: ${s.chapter}`);
  const where = Object.fromEntries(LEARN.map((s) => [s.id, s.chapter]));
  assert.deepEqual(where, {
    'what-it-is': 'concept', 'home-away': 'theory', 'ingoing-outgoing': 'theory', vertical: 'theory', horizontal: 'theory',
    'why-use-it': 'purpose', 'two-views': 'purpose', 'voice-leading-bass': 'voice-leading',
    ...Object.fromEntries(tension.map((id) => [id, 'tension'])),
    ...Object.fromEntries(['fourths', 'so-what', 'sus-triad', 'rootless-ab', 'triads-over', 'upper-structure'].map((id) => [id, 'hip'])),
  });
  // Sections run in chapter order, so the page reads top to bottom.
  const order = LEARN.map((s) => CHAPTERS.findIndex((c) => c.id === s.chapter));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test('what it is and why use it each cite two or more known sources', () => {
  for (const id of ['what-it-is', 'why-use-it']) {
    const s = LEARN.find((x) => x.id === id);
    assert.ok(s, id);
    assert.ok(s.sources.length >= 2 && s.sources.every((x) => known.has(x)), id);
  }
  assert.ok(known.has('hutchinson-chord-scale'));
  assert.ok(LEARN.find((x) => x.id === 'why-use-it').sources.includes('hutchinson-chord-scale'));
});

test('no Learn text still describes the old layout or the unbuilt lab', () => {
  const text = LEARN.flatMap((s) => s.paragraphs).join(' ');
  assert.doesNotMatch(text, /left to right/);
  assert.doesNotMatch(text, /side by side/);
  assert.doesNotMatch(text, /Form & Gravity lab/);
});

test('why use it does not credit Russell with explaining the one-scale habit', () => {
  const text = LEARN.find((s) => s.id === 'why-use-it').paragraphs.join(' ');
  assert.doesNotMatch(text, /Russell offers a reason/);
});

test('the sources doc names no environment detail', async () => {
  const { readFileSync } = await import('node:fs');
  assert.doesNotMatch(readFileSync(new URL('../docs/theory-sources.md', import.meta.url), 'utf8'), /blocked here/);
});

// ---------- Tension and release ----------
import { chordNotes } from '../public/js/theory/chords.js';
import { gravityRank } from '../public/js/theory/gravity.js';
import { pc } from '../public/js/theory/notes.js';

const sec = (id) => LEARN.find((s) => s.id === id);
const text = (id) => sec(id).paragraphs.join(' ');
const pcsOf = (symbol) => chordNotes(parseChord(symbol)).map(pc);

test('Tension and release: seven sections, each with a playable example and two or more ideas', () => {
  assert.deepEqual(LEARN.filter((s) => s.chapter === 'tension').map((s) => s.id), tension);
  for (const id of tension) {
    assert.ok(sec(id).example, id);
    assert.ok(sec(id).ideas.length >= 2, id);
  }
});

test('gravity distance: the ranks named over C are the computed ones', () => {
  const t = text('gravity-distance');
  const C = { letter: 'C', acc: 0 };
  for (const [note, p] of [['G♯', 8], ['G', 7]]) {
    const rank = gravityRank(C, p);
    const ord = rank + (rank === 1 ? 'st' : rank === 2 ? 'nd' : rank === 3 ? 'rd' : 'th');
    assert.match(t, new RegExp(`${note} \\(${ord}\\)`), `${note} should be ${ord}`);
  }
});

test('pedal point: the held C is outside G7 and inside the chords it returns to', () => {
  assert.ok(!pcsOf('G7').includes(0));
  assert.ok(pcsOf('F').includes(0) && pcsOf('C').includes(0));
  assert.match(text('pedal-point'), /C is not in G7/);
});

test('suspension: C is held from C into G7sus4, then falls a half step to G7’s B', () => {
  assert.ok(pcsOf('C').includes(0) && pcsOf('G7sus4').includes(0));
  assert.ok(pcsOf('G7').includes(11) && !pcsOf('G7').includes(0));
  assert.deepEqual(sec('suspension').example.chords.map((c) => c.symbol), ['C', 'G7sus4', 'G7', 'C']);
  assert.match(text('suspension'), /preparation, the suspension and the resolution/);
});

test('one line over moving chords: G7’s 7th falls a step to C major 7’s 3rd', () => {
  const [, , , seventh] = chordNotes(parseChord('G7'));
  const [, third] = chordNotes(parseChord('Cmaj7'));
  assert.equal(seventh.letter + third.letter, 'FE');
  assert.match(text('line-over-chords'), /the 7th of G7, F, falls a step to E, the 3rd of C major 7/);
});

test('harmonic rhythm: the example speeds up before the cadence and then holds', () => {
  const beats = sec('harmonic-rhythm').example.chords.map((c) => c.beats);
  const mid = beats.slice(2, -1);
  assert.ok(Math.max(...mid) < Math.min(beats[0], beats[1]), 'changes come faster before the end');
  assert.ok(beats.at(-1) > Math.max(...mid), 'the last chord settles');
});

// ---------- Final review fixes (part B) ----------
import { voiceProgression } from '../public/js/theory/voicing.js';
import { lydianAnalysis } from '../public/js/theory/chords.js';

test('gravity distance: the example keeps C as its centre and really moves G♯ down to G', () => {
  const chords = sec('gravity-distance').example.chords.map((c) => parseChord(c.symbol));
  for (const c of chords) assert.equal(lydianAnalysis(c).tonic.letter + lydianAnalysis(c).tonic.acc, 'C0', 'the staff ranks from C');
  const voiced = voiceProgression(chords);
  for (let i = 0; i + 1 < voiced.length; i++) {
    const [a, b] = [voiced[i].upper, voiced[i + 1].upper];
    if (a.includes(68)) assert.ok(b.includes(67) && !b.includes(68), 'G♯ falls a half step to G');
  }
  assert.ok(voiced[0].upper.includes(68), 'the first chord sounds G♯');
});

test('gravity distance speaks of distance, not pull (the fifth pulls hardest in the glossary)', () => {
  assert.doesNotMatch(text('gravity-distance'), /pull/i);
});

test('suspension cites a textbook second source, not Wikipedia, and names both readings', () => {
  assert.ok(!sec('suspension').sources.includes('wikipedia-nonchord-tone'));
  assert.ok(sec('suspension').sources.includes('omt-embellishing'));
  assert.match(text('suspension'), /non-chord tone/);
});

test('the bass example ends over a G pedal: D–7/G, G7, CΔ7/G (David, 2026-12-14)', () => {
  const ex = LEARN.find((s) => s.id === 'voice-leading-bass').example;
  const chords = ex.chords.map((c) => c.symbol);
  assert.deepEqual(chords.slice(5), ['Cmaj7/E', 'Dm7/G', 'G7', 'Cmaj7/G']);
  const bass = chords.slice(6).map((s) => parseChord(s).bass?.letter ?? parseChord(s).root.letter);
  assert.deepEqual(bass, ['G', 'G', 'G']);
  assert.match(ex.description, /G pedal/);
});

test('no exercise tells people to loop until Stop: endless repeats are never the default (David, 2026-12-14)', async () => {
  const { EXERCISES } = await import('../public/js/data/exercises.js');
  const text = JSON.stringify(EXERCISES);
  assert.ok(!/Until I press Stop/.test(text), 'an exercise asks for an endless loop');
});

test('passing diminished: C♯°7 between CΔ7 and D–7, both names, only three dim7 chords (David, 2026-12-16)', () => {
  const s = LEARN.find((x) => x.id === 'passing-diminished');
  assert.ok(s, 'section exists');
  assert.deepEqual(s.example.chords.slice(0, 3).map((c) => c.symbol), ['Cmaj7', 'C#dim7', 'Dm7']);
  const text = s.paragraphs.join(' ');
  assert.match(text, /passing chord/);
  assert.match(text, /vii°7\/ii/);
  assert.match(text, /only three/);
  for (const id of ['hutchinson-secondary-dim', 'omt-applied', 'hutchinson-dim7-pivot', 'wikipedia-dim7', 'watkins-chord-progression']) assert.ok(s.sources.includes(id), id);
  // The jazz name "passing chord" rests on two written sources: Wikipedia and a named teacher's handout (David, 2026-12-17).
  const jazz = ['wikipedia-dim7', 'watkins-chord-progression'].map((id) => SOURCES.find((x) => x.id === id));
  assert.ok(jazz.every(Boolean), 'both jazz sources exist');
  assert.equal(new URL(jazz[1].url).hostname, 'content.byui.edu');
  assert.match(jazz[1].citation, /Diminished passing chords/);
});

// Minor ii–V–i beside the major one (David, 2026-12-21).
test('horizontal: a minor ii–V–i in C minor beside the major one, with no single Lydian tonic', async () => {
  const { chordNotes, lydianAnalysis } = await import('../public/js/theory/chords.js');
  const { noteName, pc } = await import('../public/js/theory/notes.js');
  const s = LEARN.find((x) => x.id === 'horizontal');
  assert.equal(s.examples.length, 2);
  assert.deepEqual(s.examples[0].chords.map((c) => c.symbol), ['Dm7', 'G7', 'Cmaj7']);
  const minor = s.examples[1];
  assert.deepEqual(minor.chords.map((c) => c.symbol), ['Dm7b5', 'G7b9', 'Cm7']);
  const homes = minor.chords.map((c) => { const a = lydianAnalysis(parseChord(c.symbol)); return `${noteName(a.tonic)} ${a.parentScale}`; });
  assert.deepEqual(homes, ['A♭ lydian', 'F lydian-diminished', 'E♭ lydian']);
  const text = s.paragraphs.join(' ');
  for (const t of ['A♭', 'F', 'E♭', 'Lydian Diminished']) assert.ok(text.includes(t), t);
  const pcs = new Set(minor.chords.flatMap((c) => chordNotes(parseChord(c.symbol)).map(pc)));
  assert.equal(pcs.size, 8);
  assert.match(text, /eight notes/);
  assert.match(text, /C–Δ7/, 'says the last chord varies between sources');
  for (const id of ['wikipedia-ii-v-i', 'keller-rootless', 'russell-2001']) assert.ok(s.sources.includes(id), id);
});
