// One tone against the Lydian tonic, as numbers: frequencies, the pure ratio
// from stacked fifths, how far apart the two are, and when their peaks meet.
// Pure functions: no DOM, no audio. Sources: docs/theory-sources.md.
import { pc, midiToFreq, lineOfFifths } from './notes.js';
import { gravityOrder } from './gravity.js';

const TONIC_OCTAVE = 60; // the tonic sits in the octave from middle C up

export const freqToMidi = (hz) => 69 + 12 * Math.log2(hz / 440);

/** The ratio of a tone `fifths` pure 3:2 fifths from the tonic, folded into the octave above it. */
export function pureRatio(fifths) {
  let n = fifths >= 0 ? 3 ** fifths : 1;
  let d = fifths >= 0 ? 1 : 3 ** -fifths;
  while (n / d >= 2) d *= 2;
  while (n / d < 1) n *= 2;
  return [n, d];
}

/**
 * The tone at `rank` in the gravity order and the tonic below it, in 'piano'
 * tuning (equal temperament) or 'pure' (stacked fifths).
 * diff: how many waves a second apart they are, which is how often their sum swells.
 * meets: seconds between moments when both waves peak together, or null when
 * they never do exactly (an equal-tempered interval).
 */
export function wavePair(tonic, rank, tuning) {
  const note = gravityOrder(tonic)[rank - 1];
  const midi0 = TONIC_OCTAVE + pc(tonic);
  const f0 = midiToFreq(midi0);
  const pure = tuning === 'pure';
  const ratio = pure ? pureRatio(lineOfFifths(note) - lineOfFifths(tonic)) : null;
  const above = (pc(note) - pc(tonic) + 12) % 12;
  const f1 = pure ? (f0 * ratio[0]) / ratio[1] : midiToFreq(midi0 + above);
  return {
    tonic, note, rank, f0, f1, ratio,
    midi0, midi1: pure ? freqToMidi(f1) : midi0 + above,
    diff: f1 - f0,
    meets: pure ? ratio[1] / f0 : rank === 1 ? 1 / f0 : null,
  };
}
