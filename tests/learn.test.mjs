import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEARN, CHAPTERS } from '../public/js/data/learn.js';
import { SOURCES } from '../public/js/data/sources.js';
import { parseChord } from '../public/js/theory/chords.js';

const ids = ['what-it-is', 'home-away', 'ingoing-outgoing', 'vertical', 'horizontal', 'why-use-it', 'two-views', 'voice-leading-bass'];
const known = new Set(SOURCES.map((s) => s.id));

test('eight sections, in chapter order', () => {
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

test('six chapters, in order, with their titles', () => {
  assert.deepEqual(CHAPTERS.map((c) => c.id), ['concept', 'theory', 'purpose', 'exercises', 'tension', 'voice-leading']);
  assert.deepEqual(CHAPTERS.map((c) => c.title), ['What it is', 'The theory', 'Why use it', 'Exercises', 'Tension and release', 'Voice leading']);
});

test('every section belongs to a chapter, and the stops sit where the plan puts them', () => {
  const valid = new Set(CHAPTERS.map((c) => c.id));
  for (const s of LEARN) assert.ok(valid.has(s.chapter), `${s.id}: ${s.chapter}`);
  const where = Object.fromEntries(LEARN.map((s) => [s.id, s.chapter]));
  assert.deepEqual(where, {
    'what-it-is': 'concept', 'home-away': 'theory', 'ingoing-outgoing': 'theory', vertical: 'theory', horizontal: 'theory',
    'why-use-it': 'purpose', 'two-views': 'purpose', 'voice-leading-bass': 'voice-leading',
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
