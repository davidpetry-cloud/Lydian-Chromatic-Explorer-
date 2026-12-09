// One speller for every place a MIDI note is shown: a voicing's row text and
// its staff spell alike. A note is spelled as the chord spells it, else as its
// parent scale does, else from a fixed sharps-and-flats table. The octave
// follows the letter, so B♯ at MIDI 60 is B♯3 and C♭ at MIDI 71 is C♭5.
import { pc, noteName } from './notes.js';
import { chordNotes, lydianAnalysis } from './chords.js';

const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// The app's fallback spelling for a pitch class nothing else names.
const TABLE = [['C', 0], ['C', 1], ['D', 0], ['E', -1], ['E', 0], ['F', 0], ['F', 1], ['G', 0], ['A', -1], ['A', 0], ['B', -1], ['B', 0]];
const mod12 = (x) => ((x % 12) + 12) % 12;

/** @returns {{ letter: string, acc: number, octave: number, midi: number }} */
export function spellMidi(midi, spellings) {
  const known = spellings.find((n) => pc(n) === mod12(midi));
  const [letter, acc] = known ? [known.letter, known.acc] : TABLE[mod12(midi)];
  return { letter, acc, octave: Math.floor((midi - (LETTER_PC[letter] + acc)) / 12) - 1, midi };
}

/** A speller for one chord heard from one centre (the drone note). */
export function spellerFor(chord, centre) {
  const spellings = [...chordNotes(chord), ...lydianAnalysis(chord, { centre }).parentNotes];
  return (midi) => spellMidi(midi, spellings);
}

/** "B♯3" */
export const spelledName = (s) => `${noteName(s)}${s.octave}`;
