// Staff layout (theory/staff.js): pure positions for the grand staff, no DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNote } from '../public/js/theory/notes.js';
import { spellMidi } from '../public/js/theory/spelling.js';
import { staffStep, STAFF_LINES, layoutChord, layoutLine } from '../public/js/theory/staff.js';

// A spelled note from "B#3"-style text and its MIDI number.
const s = (text, midi) => spellMidi(midi, [parseNote(text.slice(0, -1))]);
const at = (layout, staff) => layout[staff].map((p) => [p.note.letter + p.note.octave, p.step]);

test('staff steps count letters from middle C', () => {
  assert.equal(staffStep(s('C4', 60)), 0);
  assert.equal(staffStep(s('D4', 62)), 1);
  assert.equal(staffStep(s('B3', 59)), -1);
  assert.equal(staffStep(s('A5', 81)), 12);
  assert.equal(staffStep(s('C2', 36)), -14);
  assert.deepEqual(STAFF_LINES, { treble: [2, 4, 6, 8, 10], bass: [-10, -8, -6, -4, -2] });
});

test('notes split by pitch at middle C, placed by their letter', () => {
  const l = layoutChord([s('D2', 38), s('A3', 57), s('B#3', 60), s('F4', 65)]);
  assert.deepEqual(at(l, 'bass'), [['D2', -13], ['A3', -2]]);
  assert.deepEqual(at(l, 'treble'), [['B3', -1], ['F4', 3]]);
  const bSharp = l.treble[0];
  assert.equal(bSharp.note.acc, 1);
  assert.deepEqual(bSharp.ledgers, [0], 'B♯3 hangs below the middle-C ledger line');
  const cFlat = layoutChord([s('Cb4', 59)]).bass[0];
  assert.equal(cFlat.step, 0);
  assert.deepEqual(cFlat.ledgers, [0], 'C♭4 sits on the middle-C ledger above the bass staff');
});

test('ledger lines are drawn as needed', () => {
  const ledgers = (text, midi) => { const l = layoutChord([s(text, midi)]); return [...l.treble, ...l.bass][0].ledgers; };
  assert.deepEqual(ledgers('C4', 60), [0]);
  assert.deepEqual(ledgers('A5', 81), [12]);
  assert.deepEqual(ledgers('C6', 84), [12, 14]);
  assert.deepEqual(ledgers('C2', 36), [-12, -14]);
  assert.deepEqual(ledgers('E2', 40), [-12]);
  assert.deepEqual(ledgers('D3', 50), []);
  assert.deepEqual(ledgers('G4', 67), []);
});

test('seconds put their noteheads on alternate sides', () => {
  const l = layoutChord([s('C4', 60), s('D4', 62), s('E4', 64), s('G4', 67)]);
  assert.deepEqual(l.treble.map((p) => p.side), [0, 1, 0, 0]);
});

test('accidentals take columns so they never collide', () => {
  const close = layoutChord([s('Eb4', 63), s('Bb4', 70)]).treble;
  assert.deepEqual(close.map((p) => p.accColumn), [1, 0], 'a fifth apart: the top note’s sign is nearest');
  const wide = layoutChord([s('Db4', 61), s('Bb4', 70)]).treble;
  assert.deepEqual(wide.map((p) => p.accColumn), [0, 0], 'a sixth or more apart: they share a column');
  const plain = layoutChord([s('C4', 60), s('F#4', 66)]).treble;
  assert.deepEqual(plain.map((p) => p.accColumn), [null, 0]);
});

test('a line keeps its order, one column per note', () => {
  const notes = [['D4', 62], ['E4', 64], ['F4', 65], ['G4', 67], ['A4', 69], ['B4', 71], ['C5', 72]].map(([t, m]) => s(t, m));
  const line = layoutLine(notes);
  assert.deepEqual(line.map((p) => p.column), [0, 1, 2, 3, 4, 5, 6]);
  assert.ok(line.every((p) => p.staff === 'treble'));
  assert.deepEqual(line.map((p) => p.step), [1, 2, 3, 4, 5, 6, 7]);
  assert.ok(line.every((p) => p.side === 0 && (p.accColumn === null || p.accColumn === 0)));
});

test('a voicing that already sounds the bass note draws it once', async () => {
  const { staffChord } = await import('../public/js/views/staff-view.js');
  const { parseChord } = await import('../public/js/theory/chords.js');
  const { spellerFor } = await import('../public/js/theory/spelling.js');
  const chord = parseChord('Abm7');
  const bass = 36 + 8; // A♭2, the same note the voicing starts on
  const s = staffChord(chord, 8, [bass, 51, 54, 60], spellerFor(chord, 8));
  assert.deepEqual(s.notes.map((n) => n.midi), [44, 51, 54, 60]);
  assert.equal(s.ranks.length, 4);
});

// Scale on the staff (David, 2026-12-22).
test('scaleHands: one octave per hand, the left lower, few ledger lines, in every key and scale', async () => {
  const { scaleHands } = await import('../public/js/theory/staff.js');
  const { PRINCIPAL_SCALES, scaleNotes } = await import('../public/js/theory/scales.js');
  const { parseNote, noteName } = await import('../public/js/theory/notes.js');
  for (const t of ['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B', 'Cb']) {
    for (const s of PRINCIPAL_SCALES) {
      const notes = scaleNotes(parseNote(t), s.id);
      const { right, left } = scaleHands(notes);
      const names = [...notes, notes[0]].map(noteName);
      for (const [hand, staff] of [[right, 'treble'], [left, 'bass']]) {
        assert.deepEqual(hand.map((p) => noteName(p.note)), names, `${t} ${s.id}`);
        assert.ok(hand.every((p) => p.staff === staff && p.ledgers.length <= 2), `${t} ${s.id} ${staff}`);
        assert.equal(hand.at(-1).note.midi - hand[0].note.midi, 12);
        assert.ok(hand.every((p, i) => !i || p.note.midi > hand[i - 1].note.midi), 'climbs');
      }
      assert.ok(right[0].note.midi - left[0].note.midi >= 12, `${t} ${s.id}: the left hand is lower`);
    }
  }
});

test('a natural sign cancels an accidental on the same line or space, and only then', async () => {
  const { scaleHands, layoutLine } = await import('../public/js/theory/staff.js');
  const { scaleNotes } = await import('../public/js/theory/scales.js');
  const { parseNote, noteName } = await import('../public/js/theory/notes.js');
  const naturals = (t, id) => scaleHands(scaleNotes(parseNote(t), id)).right.filter((p) => p.natural).map((p) => noteName(p.note));
  assert.deepEqual(naturals('C', 'auxiliary-diminished-blues'), ['E'], 'E♭ then E');
  assert.deepEqual(naturals('F', 'auxiliary-diminished'), ['B'], 'B♭ then B');
  assert.deepEqual(naturals('F', 'auxiliary-diminished-blues'), ['A'], 'A♭ then A');
  assert.deepEqual(naturals('C', 'auxiliary-diminished'), [], 'F then F♯ needs no natural');
  assert.deepEqual(naturals('C', 'lydian'), []);
  const line = layoutLine([{ letter: 'E', acc: -1, octave: 4, midi: 63 }, { letter: 'E', acc: 0, octave: 4, midi: 64 }]);
  assert.deepEqual(line.map((p) => [Boolean(p.natural), p.accColumn]), [[false, 0], [true, 0]], 'the scale cards’ staves too');
});

// Degrees beside the gravity ranks (David, 2026-12-22).
test('degreeFrom: every scale and mode reads against the major scale on its own first note', async () => {
  const { degreeFrom, transpose, pc } = await import('../public/js/theory/notes.js');
  const { PRINCIPAL_SCALES, scaleNotes } = await import('../public/js/theory/scales.js');
  const { modeFrom } = await import('../public/js/theory/modes.js');
  const degrees = (notes) => notes.map((n) => degreeFrom(notes[0], n)).join(' ');
  for (const t of ['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B', 'Cb']) {
    for (const s of PRINCIPAL_SCALES) {
      const notes = scaleNotes(parseNote(t), s.id);
      assert.equal(degrees(notes), s.degrees.join(' '), `${t} ${s.id}: the degrees it was built from`);
      for (const n of notes) assert.match(degrees(modeFrom(notes, n).notes), /^1( (##?|bb?)?[1-7])+$/, `${t} ${s.id} from ${n.letter}`);
    }
    assert.equal(degrees(modeFrom(scaleNotes(parseNote(t), 'lydian'), scaleNotes(parseNote(t), 'lydian')[5]).notes), '1 2 b3 4 5 6 b7', 'Dorian');
  }
});
