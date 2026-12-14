// "How to use it": one card per playing situation, shown in Learn's "Why use
// it" chapter. All wording is original (David Petry, all rights reserved; see
// LICENSE). `ideas[i]` marks step i as a practice suggestion rather than a
// claim; every claim rests on the card's sources (docs/theory-sources.md).
// Where Russell and common jazz teaching part ways, `differ` says both.
const card = (c) => Object.freeze({ differ: null, example: null, ...c });

export const HOWTO = Object.freeze([
  card({
    id: 'vamp',
    title: 'One chord for a while',
    when: 'The band sits on one chord for many bars: a vamp, a modal tune, a long ending.',
    how: [
      'Under Sound settings, set Drone on to Lydian tonic, then press Drone: the chord’s Lydian tonic hums underneath.',
      'Start on the top scale in the list, the most ingoing one.',
      'Every few bars, move one row down and listen to the pull grow.',
      'Come back to the top row to land.',
    ],
    ideas: [true, false, true, true],
    example: {
      label: 'Four bars of D minor 7',
      description: 'One chord, held. Play along on the keyboard and try a different scale row each time.',
      bpm: 80,
      chords: [{ symbol: 'Dm7', beats: 16 }],
    },
    tryChord: 'Dm7',
    sources: ['mcclimon', 'french-2018'],
  }),
  card({
    id: 'two-five-one',
    title: 'A ii–V–I as one sound',
    when: 'A ii–V–I flies past in two bars, and changing scale on every chord feels like a scramble.',
    how: [
      'D minor 7 and G7 both sit in F Lydian, so one scale covers both chords.',
      'Play that one scale across the D minor 7 and the G7.',
      'As C major 7 arrives, land on one of its chord tones.',
    ],
    ideas: [false, true, true],
    differ: 'Jazz textbooks usually give each chord its own scale here: D Dorian over D minor 7, G Mixolydian over G7. Russell hears one F Lydian across both. Spell them out and all three are the same seven notes, started from different places, so the two views agree on the notes and differ on where they hear home.',
    example: {
      label: 'ii–V–I in C',
      description: 'D minor 7 and G7 for a bar each, then C major 7 for two.',
      bpm: 80,
      chords: [{ symbol: 'Dm7', beats: 4 }, { symbol: 'G7', beats: 4 }, { symbol: 'Cmaj7', beats: 8 }],
    },
    tryChord: 'Dm7',
    sources: ['italianpiano', 'cafesaxophone', 'hutchinson-chord-scale', 'mcclimon', 'wikipedia-chord-scale'],
  }),
  card({
    id: 'major-seven',
    title: 'Major 7: Lydian or major?',
    when: 'A major 7 chord, and you’re choosing which fourth to play over it: F or F♯ over C.',
    how: [
      'Play C major, then C Lydian, over C major 7 and listen to the fourth.',
      'When the chord itself has a sharp 11 (C major 7 ♯11), Lydian is the scale that holds every chord tone.',
    ],
    ideas: [true, false],
    differ: 'Russell makes Lydian the home of every major chord. Jazz textbooks list either the major scale or Lydian for a plain major 7, and Lydian when the chord has a sharp 11.',
    example: {
      label: 'Major 7, then major 7 sharp 11',
      description: 'C major 7, then the same chord with F♯ added.',
      bpm: 72,
      chords: [{ symbol: 'Cmaj7', beats: 4 }, { symbol: 'Cmaj7#11', beats: 4 }],
    },
    tryChord: 'Cmaj7',
    sources: ['italianpiano', 'wikipedia-chord-scale', 'hutchinson-chord-scale', 'wikipedia-lydian-chord'],
  }),
  card({
    id: 'dominant',
    title: 'Dominant 7: pick a colour',
    when: 'A dominant 7 chord, where you want anything from bluesy to bright.',
    how: [
      'In Practice, scale rows marked ● hold every note of the chord; rows marked ◐ change one or more, and say which.',
      'A plain C7 sits in the Lydian scale a whole step down: B♭ Lydian.',
      'For C7 with a sharp 11, use the Lydian Flat Seventh scale on C.',
    ],
    ideas: [false, false, false],
    differ: 'Jazz textbooks call that last scale Lydian dominant: the same notes under another name. For an augmented C7 (C7♯5), Russell’s home is E Lydian Augmented, a major third up, while textbooks reach for the whole-tone scale.',
    example: {
      label: 'C7, then C7 sharp 11',
      description: 'The same dominant twice, the second time with F♯ added.',
      bpm: 72,
      chords: [{ symbol: 'C7', beats: 4 }, { symbol: 'C7#11', beats: 4 }],
    },
    tryChord: 'C7',
    sources: ['italianpiano', 'cafesaxophone', 'french-lydian-dominant', 'hutchinson-chord-scale', 'wikipedia-chord-scale'],
  }),
  card({
    id: 'minor-seven',
    title: 'Minor 7: Dorian, or not?',
    when: 'A minor 7 chord, and you’re not sure whether its sixth should be raised or lowered.',
    how: [
      'Russell’s answer: the Lydian scale a minor third up. For C minor 7 that’s E♭ Lydian, the same notes as C Dorian.',
      'Now look at the key. If the chord is the key’s ii, Dorian fits; if it’s the key’s vi, natural minor keeps to the key’s own notes.',
      'Play both over the chord and choose by ear.',
    ],
    ideas: [false, false, true],
    differ: 'Russell names one home for every minor 7. Jazz textbooks give Dorian or natural minor and let the key decide, which is a horizontal choice: it looks at the whole passage, not just the chord.',
    example: {
      label: 'C minor 7 and its Lydian home',
      description: 'C minor 7, then E♭ major 7, then C minor 7 again: all three from the same seven notes.',
      bpm: 72,
      chords: [{ symbol: 'Cm7', beats: 4 }, { symbol: 'Ebmaj7', beats: 4 }, { symbol: 'Cm7', beats: 4 }],
    },
    tryChord: 'Cm7',
    sources: ['italianpiano', 'wikipedia-mode', 'hutchinson-chord-scale', 'mcclimon'],
  }),
  card({
    id: 'comping',
    title: 'Comping under a soloist',
    when: 'You’re playing chords behind someone else’s solo.',
    how: [
      'Pick a voicing from the Voicings list in Practice.',
      'Keep the notes two chords share where they are, and move the others the shortest way.',
      'Try the move in Into a next chord, and keep the one you like best.',
      'Stay ingoing while the soloist goes outgoing, so you frame them rather than chase them.',
    ],
    ideas: [true, false, true, true],
    tryChord: 'Dm7',
    sources: ['harmony-musicianship-common-tone', 'rwu-part-writing'],
  }),
  card({
    id: 'writing',
    title: 'Writing or reharmonising',
    when: 'You’re writing a tune, or looking for fresh chords under an old one.',
    how: [
      'Chords that share a Lydian tonic lean toward the same centre, so one can often stand in for another.',
      'Hold one note in the bass while the chords above it move: a pedal point. The centre stays put while the colours change.',
    ],
    ideas: [true, false],
    example: {
      label: 'A pedal under moving chords',
      description: 'C stays in the bass while C major 7 moves to D major over C and back.',
      bpm: 72,
      chords: [{ symbol: 'Cmaj7', beats: 4 }, { symbol: 'D/C', beats: 4 }, { symbol: 'Cmaj7', beats: 4 }],
    },
    tryChord: 'Cmaj7',
    sources: ['italianpiano', 'cafesaxophone', 'wikipedia-pedal-point', 'puget-sound-pedal'],
  }),
  card({
    id: 'ear',
    title: 'Training your ear with the drone',
    when: 'You want to hear gravity, not just read about it.',
    how: [
      'Under Sound settings, set Drone on to Lydian tonic, then press Drone.',
      'Walk the Gravity view’s tones in order: each one sits a little further from home.',
      'Say out loud how far each one feels before you look at its rank.',
      'Sing a tone before you play it, then check.',
    ],
    ideas: [true, false, true, true],
    tryChord: 'Cmaj7',
    sources: ['french-2018', 'mcclimon'],
  }),
]);
