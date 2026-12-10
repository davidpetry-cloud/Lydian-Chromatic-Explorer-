import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNote, pc, noteName, transpose, ascendingMidis, midiToFreq } from '../public/js/theory/notes.js';

const n = (s) => parseNote(s);
const names = (notes) => notes.map(noteName).join(' ');

test('parseNote reads letters and accidentals', () => {
  assert.deepEqual(n('Bb'), { letter: 'B', acc: -1 });
  assert.deepEqual(n(' f# '), { letter: 'F', acc: 1 });
  assert.equal(n('Cx').acc, 2);
  assert.equal(n('C##').acc, 2);
  assert.equal(n('D𝄫').acc, -2);
  assert.equal(n('E♭').acc, -1);
  assert.equal(n('H'), null);
  assert.equal(n(''), null);
  assert.equal(n('C#b'), null);
});

test('pc wraps around the octave', () => {
  assert.equal(pc(n('Cb')), 11);
  assert.equal(pc(n('E#')), 5);
  assert.equal(pc(n('B#')), 0);
});

test('noteName uses Unicode accidentals', () => {
  assert.equal(noteName({ letter: 'C', acc: 2 }), 'C𝄪');
  assert.equal(noteName({ letter: 'G', acc: -1 }), 'G♭');
  assert.equal(noteName({ letter: 'A', acc: 0 }), 'A');
});

test('transpose spells by scale degree', () => {
  assert.equal(noteName(transpose(n('C'), '#4')), 'F♯');
  assert.equal(noteName(transpose(n('D'), 'b3')), 'F');
  assert.equal(noteName(transpose(n('F#'), '#5')), 'C𝄪');
  assert.equal(noteName(transpose(n('C'), 'bb7')), 'B𝄫');
  assert.equal(noteName(transpose(n('Gb'), '1')), 'G♭');
  assert.equal(noteName(transpose(n('C'), '#2')), 'D♯');
});

test('transpose refuses triple accidentals', () => {
  assert.throws(() => transpose(n('Cx'), '#4'), RangeError);
});

test('ascendingMidis climbs from octave 4 and closes on the octave', () => {
  assert.deepEqual(ascendingMidis(['C', 'D', 'E', 'F#', 'G', 'A', 'B'].map(n)), [60, 62, 64, 66, 67, 69, 71, 72]);
  assert.deepEqual(ascendingMidis(['A', 'C', 'E'].map(n)), [69, 72, 76, 81]);
});

test('midiToFreq uses A4 = 440 Hz', () => {
  assert.equal(midiToFreq(69), 440);
  assert.equal(midiToFreq(60).toFixed(2), '261.63');
});

test('spokenName reads accidentals as words for screen readers', async () => {
  const { spokenName } = await import('../public/js/theory/notes.js');
  assert.equal(spokenName(parseNote('F#')), 'F sharp');
  assert.equal(spokenName(parseNote('Bb')), 'B flat');
  assert.equal(spokenName(parseNote('Cx')), 'C double sharp');
  assert.equal(spokenName(parseNote('D')), 'D');
});

test('asciiName writes notes the way people type them', async () => {
  const { asciiName } = await import('../public/js/theory/notes.js');
  assert.equal(asciiName(parseNote('C#')), 'C#');
  assert.equal(asciiName(parseNote('B♭')), 'Bb');
  assert.equal(asciiName(parseNote('F𝄪')), 'F##');
  assert.equal(asciiName(parseNote('E𝄫')), 'Ebb');
});

// The shared speller (spelling.js): row text and the staff spell alike.
test('spellMidi takes the first spelling with the same pitch class', async () => {
  const { spellMidi, spelledName } = await import('../public/js/theory/spelling.js');
  assert.equal(spelledName(spellMidi(61, [n('Db')])), 'D♭4');
  assert.equal(spelledName(spellMidi(61, [n('C#'), n('Db')])), 'C♯4');
});

test('with no spelling, it falls back to the app’s sharps-and-flats table', async () => {
  const { spellMidi, spelledName } = await import('../public/js/theory/spelling.js');
  assert.deepEqual([60, 61, 63, 66, 68, 70].map((m) => spelledName(spellMidi(m, []))), ['C4', 'C♯4', 'E♭4', 'F♯4', 'A♭4', 'B♭4']);
});

test('the octave follows the letter', async () => {
  const { spellMidi, spelledName } = await import('../public/js/theory/spelling.js');
  assert.equal(spelledName(spellMidi(60, [n('B#')])), 'B♯3');
  assert.equal(spelledName(spellMidi(71, [n('Cb')])), 'C♭5');
  assert.equal(spelledName(spellMidi(67, [n('Fx')])), 'F𝄪4');
  assert.equal(spelledName(spellMidi(57, [n('Bbb')])), 'B𝄫3');
  assert.deepEqual(spellMidi(38, []), { letter: 'D', acc: 0, octave: 2, midi: 38 });
});

test('spellerFor spells as the chord, then its parent scale', async () => {
  const { spellerFor, spelledName } = await import('../public/js/theory/spelling.js');
  const { parseChord } = await import('../public/js/theory/chords.js');
  const spell = spellerFor(parseChord('Dm7'), n('D'));
  assert.deepEqual([50, 57, 60, 65, 71].map((m) => spelledName(spell(m))), ['D3', 'A3', 'C4', 'F4', 'B4']);
  const sharp = spellerFor(parseChord('Emaj7'), n('E'));
  assert.equal(spelledName(sharp(70)), 'A♯4', 'E Lydian’s A♯, not the table’s B♭, for a tone outside the chord');
});
