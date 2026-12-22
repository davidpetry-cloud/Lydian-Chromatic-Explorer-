// "Scale on the staff" (Practice): the chosen scale on a grand staff, both
// hands, redrawn whenever the chord, scale, start note or drone changes and
// whenever its box changes width.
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
    $('scale-staff-hint').textContent = `${start}Degree compares each note with the ${noteName(notes[0])} major scale. Gravity is its tonal-gravity rank, counted from ${noteName(centre)} (1 is home, 12 is furthest). Ringed notes are chord tones.`;
    draw();
  }

  return { show };
}
