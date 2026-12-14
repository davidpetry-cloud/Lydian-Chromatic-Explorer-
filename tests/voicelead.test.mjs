import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VOICE_RULES } from '../public/js/data/voicelead.js';
import { SOURCES } from '../public/js/data/sources.js';
import { parseChord, chordNotes } from '../public/js/theory/chords.js';
import { pc } from '../public/js/theory/notes.js';

const known = new Set(SOURCES.map((s) => s.id));
const rule = (id) => VOICE_RULES.find((r) => r.id === id);
// Every voice, low to high: the bass (drawn and played in octave 2), then the hand-written notes.
const voices = (c) => [36 + pc(parseChord(c.symbol).bass), ...c.midis];

/** Pairs of voices that move in parallel perfect fifths or octaves from one chord to the next. */
function parallels(chords) {
  const found = [];
  for (let i = 0; i + 1 < chords.length; i++) {
    const [a, b] = [voices(chords[i]), voices(chords[i + 1])];
    for (let x = 0; x < a.length; x++) {
      for (let y = x + 1; y < a.length; y++) {
        const [ia, ib] = [(a[y] - a[x]) % 12, (b[y] - b[x]) % 12];
        const moved = a[x] !== b[x] && a[y] !== b[y];
        if (moved && ia === ib && (ia === 0 || ia === 7)) found.push([i, x, y, ia === 7 ? 'fifths' : 'octaves']);
      }
    }
  }
  return found;
}

test('rules in order: both, jazz, classical, planing', () => {
  assert.deepEqual(VOICE_RULES.map((r) => r.id),
    ['common-tones', 'guide-tones', 'rootless', 'parallels', 'tendency-tones', 'doubling', 'planing']);
  assert.deepEqual(VOICE_RULES.map((r) => r.tradition),
    ['both', 'jazz', 'jazz', 'classical', 'classical', 'classical', 'planing']);
});

test('every rule has a rule line, a why, an after, and two or more known sources', () => {
  for (const r of VOICE_RULES) {
    assert.ok(r.rule && r.why && r.after, r.id);
    assert.ok(r.sources.length >= 2, r.id);
    for (const id of r.sources) assert.ok(known.has(id), `${r.id}: ${id}`);
  }
});

test('every hand-written voicing is ascending, four voices or fewer above the bass, and only uses its chord’s notes', () => {
  for (const r of VOICE_RULES) {
    for (const ex of [r.before, r.after].filter(Boolean)) {
      assert.ok(ex.label, r.id);
      for (const c of ex.chords) {
        const chord = parseChord(c.symbol);
        assert.ok(!chord.error, `${r.id}: ${c.symbol}`);
        const pcs = new Set(chordNotes(chord).map(pc));
        assert.ok(c.midis.length >= 2 && c.midis.length <= 4, `${r.id} ${c.symbol}`);
        assert.deepEqual(c.midis, [...c.midis].sort((m, n) => m - n), `${r.id} ${c.symbol} ascending`);
        assert.ok(c.midis[0] > 36 + pc(chord.bass), `${r.id} ${c.symbol} above the bass`);
        for (const m of c.midis) assert.ok(pcs.has(m % 12), `${r.id} ${c.symbol}: ${m}`);
      }
    }
  }
});

test('a "before" with a fault says which voices are at fault', () => {
  for (const r of VOICE_RULES.filter((x) => x.before)) assert.ok(r.before.fault?.length > 10, r.id);
});

test('the parallels "before" really has parallel fifths and octaves; its "after" has none', () => {
  const r = rule('parallels');
  const kinds = parallels(r.before.chords).map((p) => p[3]);
  assert.ok(kinds.includes('fifths') && kinds.includes('octaves'), JSON.stringify(kinds));
  assert.deepEqual(parallels(r.after.chords), []);
});

test('no other classical example, before or after, hides parallels it doesn’t name', () => {
  for (const r of VOICE_RULES.filter((x) => x.tradition === 'classical' && x.id !== 'parallels')) {
    for (const ex of [r.before, r.after].filter(Boolean)) assert.deepEqual(parallels(ex.chords), [], `${r.id} ${ex.label}`);
  }
  assert.deepEqual(parallels(rule('common-tones').after.chords), []);
});

test('tendency tones: the leading tone is in the soprano; after, it rises to the tonic and the 7th falls; before, it doesn’t reach C', () => {
  const r = rule('tendency-tones');
  const [g7b, cb] = r.before.chords.map(voices);
  const [g7a, ca] = r.after.chords.map(voices);
  assert.equal(g7a.at(-1) % 12, 11, 'B is the soprano');
  assert.equal(g7b.at(-1) % 12, 11, 'B is the soprano before, too');
  assert.equal(ca.at(-1) - g7a.at(-1), 1, 'B rises a half step to C');
  const sev = g7a.findIndex((m) => m % 12 === 5);
  assert.ok(g7a[sev] - ca[sev] >= 1 && g7a[sev] - ca[sev] <= 2, 'F falls by step');
  assert.notEqual(cb.at(-1) % 12, 0, 'before: the soprano does not reach C');
  // In an inner voice the leading tone may drop a third (Hutchinson §27.3, "free" resolution): the text says so.
  assert.match(r.rule, /soprano/);
  assert.match(r.why, /inner voice/);
  assert.match(r.why, /free/);
  assert.ok(r.sources.includes('hutchinson-v7-i'));
});

test('common tones: after, the shared note holds in the same voice and the rest move by step', () => {
  const [a, b] = rule('common-tones').after.chords.map((c) => c.midis);
  const shared = a.filter((m, i) => b[i] === m);
  assert.ok(shared.length >= 1);
  for (let i = 0; i < a.length; i++) assert.ok(Math.abs(b[i] - a[i]) <= 2, `voice ${i} moves ${b[i] - a[i]}`);
});

test('guide tones and rootless: every upper voice moves by a step at most', () => {
  for (const id of ['guide-tones', 'rootless']) {
    const ch = rule(id).after.chords.map((c) => c.midis);
    for (let i = 0; i + 1 < ch.length; i++) ch[i].forEach((m, v) => assert.ok(Math.abs(ch[i + 1][v] - m) <= 2, `${id} ${i}:${v}`));
  }
});

test('doubling: every root-position triad in the example doubles its root', () => {
  for (const c of rule('doubling').after.chords) {
    const root = pc(parseChord(c.symbol).root);
    assert.ok(c.midis.some((m) => m % 12 === root), c.symbol);
  }
  assert.match(rule('doubling').why, /differ/);
});

test('planing: every voice keeps its interval, and the parallel fifths are there on purpose', () => {
  const ch = rule('planing').after.chords.map(voices);
  for (let i = 0; i + 1 < ch.length; i++) {
    const shift = ch[i + 1][0] - ch[i][0];
    assert.ok(ch[i].every((m, v) => ch[i + 1][v] - m === shift));
  }
  assert.ok(parallels(rule('planing').after.chords).some((p) => p[3] === 'fifths'));
});

// ---------- Final review fixes (part C) ----------
test('rootless: from ii to V exactly one note moves, and the rule says so without overclaiming', () => {
  const [ii, v] = rule('rootless').after.chords.map((c) => c.midis);
  assert.equal(ii.filter((m, i) => v[i] !== m).length, 1);
  assert.doesNotMatch(rule('rootless').rule, /only a note or two/);
  assert.match(rule('rootless').rule, /from ii to V only one moves/);
});

test('common tones: "both traditions" has a jazz source as well as classical ones', () => {
  const s = rule('common-tones').sources;
  assert.ok(s.some((id) => ['keller-rootless', 'hutchinson-jazz-voicings'].includes(id)));
  assert.ok(s.some((id) => ['hutchinson-doubling', 'rwu-part-writing', 'harmony-musicianship-common-tone'].includes(id)));
});

test('common tones: the before names every fault it has (spacing over an octave, outer voices leaping into a 5th)', () => {
  const r = rule('common-tones');
  const [, f] = r.before.chords.map(voices);
  assert.ok(f[3] - f[2] > 12, 'alto to soprano is over an octave');
  assert.match(r.before.fault, /more than an octave/);
  assert.match(r.before.fault, /5th/);
});

test('guide tones: the half-step claim is limited to a major ii–V–I', () => {
  assert.match(rule('guide-tones').why, /major ii–V–I/);
});

test('doubling: Hutchinson’s exception for the deceptive progression is named', () => {
  assert.match(rule('doubling').why, /deceptive/);
});

test('rootless rule: a second example puts the roots back, D–9, G13, C△13 (David, 2026-12-14)', () => {
  const ex = rule('rootless').also;
  assert.equal(ex.length, 1);
  const [one] = ex;
  assert.deepEqual(one.chords.map((c) => c.symbol), ['Dm9', 'G13', 'Cmaj13']);
  // D F A C E, G F A B E, C E A B E: the bass plays each root; these are the notes above it.
  assert.deepEqual(one.chords.map((c) => c.midis), [[53, 57, 60, 64], [53, 57, 59, 64], [52, 57, 59, 64]]);
  for (const c of one.chords) assert.equal(c.midis.length, 4);
  // One upper note moves at each change, by a step.
  const m = one.chords.map((c) => c.midis);
  for (let i = 0; i + 1 < m.length; i++) {
    const moved = m[i].map((n, v) => m[i + 1][v] - n).filter((d) => d !== 0);
    assert.equal(moved.length, 1, `change ${i}`);
    assert.ok(Math.abs(moved[0]) <= 2);
  }
  // Every note belongs to its chord.
  for (const c of one.chords) {
    const tones = new Set(chordNotes(parseChord(c.symbol)).map(pc));
    for (const n of c.midis) assert.ok(tones.has(n % 12), `${c.symbol} ${n}`);
  }
  assert.match(one.description, /F slips down to E/);
});
