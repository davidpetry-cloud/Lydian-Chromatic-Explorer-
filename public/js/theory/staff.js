// Grand-staff layout: where each spelled note sits, as numbers only (no DOM),
// so the drawing code (views/staff-view.js) has nothing to decide.
// A step counts letters from middle C: C4 = 0, D4 = 1, B3 = −1. Notes split
// by pitch: middle C (MIDI 60) and above go on the treble staff, below it on
// the bass staff; each sits on its own letter's line or space.

import { ascendingMidis } from './notes.js';
import { spellMidi } from './spelling.js';

const LETTERS = 'CDEFGAB';

/** Letters above middle C (C4 = 0); the octave is the note's own. */
export const staffStep = (s) => (s.octave - 4) * 7 + LETTERS.indexOf(s.letter);

/** The five lines of each staff, as steps: E4 G4 B4 D5 F5 and G2 B2 D3 F3 A3. */
export const STAFF_LINES = Object.freeze({ treble: Object.freeze([2, 4, 6, 8, 10]), bass: Object.freeze([-10, -8, -6, -4, -2]) });

const RANGE = { treble: [2, 10], bass: [-10, -2] };

// Short lines for a note above or below its staff: every even step between
// the staff and the note. Middle C (0) is a ledger line on both staves.
function ledgers(staff, step) {
  const [bottom, top] = RANGE[staff];
  const out = [];
  for (let l = bottom - 2; l >= step; l -= 2) out.push(l);
  for (let l = top + 2; l <= step; l += 2) out.push(l);
  return out;
}

const place = (note, staff = note.midi >= 60 ? 'treble' : 'bass') => {
  const step = staffStep(note);
  return { note, staff, step, side: 0, accColumn: null, ledgers: ledgers(staff, step) };
};

// Accidentals from the top down: each takes the nearest column whose signs
// are all a sixth (5 steps) or more above it, so no two signs collide.
function accidentalColumns(placed) {
  const columns = [];
  for (const p of [...placed].sort((a, b) => b.step - a.step)) {
    if (!p.note.acc) continue;
    let c = columns.findIndex((col) => col.every((q) => q.step - p.step >= 5));
    if (c < 0) { c = columns.length; columns.push([]); }
    columns[c].push(p);
    p.accColumn = c;
  }
}

/** One stacked chord: each staff's notes, low to high. */
export function layoutChord(notes) {
  const placed = [...notes].sort((a, b) => a.midi - b.midi || staffStep(a) - staffStep(b)).map((n) => place(n));
  const out = { treble: placed.filter((p) => p.staff === 'treble'), bass: placed.filter((p) => p.staff === 'bass') };
  for (const staff of [out.treble, out.bass]) {
    // A second: the upper note moves to the other side of the stem line.
    staff.forEach((p, i) => { if (i && p.step - staff[i - 1].step === 1 && staff[i - 1].side === 0) p.side = 1; });
    accidentalColumns(staff);
  }
  return out;
}

// Notes in order, one column each. An accidental lasts along its line or
// space, so a plain note after one there (E♭ then E) takes a natural sign.
const inOrder = (placed) => placed.map((p, column) => {
  const before = placed.slice(0, column).findLast((q) => q.staff === p.staff && q.step === p.step);
  const natural = !p.note.acc && Boolean(before?.note.acc);
  return { ...p, column, natural, accColumn: p.note.acc || natural ? 0 : null };
});

/** A melodic line: the notes in order, one column each. */
export const layoutLine = (notes) => inOrder(notes.map((n) => place(n)));

/**
 * A scale for two hands, closing on its first note: the right hand on the
 * treble staff, the left on the bass staff an octave or more lower. Each takes
 * the octave with the fewest ledger lines, the higher one on a tie.
 */
export function scaleHands(notes) {
  const hand = (staff, octaves) => octaves
    .map((o) => ascendingMidis(notes, o).map((midi) => place(spellMidi(midi, notes), staff)))
    .map((line) => ({ line, ledgers: line.reduce((n, p) => n + p.ledgers.length, 0) }))
    .reduce((best, x) => (x.ledgers < best.ledgers ? x : best)).line;
  return { right: inOrder(hand('treble', [4, 3])), left: inOrder(hand('bass', [3, 2])) };
}
