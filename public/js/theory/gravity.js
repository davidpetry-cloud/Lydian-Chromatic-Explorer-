// The Lydian Chromatic order of tonal gravity: the twelve tones ranked
// outward from the Lydian tonic. The first seven are stacked perfect fifths
// (the Lydian scale); the last five are the tones each later principal scale
// adds. Sources: docs/theory-sources.md.
import { transpose, pc, lineOfFifths, noteOnLineOfFifths } from './notes.js';
import { PRINCIPAL_SCALES, scaleNotes } from './scales.js';

export const GRAVITY_DEGREES = Object.freeze(['1', '5', '2', '6', '3', '7', '#4', '#5', 'b3', 'b7', '4', 'b2']);

export const gravityOrder = (tonic) => GRAVITY_DEGREES.map((d) => transpose(tonic, d));

/** 1 (the tonic itself) to 12 (furthest out). */
export function gravityRank(tonic, pitchClass) {
  return gravityOrder(tonic).findIndex((n) => pc(n) === pitchClass) + 1;
}

/**
 * The gravity order placed on the line of fifths, for the spiral: each tone
 * with how many fifths it sits above (or, negative, below) the tonic, plus
 * the "ghosts": the places in the same span that the order skips.
 */
export function gravitySpiral(tonic) {
  const home = lineOfFifths(tonic);
  const tones = gravityOrder(tonic).map((note, i) => ({ note, rank: i + 1, fifths: lineOfFifths(note) - home }));
  const used = new Set(tones.map((t) => t.fifths));
  const span = tones.map((t) => t.fifths);
  const ghosts = [];
  for (let k = Math.min(...span); k <= Math.max(...span); k++) {
    const note = used.has(k) ? null : noteOnLineOfFifths(home + k);
    if (note) ghosts.push({ note, fifths: k });
  }
  return { tones, ghosts };
}

/** All seven principal scales on the tonic, ingoing → outgoing, with how each meets the chord. */
export function rankScales(tonic, chordPcs) {
  return PRINCIPAL_SCALES.map((scale) => {
    const notes = scaleNotes(tonic, scale.id);
    const inScale = new Set(notes.map(pc));
    const missing = [...chordPcs].filter((p) => !inScale.has(p)).sort((a, b) => a - b);
    return { scale, notes, holdsChord: missing.length === 0, missing };
  });
}
