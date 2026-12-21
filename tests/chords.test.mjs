import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNote, noteName, pc } from '../public/js/theory/notes.js';
import { scalePcs } from '../public/js/theory/scales.js';
import { SOURCES } from '../public/js/data/sources.js';
import { QUALITIES, SUPPORTED_QUALITIES, parseChord, chordNotes, lydianAnalysis } from '../public/js/theory/chords.js';

const any = (text) => parseChord(text, { allowPending: true });
const names = (notes) => notes.map(noteName).join(' ');
const ROOTS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'].map(parseNote);

test('parses major-seventh spellings', () => {
  for (const text of ['Cmaj7', 'CΔ7', ' cmaj7 ', 'CM7']) {
    const c = any(text);
    assert.equal(noteName(c.root), 'C', text);
    assert.equal(c.quality, 'maj7', text);
  }
});

test('parses flat roots in ASCII and Unicode', () => {
  for (const text of ['Bb7', 'B♭7']) {
    const c = any(text);
    assert.equal(noteName(c.root), 'B♭');
    assert.equal(c.quality, '7');
  }
});

test('a bare root is a major triad', () => {
  assert.equal(any('G').quality, 'maj');
});

test('case after the root matters: M7 is major, m7 is minor', () => {
  assert.equal(any('CM7').quality, 'maj7');
  assert.equal(any('Cm7').quality, 'm7');
  assert.equal(any('c-7').quality, 'm7');
});

test('bad input gives a friendly error', () => {
  assert.match(any('H7').error, /know “H”/);
  assert.ok(any('C7#').error);
  assert.ok(any('').error);
  assert.ok(any('   ').error);
});

test('spellings needing triple accidentals are refused, not thrown', () => {
  assert.ok(any('Cbdim7').error);
});

test('Lydian analysis of a ii–V–I', () => {
  const ii = lydianAnalysis(any('Dm7'));
  assert.equal(noteName(ii.tonic), 'F');
  assert.equal(ii.parentScale, 'lydian');
  const v = lydianAnalysis(any('G7'));
  assert.equal(noteName(v.tonic), 'F');
  assert.equal(v.parentScale, 'lydian');
  const i = lydianAnalysis(any('Cmaj7'));
  assert.equal(names(i.parentNotes), 'C D E F♯ G A B');
  assert.equal(i.ladder.length, 7);
});

test('flat keys stay flat', () => {
  assert.equal(noteName(lydianAnalysis(any('Gb7')).tonic), 'F♭');
  assert.equal(names(chordNotes(any('Ebm7'))), 'E♭ G♭ B♭ D♭');
});

test('every mapped chord sits inside its parent scale, on all 12 roots', () => {
  for (const q of Object.values(QUALITIES)) {
    if (!q.tonicDegree) continue;
    for (const root of ROOTS) {
      const chord = { root, quality: q.id };
      const a = lydianAnalysis(chord);
      const parent = scalePcs(a.tonic, a.parentScale);
      for (const n of chordNotes(chord)) assert.ok(parent.has(pc(n)), `${noteName(root)}${q.id}: ${noteName(n)}`);
    }
  }
});

test('only verified rows are supported', () => {
  for (const id of SUPPORTED_QUALITIES) {
    assert.equal(QUALITIES[id].status, 'verified', id);
    assert.ok(QUALITIES[id].sources.length >= 2, id);
  }
});

test('7sus4 now parses (it ships with no single parent scale)', () => {
  assert.ok(!parseChord('C7sus4').error);
});

test('verified rows cite known sources', () => {
  const ids = new Set(SOURCES.map((s) => s.id));
  for (const id of SUPPORTED_QUALITIES) for (const s of QUALITIES[id].sources) assert.ok(ids.has(s), `${id}: ${s}`);
});

test('at least 12 qualities verified', () => {
  assert.ok(SUPPORTED_QUALITIES.length >= 12, String(SUPPORTED_QUALITIES.length));
});

test('the parser accepts verified chords without allowPending', () => {
  for (const text of ['Cmaj7', 'Dm7', 'G7', 'Caug', 'Gb7']) assert.ok(!parseChord(text).error, text);
});

test('maj, min, dim and aug words are read in any case, and spaces are ignored', () => {
  assert.equal(any('CMaj7').quality, 'maj7');
  assert.equal(any('CMAJ7').quality, 'maj7');
  assert.equal(any('Cmaj 7').quality, 'maj7');
  assert.equal(any('C Min7').quality, 'm7');
  assert.equal(any('CAug').quality, 'aug');
  assert.equal(any('CM7').quality, 'maj7');
  assert.equal(any('Cm7').quality, 'm7');
});

test('a bad accidental names the whole root it could not read', () => {
  assert.match(any('Cbbb7').error, /“Cbbb”/);
  assert.match(any('C#b7').error, /“C#b”/);
});

test('new verified chord types: 7♯11 and extended chords', () => {
  const cases = {
    'C7#11': ['C', 'lydian-flat-seventh'],
    'Cmaj9': ['C', 'lydian'], 'Cadd9': ['C', 'lydian'], 'Cmaj13': ['C', 'lydian'],
    'Cm9': ['E♭', 'lydian'], 'Cm11': ['E♭', 'lydian'], 'Cm13': ['E♭', 'lydian'],
  };
  for (const [text, [tonic, parent]] of Object.entries(cases)) {
    const c = parseChord(text);
    assert.ok(!c.error, `${text}: ${c.error}`);
    const a = lydianAnalysis(c);
    assert.equal(noteName(a.tonic), tonic, text);
    assert.equal(a.parentScale, parent, text);
  }
});

test('Chart A chord types (Russell, 4th ed., inside cover): tonic and parent, most ingoing home', () => {
  const cases = {
    'Cm6': ['E♭', 'lydian'], // Lydian VI, "min 6th"
    'Cm7b5': ['G♭', 'lydian'], // Lydian +IV, "min 7th ♭5"
    'Cdim': ['G♭', 'lydian'], // inferred: the triad inside m7♭5
    'C7#5': ['E', 'lydian-augmented'], // Lydian Augmented +V, "7th +5"
    'C7alt': ['E', 'lydian-augmented'], // Lydian Augmented +V: ♯5 with ♭9, ♯9, ♯11
    'Cm(maj7)': ['E♭', 'lydian-augmented'], // Lydian Augmented VI, "min +7"
    'Cdim7': ['G♭', 'lydian-diminished'], // Lydian Diminished +IV, "Dim tetrachord"
    'C7b9': ['B♭', 'lydian-diminished'], // Lydian Diminished II, "7th ♭9"
    'C7#9': ['B♭', 'auxiliary-diminished'], // Aux Dim II "7th +9 +11", and p. 29: altered sevenths on II
  };
  for (const [text, [tonic, parent]] of Object.entries(cases)) {
    const c = parseChord(text);
    assert.ok(!c.error, `${text}: ${c.error}`);
    const a = lydianAnalysis(c);
    assert.equal(noteName(a.tonic), tonic, text);
    assert.equal(a.parentScale, parent, text);
  }
});

test('a tritone or major-third tonic takes whichever spelling needs fewer accidentals', () => {
  const tonic = (t) => noteName(lydianAnalysis(parseChord(t)).tonic);
  assert.equal(tonic('Cm7b5'), 'G♭');
  assert.equal(tonic('Dbm7b5'), 'G');
  assert.equal(tonic('Ebm7b5'), 'A');
  assert.equal(tonic('Abm7b5'), 'D');
  assert.equal(tonic('Ebdim'), 'A');
  assert.equal(tonic('Ebdim7'), 'A');
  assert.equal(tonic('Abdim7'), 'D');
  assert.equal(tonic('C7#5'), 'E'); // a tie keeps the usual spelling
  assert.equal(tonic('F#7alt'), 'B♭');
  assert.equal(tonic('D#7#5'), 'G');
});

test('no verified chord on a picker root gets a double-sharp or double-flat tonic', () => {
  for (const id of SUPPORTED_QUALITIES) {
    for (const root of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) {
      const t = lydianAnalysis(parseChord(root + QUALITIES[id].aliases[0])).tonic;
      assert.ok(Math.abs(t.acc) < 2, `${root}${QUALITIES[id].aliases[0]} → ${noteName(t)}`);
    }
  }
});

test('typed sharp roots work for the major-third tonics too', () => {
  for (const t of ['D#7#5', 'G#7#5', 'A#7alt', 'E#7#5', 'Gb7#9']) assert.ok(!parseChord(t).error, t);
});

test('chords with another home on Chart A, or inferred, say so', () => {
  for (const id of ['7b9', '7s9', '7s5', '7alt', 'mmaj7', 'dim', 'dim7']) assert.match(QUALITIES[id].note ?? '', /\w/, id);
  assert.match(QUALITIES.dim.note, /inferred/i);
  assert.match(QUALITIES.mmaj7.note, /Lydian Diminished/);
  assert.match(QUALITIES['7s9'].note, /Lydian Diminished/);
  assert.match(QUALITIES['7b9'].note, /Lydian Diminished/);
  assert.match(QUALITIES.dim7.note, /book check/i);
});

test('every verified chord parses on every picker root (no impossible spellings)', () => {
  for (const id of SUPPORTED_QUALITIES) {
    for (const root of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) {
      const c = parseChord(root + QUALITIES[id].aliases[0]);
      assert.ok(!c.error, `${root}${QUALITIES[id].aliases[0]}: ${c.error}`);
    }
  }
});

test('35 chord types are verified now, the sus chords and the Lydian chords included; none waits', () => {
  assert.equal(SUPPORTED_QUALITIES.length, 35);
  assert.deepEqual(Object.values(QUALITIES).filter((x) => x.status !== 'verified').map((x) => x.id), []);
});

test('slash chords carry a bass note and keep the analysis', () => {
  const c = parseChord('Cmaj7/E');
  assert.equal(noteName(c.bass), 'E');
  assert.equal(c.symbol, 'Cmaj7/E');
  assert.equal(noteName(lydianAnalysis(c).tonic), 'C');
  const p = parseChord('Dm7/G');
  assert.equal(noteName(p.bass), 'G');
  assert.equal(noteName(lydianAnalysis(p).tonic), 'F');
  assert.equal(noteName(parseChord('C/Bb').bass), 'B♭');
  assert.equal(noteName(parseChord('C/B♭').bass), 'B♭');
});

test('without a slash the bass is the root', () => {
  const c = parseChord('Cmaj7');
  assert.equal(noteName(c.bass), 'C');
  assert.equal(c.symbol, 'Cmaj7');
});

test('6/9 is still a chord type, and can take a slash bass too', () => {
  assert.equal(parseChord('C6/9').quality, '69');
  assert.equal(noteName(parseChord('C6/9').bass), 'C');
  const c = parseChord('C6/9/E');
  assert.equal(c.quality, '69');
  assert.equal(noteName(c.bass), 'E');
});

test('a bad bass note gets a friendly error', () => {
  assert.match(parseChord('Cmaj7/H').error, /bass note/);
});

test('a slash naming the root itself is not kept', () => {
  assert.equal(parseChord('Emaj7/E').symbol, 'Emaj7');
});

test('Clyd is the Lydian triad C F♯ G, at home in C Lydian alone (David)', async () => {
  const { lydianTonics } = await import('../public/js/theory/chords.js');
  const { noteName } = await import('../public/js/theory/notes.js');
  const c = parseChord('Clyd');
  assert.ok(!c.error, c.error);
  assert.deepEqual(chordNotes(c).map(noteName), ['C', 'F♯', 'G']);
  const a = lydianAnalysis(c);
  assert.equal(noteName(a.tonic), 'C');
  assert.equal(a.parentScale, 'lydian');
  assert.equal(a.noSingleParent, false);
  assert.deepEqual(lydianTonics(c).map(noteName), ['C'], 'only one Lydian scale holds it');
  assert.match(QUALITIES.lyd.note, /David/);
  assert.deepEqual(chordNotes(parseChord('Eblyd')).map(noteName), ['E♭', 'A', 'B♭']);
});

test('Clyd7 is C F♯ B♭ (no 5th, less clash with the ♯4) in C Lydian ♭7, as 7♯11; Clydmaj7 is C F♯ G B in C Lydian (David)', async () => {
  const { lydianTonics } = await import('../public/js/theory/chords.js');
  const { noteName } = await import('../public/js/theory/notes.js');
  const seven = parseChord('Clyd7');
  assert.deepEqual(chordNotes(seven).map(noteName), ['C', 'F♯', 'B♭']);
  assert.equal(noteName(lydianAnalysis(seven).tonic), 'C');
  assert.equal(lydianAnalysis(seven).parentScale, 'lydian-flat-seventh');
  assert.equal(lydianAnalysis(seven).parentScale, lydianAnalysis(parseChord('C7#11')).parentScale, 'the same home as 7♯11');
  assert.deepEqual(lydianTonics(seven).map(noteName), ['G♭'], 'without its 5th it also fits G♭ (F♯) Lydian, where C is the ♯4');
  assert.match(QUALITIES.lyd7.note, /G♭/);
  const major = parseChord('Clydmaj7');
  assert.deepEqual(chordNotes(major).map(noteName), ['C', 'F♯', 'G', 'B']);
  assert.equal(lydianAnalysis(major).parentScale, 'lydian');
  assert.deepEqual(lydianTonics(major).map(noteName), ['C']);
  for (const id of ['lyd7', 'lydmaj7']) assert.match(QUALITIES[id].note, /David/);
});

test('Clyd7 has two homes: C Lydian ♭7 first, and F♯ Lydian when the drone picks it (David)', async () => {
  const { noteName, parseNote } = await import('../public/js/theory/notes.js');
  const seven = parseChord('Clyd7');
  const a = lydianAnalysis(seven);
  assert.equal(a.noSingleParent, true);
  assert.deepEqual(a.homes.map((h) => [noteName(h.tonic), h.scale]), [['C', 'lydian-flat-seventh'], ['F♯', 'lydian']]);
  assert.equal(noteName(a.tonic), 'C');
  const fromFs = lydianAnalysis(seven, { centre: parseNote('F#') });
  assert.deepEqual([noteName(fromFs.tonic), fromFs.parentScale], ['F♯', 'lydian']);
  assert.deepEqual([noteName(lydianAnalysis(seven, { centre: parseNote('Gb') }).tonic)], ['F♯'], 'matched by pitch class');
  assert.deepEqual([noteName(lydianAnalysis(seven, { centre: parseNote('D') }).tonic)], ['C'], 'otherwise the first home');
});

// Jazz-style chord names (docs/theory-sources.md, "Chord symbols").
const NAMES = {
  maj: ['', 'major'], maj7: ['Δ7', 'major 7'], maj9: ['Δ9', 'major 9'], maj13: ['Δ13', 'major 13'],
  maj7s11: ['Δ7(♯11)', 'major 7, sharp 11'], maj7s5: ['Δ7(♯5)', 'major 7, sharp 5'],
  m: ['–', 'minor'], m6: ['–6', 'minor 6'], m7: ['–7', 'minor 7'], m9: ['–9', 'minor 9'], m11: ['–11', 'minor 11'], m13: ['–13', 'minor 13'],
  mmaj7: ['–Δ7', 'minor, major 7'], m7b5: ['–7(♭5)', 'half-diminished 7'],
  dim: ['°', 'diminished'], dim7: ['°7', 'diminished 7'], aug: ['+', 'augmented'], '7s5': ['+7', 'augmented 7'],
  '7b9': ['7(♭9)', '7, flat 9'], '7s9': ['7(♯9)', '7, sharp 9'], '7s11': ['7(♯11)', '7, sharp 11'],
  6: ['6', '6'], 69: ['6/9', '6 9'], 7: ['7', '7'], 9: ['9', '9'], 13: ['13', '13'], add9: ['add9', 'add 9'], '7alt': ['7alt', '7 altered'],
  sus4: ['sus4', 'sus 4'], sus2: ['sus2', 'sus 2'], '7sus4': ['7sus4', '7 sus 4'], '7sus2': ['7sus2', '7 sus 2'],
  lyd: ['lyd', 'Lydian'], lyd7: ['lyd7', 'Lydian 7'], lydmaj7: ['lydΔ7', 'Lydian major 7'],
};

test('every quality has a jazz-style display name and a spoken name', async () => {
  const { chordName, spokenChord } = await import('../public/js/theory/chords.js');
  assert.deepEqual(Object.keys(NAMES).sort(), [...SUPPORTED_QUALITIES].sort());
  for (const [id, [display, spoken]] of Object.entries(NAMES)) {
    const chord = parseChord(`C${QUALITIES[id].aliases[0]}`);
    assert.equal(chord.quality, id);
    assert.equal(chordName(chord), `C${display}`, id);
    assert.equal(spokenChord(chord), `C ${spoken}`, id);
  }
});

test('names copied from the app parse back to the same chord', async () => {
  const { chordName } = await import('../public/js/theory/chords.js');
  for (const id of SUPPORTED_QUALITIES) {
    for (const root of ['C', 'F#', 'Bb']) {
      const c = parseChord(`${root}${QUALITIES[id].aliases[0]}`);
      const back = parseChord(chordName(c));
      assert.equal(back.quality, id, `${chordName(c)} → ${back.error ?? back.quality}`);
      assert.equal(pc(back.root), pc(c.root));
    }
  }
  const slash = parseChord('D–7/G');
  assert.equal(slash.quality, 'm7');
  assert.equal(noteName(slash.bass), 'G');
  assert.equal(chordName(slash), 'D–7/G');
  assert.equal(parseChord('C 7 (♯9)').quality, '7s9');
  assert.equal(parseChord('Cø7').quality, 'm7b5', 'ø still parses');
  assert.equal(parseChord('C−7').quality, 'm7', 'a minus sign reads as minor');
});

test('the typed symbol is kept; only the shown name is standard', async () => {
  const { chordName } = await import('../public/js/theory/chords.js');
  const c = parseChord('Dm7');
  assert.equal(c.symbol, 'Dm7');
  assert.equal(chordName(c), 'D–7');
});

test('slash chords speak their bass', async () => {
  const { spokenChord } = await import('../public/js/theory/chords.js');
  assert.equal(spokenChord(parseChord('Dm7/G')), 'D minor 7, over G');
  assert.equal(spokenChord(parseChord('Bbmaj7')), 'B flat major 7');
});

// ---------- Chord-tone numbers (voice-leading staves; David, 2026-12-14) ----------
import { chordMember } from '../public/js/theory/chords.js';

const member = (symbol, note) => chordMember(parseChord(symbol), parseNote(note));

test('chordMember numbers a note by its place in the chord, from the root', () => {
  assert.deepEqual(['G', 'B', 'D', 'F'].map((n) => member('G7', n)), [1, 3, 5, 7]);
  assert.deepEqual(['C', 'E', 'G', 'B'].map((n) => member('Cmaj7', n)), [1, 3, 5, 7]);
  assert.deepEqual(['D', 'F', 'A', 'C', 'E'].map((n) => member('Dm9', n)), [1, 3, 5, 7, 9]);
  assert.deepEqual(['F', 'A', 'B', 'E'].map((n) => member('G13', n)), [7, 9, 3, 13]);
  assert.equal(member('C+maj7', 'G♯'), 5);
  assert.equal(member('G7sus4', 'C'), 4, 'a sus chord has a 4th, not an 11th');
  assert.equal(member('C6', 'A'), 6, 'no 7th, so a 6th');
  assert.equal(member('C', 'C'), 1);
});

test('chordMember follows the chord’s own spelling, whatever the note is called', () => {
  assert.equal(member('C+maj7', 'A♭'), 5, 'A♭ sounds as the chord’s G♯');
  assert.equal(member('Dm7/G', 'G'), 11, 'a bass outside the chord is counted from the root');
});

// ---------- Altered chord tones (David, 2026-12-14) ----------
import { chordToneLabel } from '../public/js/theory/chords.js';
const tone = (symbol, note) => chordToneLabel(parseChord(symbol), parseNote(note));

test('chordToneLabel marks altered 5ths and tensions with ♯ or ♭', () => {
  assert.equal(tone('C+maj7', 'G♯'), '♯5');
  assert.equal(tone('C7#11', 'F♯'), '♯11');
  assert.equal(tone('Cm7b5', 'G♭'), '♭5');
  assert.equal(tone('C7b9', 'D♭'), '♭9');
  assert.equal(tone('C7#9', 'D♯'), '♯9');
  assert.equal(tone('C7alt', 'G♯'), '♯5');
});

test('the altered chord names its raised 5th ♯5 and spells it by role (David, 2026-12-21)', async () => {
  const { spellerFor, spelledName } = await import('../public/js/theory/spelling.js');
  const c = parseChord('C7alt');
  assert.ok(chordNotes(c).some((n) => noteName(n) === 'G♯'), 'C7alt holds G♯');
  assert.ok(!chordNotes(c).some((n) => noteName(n) === 'A♭'), 'C7alt holds no A♭');
  assert.equal(spelledName(spellerFor(c, null)(68)), 'G♯4');
});

test('chordToneLabel leaves 3rds, 7ths and natural tensions plain', () => {
  assert.deepEqual(['G', 'B', 'D', 'F'].map((n) => tone('G7', n)), ['1', '3', '5', '7']);
  assert.deepEqual(['D', 'F', 'A', 'C', 'E'].map((n) => tone('Dm9', n)), ['1', '3', '5', '7', '9']);
  assert.deepEqual(['F', 'A', 'B', 'E'].map((n) => tone('G13', n)), ['7', '9', '3', '13']);
  assert.equal(tone('G7sus4', 'C'), '4');
  assert.equal(tone('Dm7/G', 'G'), '11');
  assert.equal(tone('D/C', 'C'), '7');
});
