// Learn's voice-leading rules, jazz and classical side by side, with planing
// as its own effect. All wording is original (David Petry, all rights
// reserved; see LICENSE); every rule cites its sources (docs/theory-sources.md).
// Examples are hand-written voicings: `midis` are the voices above the bass,
// low to high; the bass is the chord's own bass note, played in octave 2.
// A rule with `rootSwitch` plays rootless until the player adds the root.
// A "before" with a fault names the voices at fault in `fault`; `also` holds
// any further examples, shown after the "after".
const rule = (r) => Object.freeze({ before: null, also: [], rootSwitch: false, ...r });
const ch = (symbol, ...midis) => Object.freeze({ symbol, beats: 4, midis });

export const VOICE_RULES = Object.freeze([
  rule({
    id: 'common-tones',
    tradition: 'both',
    rule: 'Keep the notes two chords share, and move the other voices by step where you can.',
    why: 'Held notes tie the chords together and small steps keep every line easy to sing. Jazz and classical teaching both start here.',
    before: {
      label: 'Before: the shared note doesn’t hold',
      fault: 'Nothing holds: the alto leaves C, and the soprano leaps up a 6th to find it. That leaves more than an octave between alto and soprano, and the outer voices leap together into a 5th.',
      chords: [ch('C', 55, 60, 64), ch('F', 53, 57, 72)],
    },
    after: {
      label: 'After: C holds, the rest step',
      chords: [ch('C', 55, 60, 64), ch('F', 57, 60, 65)],
    },
    sources: ['hutchinson-doubling', 'harmony-musicianship-common-tone', 'rwu-part-writing', 'keller-rootless', 'hutchinson-jazz-voicings'],
  }),
  rule({
    id: 'guide-tones',
    tradition: 'jazz',
    rule: 'Steer with the guide tones: each chord’s 3rd and 7th move by step or hold.',
    why: 'Those two notes spell the chord’s quality. Through a major ii–V–I one of them slips down a half step at each change while the other holds.',
    before: {
      label: 'Before: root-position blocks',
      fault: 'Every chord sits in root position, so all four notes leap a 4th or more at each change.',
      chords: [ch('Dm7', 50, 53, 57, 60), ch('G7', 55, 59, 62, 65), ch('Cmaj7', 60, 64, 67, 71)],
    },
    after: {
      label: 'After: 3rds and 7ths only',
      chords: [ch('Dm7', 53, 60), ch('G7', 53, 59), ch('Cmaj7', 52, 59)],
    },
    sources: ['hutchinson-jazz-voicings', 'keller-rootless'],
  }),
  rule({
    id: 'rootless',
    tradition: 'jazz',
    rule: 'Leave the root to the bass and keep the hand in one place: in rootless voicings each note moves a step at most, and from ii to V only one moves.',
    why: 'From D minor 9 to G13 just one note moves, the 7th falling to G’s 3rd. Into C major 9 the others step down while B holds.',
    rootSwitch: true,
    after: {
      label: 'Rootless ii–V–I: D–9, G13, CΔ9',
      chords: [ch('Dm9', 53, 57, 60, 64), ch('G13', 53, 57, 59, 64), ch('Cmaj9', 52, 55, 59, 62)],
    },
    also: [{
      label: 'Into CΔ13 instead: D–9, G13, CΔ13',
      description: 'The same hand, then CΔ13: F A C E, F A B E, E A B E, with D, G and C in the bass when the root is on. One note moves at each change. Into G13, C falls to B; into CΔ13, F slips down to E while A, B and E hold.',
      chords: [ch('Dm9', 53, 57, 60, 64), ch('G13', 53, 57, 59, 64), ch('Cmaj13', 52, 57, 59, 64)],
    }],
    sources: ['keller-rootless', 'tjps-rootless'],
  }),
  rule({
    id: 'parallels',
    tradition: 'classical',
    rule: 'Avoid parallel fifths and octaves between any two voices.',
    why: 'Classical teaching hears two voices moving together in perfect fifths or octaves as one voice, so the parts lose their independence. Parallel 3rds and 6ths are fine.',
    before: {
      label: 'Before: everyone climbs together',
      fault: 'Bass and tenor move in parallel fifths (C–G to D–A); bass and alto move in parallel octaves (C–C to D–D).',
      chords: [ch('C', 55, 60, 64), ch('Dm', 57, 62, 65)],
    },
    after: {
      label: 'After: the upper voices fall as the bass rises',
      chords: [ch('C', 55, 60, 64), ch('Dm', 53, 57, 62)],
    },
    sources: ['hutchinson-parallels', 'sfcm-four-part'],
  }),
  rule({
    id: 'tendency-tones',
    tradition: 'classical',
    rule: 'Resolve the tendency tones: in the soprano the leading tone rises to the tonic, and a chord’s 7th falls by step.',
    why: 'In G7 to C, B leans up to C and F leans down to E. In an inner voice, Hutchinson also allows the leading tone to drop a 3rd to G, a “free” resolution; in the soprano it rises.',
    before: {
      label: 'Before: the leading tone leaps away',
      fault: 'B, the leading tone in the soprano, leaps up to E instead of rising to C, so the 3rd, E, ends up doubled.',
      chords: [ch('G7', 55, 65, 71), ch('C', 55, 64, 76)],
    },
    after: {
      label: 'After: B rises, F falls',
      chords: [ch('G7', 55, 65, 71), ch('C', 55, 64, 72)],
    },
    sources: ['geneseo-dominant-seventh', 'harmony-musicianship-lt7', 'sfcm-four-part', 'hutchinson-v7-i'],
  }),
  rule({
    id: 'doubling',
    tradition: 'classical',
    rule: 'In a root-position triad, double the root.',
    why: 'Four voices and three notes means one note sounds twice. Hutchinson states it as a rule for exercises, with an exception for the deceptive progression; the San Francisco Conservatory’s notes call it the best default rather than a law, and say never to double the leading tone or a 7th. The sources differ on how strict it is.',
    after: {
      label: 'C, F and C, each with its root doubled',
      chords: [ch('C', 55, 60, 64), ch('F', 57, 60, 65), ch('C', 55, 60, 64)],
    },
    sources: ['hutchinson-doubling', 'sfcm-four-part'],
  }),
  rule({
    id: 'planing',
    tradition: 'planing',
    rule: 'Slide the whole shape in parallel, on purpose.',
    why: 'Impressionist composers such as Debussy moved chords as blocks, every voice keeping its interval, parallel fifths and all. It is heard as colour rather than as separate lines: the classical rule broken on purpose.',
    after: {
      label: 'F, G and A major 7, one shape',
      chords: [ch('Fmaj7', 57, 60, 64), ch('Gmaj7', 59, 62, 66), ch('Amaj7', 61, 64, 68)],
    },
    sources: ['hutchinson-planing', 'learnmusictheory-planing'],
  }),
]);
