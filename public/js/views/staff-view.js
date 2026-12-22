// Draws the grand staff as SVG from theory/staff.js's layout. Built only with
// createElementNS (no innerHTML, no inline styles): classes in app.css carry
// colour and font. Each staff is one image with a text name listing every
// note and its tonal-gravity rank, so nothing depends on reading notation.
// Glyphs are SMuFL code points in the self-hosted "LCE Notation" font (a
// Bravura subset); 1 em = 4 staff spaces, so a 32 px font suits 8 px spaces.
import { layoutChord, layoutLine, STAFF_LINES } from '../theory/staff.js';
import { spokenName, pc, degreeLabel } from '../theory/notes.js';
import { spellMidi } from '../theory/spelling.js';
import { rankFrom, INSIDE } from '../theory/reading.js';
import { chordName, spokenChord, chordToneLabel } from '../theory/chords.js';

const NS = 'http://www.w3.org/2000/svg';
const SPACE = 8;
const HALF = SPACE / 2;
const TOP = 40;                      // y of the treble staff's top line (F5, step 10)
const BASS_TOP = TOP + 4 * SPACE + 40; // y of the bass staff's top line (A3, step −2)
const CLEF_W = 40;
const NOTE_W = 15;                   // a whole note is about 1.8 spaces wide
const ACC_W = 10;
const GLYPH = { gClef: '', fClef: '', whole: '', natural: '\u{E261}', acc: { [-2]: '', [-1]: '', 1: '', 2: '' } };

// Chord-tone text is 12 px (--fs-xs); a column holds two digits or a weight ball.
const RANK_H = 14;
const RANK_W = 18;
const y = (staff, step) => (staff === 'treble' ? TOP + (10 - step) * HALF : BASS_TOP + (-2 - step) * HALF);

function el(name, attrs = {}, text = null) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text != null) node.textContent = text;
  return node;
}

/** "F sharp 4": a note for screen readers, with its octave. */
const spoken = (n) => `${spokenName(n)}${n.acc ? ' ' : ''}${n.octave}`;

/** "Bass staff: D2 rank 1, A3 rank 2. Treble staff: C4 rank 10." */
export function staffLabel(placed, rankOf, count = 'rank') {
  return ['bass', 'treble'].map((staff) => {
    const notes = placed.filter((p) => p.staff === staff);
    // Screen readers say ♯5 as "sharp 5", not a symbol name.
    const say = (n) => String(n).replace('♯', 'sharp ').replace('♭', 'flat ');
    return notes.length ? `${staff === 'bass' ? 'Bass' : 'Treble'} staff: ${notes.map((p) => `${spoken(p.note)} ${count === 'member' ? 'chord tone' : 'rank'} ${say(rankOf(p.note))}`).join(', ')}.` : '';
  }).filter(Boolean).join(' ');
}

// Notation draws 1.25 times its drawing units, so chord names (14.4 units)
// read at 18 px semibold, as David asked (2026-12-14).
const SCALE = 1.25;
const SYMBOL_UNITS = 14.4;
// A generous width estimate for a chord name in the sans face, in units.
const symbolWidth = (t) => (t ? [...t].length * SYMBOL_UNITS * 0.62 : 0);

function svgFor(width, height, cls, label, staves = ['treble', 'bass']) {
  const svg = el('svg', { class: cls, viewBox: `0 0 ${width} ${height}`, width: width * SCALE, height: height * SCALE, role: 'img', 'aria-label': label, focusable: 'false' });
  const lines = el('g', { class: 'staff-lines', 'aria-hidden': 'true' });
  for (const staff of staves) {
    for (const step of STAFF_LINES[staff]) lines.append(el('line', { x1: 4, x2: width - 4, y1: y(staff, step), y2: y(staff, step) }));
  }
  if (staves.length === 2) lines.append(el('line', { class: 'staff-brace', x1: 4, x2: 4, y1: y('treble', 10), y2: y('bass', -10) }));
  svg.append(lines);
  if (staves.includes('treble')) svg.append(el('text', { class: 'staff-glyph staff-clef', x: 10, y: y('treble', 4), 'aria-hidden': 'true' }, GLYPH.gClef));
  if (staves.includes('bass')) svg.append(el('text', { class: 'staff-glyph staff-clef', x: 10, y: y('bass', -4), 'aria-hidden': 'true' }, GLYPH.fClef));
  return svg;
}

// One note: ledgers, accidental, notehead. Returns the notehead's centre.
function drawNote(g, p, noteX) {
  const x = noteX + p.side * NOTE_W;
  const ny = y(p.staff, p.step);
  for (const l of p.ledgers) g.append(el('line', { class: 'staff-ledger', x1: x - 4, x2: x + NOTE_W + 4, y1: y(p.staff, l), y2: y(p.staff, l) }));
  const sign = p.natural ? GLYPH.natural : GLYPH.acc[p.note.acc];
  if (sign) g.append(el('text', { class: 'staff-glyph', x: noteX - ACC_W * (p.accColumn + 1), y: ny }, sign));
  g.append(el('text', { class: 'staff-glyph staff-head', x, y: ny }, GLYPH.whole));
  return { cx: x + NOTE_W / 2, cy: ny };
}

// Gravity is drawn, not numbered, so it is never taken for a scale degree or a
// chord-tone number. Hollow means outside the Lydian scale on the centre note
// (ranks past INSIDE). Both pictures show a note's place in the order, not a
// measured amount of pull.
const gravityDot = (rank, cx, cy, r) => el('circle', { class: `gravity-dot${rank > INSIDE ? ' is-out' : ''}`, 'data-rank': rank, cx, cy, r });

/** Beside a chord note: a ball in a ring, heaviest at home. */
const RING_R = 6.2;
function drawWeight(g, rank, cx, cy) {
  g.append(el('circle', { class: `gravity-ring${rank > INSIDE ? ' is-out' : ''}`, cx, cy, r: RING_R }));
  g.append(gravityDot(rank, cx, cy, Number((5.4 - (rank - 1) * 0.36).toFixed(2))));
}

/** Under a scale: home in the valley, the furthest notes on the hills. Returns the y it ends at. */
function drawCurve(g, xs, ranks, top, step, r) {
  const at = (rank) => top + (12 - rank) * step;
  const base = at(1) + 8;
  const pts = xs.map((x, i) => [x, at(ranks[i])]);
  let d = `M${pts[0].join(' ')}`;
  for (let i = 1; i < pts.length; i += 1) {
    const mid = (pts[i - 1][0] + pts[i][0]) / 2;
    d += `C${mid} ${pts[i - 1][1]} ${mid} ${pts[i][1]} ${pts[i].join(' ')}`;
  }
  const edge = at(INSIDE + 0.5);
  g.append(el('path', { class: 'gravity-area', d: `${d}V${base}H${pts[0][0]}Z` }));
  g.append(el('line', { class: 'gravity-edge', x1: xs[0] - 10, x2: xs.at(-1) + 10, y1: edge, y2: edge }));
  g.append(el('path', { class: 'gravity-curve', d }));
  pts.forEach(([x, cy], i) => g.append(gravityDot(ranks[i], x, cy, r)));
  return base;
}

/**
 * A chord ready for the staff: the octave-2 bass (spelled as the chord names
 * it) then the voicing (spelled by `speller`, a MIDI → SpelledNote function),
 * each note with its rank counted from the centre.
 */
export function staffChord(chord, centre, midis, speller, { count = 'rank', bass = true } = {}) {
  // The bass is drawn in octave 2; a voicing note on that same key is the
  // same sound, so it is drawn once, not as a second notehead and rank.
  // bass: false draws a rootless voicing, the upper notes only.
  const bassMidi = 36 + pc(chord.bass);
  const notes = bass
    ? [spellMidi(bassMidi, [chord.bass]), ...midis.filter((m) => m !== bassMidi).map(speller)]
    : midis.map(speller);
  // count 'member' numbers each note by its place in the chord (1, 3, 5, 7 …)
  // instead of its gravity rank; the voice-leading chapter uses it.
  const ranks = count === 'member' ? notes.map((n) => chordToneLabel(chord, n)) : notes.map((n) => rankFrom(centre, n.midi % 12));
  return { notes, ranks, count, symbol: chordName(chord), spoken: spokenChord(chord) };
}

/**
 * The vertical view: each chord stacked, side by side, with every note's
 * rank beside it. chords: [{ notes: SpelledNote[], ranks: number[], symbol, spoken }]
 */
export function drawStaff({ chords }) {
  const blocks = chords.map((c) => {
    const layout = layoutChord(c.notes);
    const placed = [...layout.bass, ...layout.treble];
    const accCols = Math.max(0, ...placed.map((p) => (p.accColumn ?? -1) + 1));
    const sides = placed.some((p) => p.side) ? 2 : 1;
    // Ranks sit to the right; one that would touch the rank below moves
    // over a column, and the block is made wide enough for every column.
    const taken = [];
    const rankCols = placed.map((p) => {
      const cy = y(p.staff, p.step);
      let col = 0;
      while (taken.some((t) => t.col === col && Math.abs(t.cy - cy) < RANK_H)) col += 1;
      taken.push({ col, cy });
      return col;
    });
    const cols = Math.max(0, ...rankCols) + 1;
    // The chord name is centred over its noteheads; a long name pads the
    // block so it never runs into its neighbour.
    const noteCentre = accCols * ACC_W + (sides * NOTE_W) / 2;
    const half = symbolWidth(c.symbol) / 2;
    const pad = Math.max(0, half - noteCentre);
    const base = accCols * ACC_W + sides * NOTE_W + 6 + cols * RANK_W;
    return { c, placed, rankCols, accCols, pad, noteCentre, width: pad + Math.max(base, noteCentre + half) };
  });
  const width = CLEF_W + blocks.reduce((w, b) => w + b.width + 12, 0) + 8;
  const height = y('bass', -16) + 8;
  const rankOf = (c) => (n) => c.ranks[c.notes.indexOf(n)];
  const label = chords.length === 1
    ? staffLabel(blocks[0].placed, rankOf(chords[0]), chords[0].count)
    : chords.length === 2
      ? blocks.map((b, i) => `${i ? 'To' : 'From'} ${b.c.spoken}: ${staffLabel(b.placed, rankOf(b.c), b.c.count)}`).join(' ')
      : blocks.map((b, i) => `Chord ${i + 1}, ${b.c.spoken}: ${staffLabel(b.placed, rankOf(b.c), b.c.count)}`).join(' ');
  const svg = svgFor(width, height, 'staff', label);
  const g = el('g', { 'aria-hidden': 'true' });
  let x = CLEF_W + 8;
  for (const b of blocks) {
    const chordG = el('g', { class: 'staff-chord' });
    g.append(chordG);
    const noteX = x + b.pad + b.accCols * ACC_W;
    if (b.c.symbol) chordG.append(el('text', { class: 'staff-symbol', x: x + b.pad + b.noteCentre, y: 16, 'text-anchor': 'middle' }, b.c.symbol));
    const rankX = noteX + (b.placed.some((p) => p.side) ? 2 : 1) * NOTE_W + 4;
    b.placed.forEach((p, i) => {
      const { cy } = drawNote(chordG, p, noteX);
      const at = rankX + b.rankCols[i] * RANK_W;
      const number = rankOf(b.c)(p.note);
      if (b.c.count === 'member') chordG.append(el('text', { class: 'staff-rank', x: at, y: cy + 4 }, String(number)));
      else drawWeight(chordG, number, at + RANK_W / 2, cy);
    });
    x += b.width + 12;
  }
  svg.append(g);
  return svg;
}

/**
 * The horizontal view: a mode as a line of whole notes, a gravity curve under it,
 * the chord's own tones ringed. chordTones: a Set of pitch classes.
 */
export function drawLine({ notes, ranks, chordTones }) {
  const placed = layoutLine(notes);
  const COL = ACC_W + NOTE_W + 12;
  const width = CLEF_W + 8 + placed.length * COL + 8;
  // A line wholly in the treble clef (the usual case: modes start from
  // octave 4) drops the empty bass staff, so the curve sits just under it.
  const trebleOnly = placed.every((p) => p.staff === 'treble');
  const lowest = trebleOnly ? Math.max(y('treble', 2), ...placed.map((p) => y('treble', p.step))) : y('bass', -16);
  const curveY = lowest + (trebleOnly ? 14 : 4);
  const STEP = 2.2;
  const isTone = (n) => chordTones.has(((n.midi % 12) + 12) % 12);
  const label = placed.map((p, i) => `${spoken(p.note)} rank ${ranks[i]}${isTone(p.note) ? ', chord tone' : ''}`).join('; ');
  const svg = svgFor(width, curveY + 11 * STEP + 10, 'staff-line-view', label, trebleOnly ? ['treble'] : ['treble', 'bass']);
  const g = el('g', { 'aria-hidden': 'true' });
  placed.forEach((p, i) => {
    const noteX = CLEF_W + 8 + i * COL + ACC_W;
    const { cx, cy } = drawNote(g, p, noteX);
    if (isTone(p.note)) g.append(el('circle', { class: 'staff-ring', cx, cy, r: 9 }));
  });
  drawCurve(g, placed.map((_, i) => CLEF_W + 8 + i * COL + ACC_W + NOTE_W / 2), ranks, curveY, STEP, 3);
  svg.append(g);
  return svg;
}

/**
 * A scale on the grand staff, both hands (theory/staff.js scaleHands), the
 * chord's own tones ringed. Under them two named rows, so neither is taken for
 * the other: each note's degree of the major scale, and a gravity curve. The columns spread or
 * narrow to fit `room` (CSS px), never closer than the notes can sit.
 */
export function drawScale({ right, left, degrees, ranks, chordTones, room }) {
  const START = CLEF_W + 8;
  const TRIM = 12;
  const col = Math.max(28, Math.min(56, (room / SCALE - START - 8) / right.length));
  const isTone = (p) => chordTones.has(((p.note.midi % 12) + 12) % 12);
  const degreeY = Math.max(y('bass', -10), ...left.map((p) => y('bass', p.step))) + 26;
  const STEP = 3.3;
  const curveY = degreeY + 12;
  const endY = curveY + 11 * STEP + 8;
  const say = (d) => d.replace(/#/g, 'sharp ').replace(/b/g, 'flat ');
  const label = `Right hand, treble staff: ${right.map((p, i) => `${spoken(p.note)} degree ${say(degrees[i])}, rank ${ranks[i]}${isTone(p) ? ', chord tone' : ''}`).join('; ')}. `
    + `Left hand, bass staff: the same notes, ${spoken(left[0].note)} to ${spoken(left.at(-1).note)}.`;
  const width = START + right.length * col + 8;
  const svg = svgFor(width, endY + 4, 'staff', label);
  // No chord names here, so trim the room kept for them above the staff.
  svg.setAttribute('viewBox', `0 ${TRIM} ${width} ${endY + 4 - TRIM}`);
  svg.setAttribute('height', (endY + 4 - TRIM) * SCALE);
  // Behind everything: one band per note, both hands, shown while it sounds.
  const bands = el('g', { 'aria-hidden': 'true' });
  const bandW = Math.min(col, 30);
  right.forEach((_, i) => bands.append(el('rect', { class: 'staff-now', 'data-column': i, x: START + i * col + ACC_W + NOTE_W / 2 - 3 - bandW / 2, y: TRIM + 2, width: bandW, height: endY - TRIM, rx: 6 })));
  svg.prepend(bands);
  const g = el('g', { 'aria-hidden': 'true' });
  for (const hand of [right, left]) {
    hand.forEach((p, i) => {
      const { cx, cy } = drawNote(g, p, START + i * col + ACC_W);
      if (isTone(p)) g.append(el('circle', { class: 'staff-ring', cx, cy, r: 9 }));
    });
  }
  for (const [name, rowY] of [['Degree', degreeY], ['Gravity', curveY + 24]]) g.append(el('text', { class: 'staff-row-name', x: 4, y: rowY }, name));
  right.forEach((_, i) => {
    const cx = START + i * col + ACC_W + NOTE_W / 2;
    g.append(el('text', { class: 'staff-degree', x: cx, y: degreeY, 'text-anchor': 'middle' }, degreeLabel(degrees[i])));
  });
  drawCurve(g, right.map((_, i) => START + i * col + ACC_W + NOTE_W / 2), ranks, curveY, STEP, 3.8);
  svg.append(g);
  return svg;
}

/** A staff box is a Tab stop only while it scrolls, so keyboard users can scroll it. */
export function syncScrollStop(box) {
  if (box.scrollWidth > box.clientWidth + 1) box.setAttribute('tabindex', '0');
  else box.removeAttribute('tabindex');
}
