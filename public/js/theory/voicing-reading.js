// Reads a hand-written voicing from the notes actually played, as in Russell's
// concept: the Lydian tonic is one whose parent scale holds every note, bass
// included (docs/superpowers/specs/2026-12-20-hip-voicings-design.md, "How each
// example is read"). The chord's own analysis wins when its parent scale holds
// the notes; otherwise the plain-Lydian tonic that holds them, preferring the
// chord's own tonic. Null when nothing holds them.
import { lydianAnalysis } from './chords.js';
import { lydianTonicsFor } from './sus.js';
import { scaleNotes } from './scales.js';
import { rankFrom } from './reading.js';
import { pc } from './notes.js';

/** @returns {{ tonic, parentScale: string, parentNotes, ranks: number[], top: number } | null} */
export function notesReading(chord, upper) {
  const played = [36 + pc(chord.bass), ...upper];
  const pcs = played.map((m) => ((m % 12) + 12) % 12);
  const a = lydianAnalysis(chord);
  let tonic = null;
  let parentScale = null;
  let parentNotes = null;
  const parent = new Set(a.parentNotes.map(pc));
  if (pcs.every((p) => parent.has(p))) {
    ({ tonic, parentScale, parentNotes } = a);
  } else {
    const fits = lydianTonicsFor(pcs);
    if (!fits.length) return null;
    tonic = fits.find((t) => pc(t) === pc(a.tonic)) ?? fits[0];
    parentScale = 'lydian';
    parentNotes = scaleNotes(tonic, 'lydian');
  }
  const ranks = pcs.map((p) => rankFrom(tonic, p));
  return { tonic, parentScale, parentNotes, ranks, top: Math.max(...ranks) };
}
