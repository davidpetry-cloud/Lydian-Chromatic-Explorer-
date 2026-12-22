// "Scale on the staff" (Practice): the chosen scale on a grand staff, both
// hands, redrawn whenever the chord, scale, start note or drone changes and
// whenever its box changes width. The notes light as they sound: a band behind
// them that moves with the tune rather than flashing, and off when the viewer
// asks for reduced motion.
import { drawScale, syncScrollStop } from './staff-view.js';
import { scaleHands } from '../theory/staff.js';
import { rankFrom } from '../theory/reading.js';
import { noteName, pc, degreeFrom } from '../theory/notes.js';

const $ = (id) => document.getElementById(id);

export function mountScaleStaff() {
  const box = $('scale-staff');
  let shown = null;
  let drawnAt = 0;

  function draw() {
    drawnAt = box.clientWidth;
    box.replaceChildren(drawScale({ ...shown, room: drawnAt }));
    syncScrollStop(box);
  }
  new ResizeObserver(() => { if (shown && box.clientWidth !== drawnAt) draw(); }).observe(box);

  /** notes: the scale from its starting note; centre: the drone note; missing: a chord root the scale leaves out, or null; rootMode: the same notes' name from the chord root ("E♭ Dorian"), when the staff starts elsewhere. */
  function show({ notes, name, chordNotes, centre, missing = null, tonic, rootMode = null }) {
    const { right, left } = scaleHands(notes);
    // The major scale on the first note is the yardstick; the closing note is 8.
    const degrees = right.map((p, i) => (i === right.length - 1 ? '8' : degreeFrom(notes[0], p.note)));
    shown = { right, left, degrees, ranks: right.map((p) => rankFrom(centre, pc(p.note))), chordTones: new Set(chordNotes.map(pc)) };
    $('scale-staff-name').textContent = name;
    const start = missing ? `${noteName(missing)} isn’t in this scale, so it starts on the Lydian tonic, ${noteName(tonic)}. `
      : rootMode ? `From the chord root these notes are ${rootMode}: to start there, set “Start on” in Sound settings. ` : '';
    $('scale-staff-hint').textContent = `${start}Degree compares each note with the ${noteName(notes[0])} major scale. In the gravity curve, the valley is home (${noteName(centre)}): the higher and lighter the ball, the further from home. Hollow balls, above the dashed line, are outside ${noteName(centre)} Lydian. It shows each note’s place in the gravity order, not a measured pull. Ringed notes are chord tones.`;
    draw();
  }

  /** Lights these columns (0 is the first note) until the next call; the box, never the page, scrolls to them. */
  function light(columns) {
    if (columns.length && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bands = [...box.querySelectorAll('.staff-now')];
    bands.forEach((b, i) => b.classList.toggle('is-now', columns.includes(i)));
    if (columns.length !== 1 || box.scrollWidth <= box.clientWidth + 1) return;
    const band = bands[columns[0]].getBoundingClientRect();
    const view = box.getBoundingClientRect();
    if (band.right > view.right) box.scrollLeft += band.right - view.right;
    else if (band.left < view.left) box.scrollLeft = columns[0] === 0 ? 0 : box.scrollLeft - (view.left - band.left);
  }

  let fading = null;
  const columnsOf = (midis) => {
    const pcs = new Set(midis.map((m) => m % 12));
    return shown.right.flatMap((p, i) => (pcs.has(pc(p.note)) ? [i] : []));
  };

  return {
    show,
    clear() { clearTimeout(fading); light([]); },
    /** Every place a chord or key sounds in the scale; with `ms`, only that long. */
    lightNotes(midis, ms = 0) {
      clearTimeout(fading);
      light(columnsOf(midis));
      if (ms) fading = setTimeout(() => light([]), ms);
    },
    /** One step of a scale run that starts on MIDI `from`: its place in the scale, whatever octave plays. */
    lightStep(midi, from) {
      clearTimeout(fading);
      const at = shown.right.findIndex((p) => p.note.midi - shown.right[0].note.midi === midi - from);
      light(at < 0 ? [] : [at]);
    },
  };
}
