// Learn's Exercises chapter: drills a player can do in the app. All wording is
// original (David Petry, all rights reserved; see LICENSE). Every exercise is
// a practice idea, not a rule; its sources back the theory it practises
// (docs/theory-sources.md).
const exercise = (x) => Object.freeze({ example: null, tryChord: null, tryView: null, ...x });

export const EXERCISES = Object.freeze([
  exercise({
    id: 'drone-ladder',
    title: 'Climb the gravity ladder',
    goal: 'Hear how far each of the twelve tones sits from home.',
    steps: [
      'Open Gravity and pick C as the Lydian tonic.',
      'Tab to the circle and walk the order with the arrow keys, pressing Enter to hear each tone against the tonic.',
      'Sing each tone before you press Enter, then check yourself.',
      'Note the first tone that starts to lean away from home, and say where it sits in the order.',
    ],
    listen: 'The first tones melt into the tonic; the later ones rub against it and want to move.',
    tryView: 'gravity',
    sources: ['french-2018', 'mcclimon'],
  }),
  exercise({
    id: 'scale-walk',
    title: 'One scale per chorus',
    goal: 'Feel the dial from ingoing to outgoing over a single chord.',
    steps: [
      'Load D minor 7 in Practice. Under Sound settings, set Stop after to 8 bars, so the loop lasts the whole walk, then stops on its own.',
      'Press Chord loop and play the top scale in the list, the most ingoing one, for a few times round.',
      'Every few times round, move one row down the list.',
      'Then climb back up, one row at a time, and finish on the top row.',
    ],
    listen: 'The pull grows with every row down, and eases again as you climb back up.',
    tryChord: 'Dm7',
    example: {
      label: 'Four bars of D minor 7',
      description: 'One chord, held, to walk the scale list over.',
      bpm: 80,
      chords: [{ symbol: 'Dm7', beats: 16 }],
    },
    sources: ['mcclimon', 'french-2018'],
  }),
  exercise({
    id: 'one-sound-251',
    title: 'One sound across a ii–V',
    goal: 'Play one scale across two chords and land cleanly on the third.',
    steps: [
      'D minor 7 and G7 share one home, F Lydian, so its seven notes fit both chords.',
      'Play the example and improvise with those seven notes over the D minor 7 and the G7.',
      'When C major 7 arrives, land on E, its 3rd.',
      'Next time, aim for the landing from a step above, then from a step below.',
    ],
    listen: 'The line flows across the first two chords without a seam, and the landing sounds like arriving.',
    tryChord: 'Dm7',
    example: {
      label: 'ii–V–I in C',
      description: 'D minor 7 and G7 for a bar each, then two bars of C major 7 to land on.',
      bpm: 84,
      chords: [{ symbol: 'Dm7', beats: 4 }, { symbol: 'G7', beats: 4 }, { symbol: 'Cmaj7', beats: 8 }],
    },
    sources: ['hutchinson-chord-scale', 'mcclimon', 'italianpiano'],
  }),
  exercise({
    id: 'guide-tones',
    title: 'Guide tones only',
    goal: 'Hear the two notes that steer a ii–V–I: each chord’s 3rd and 7th.',
    steps: [
      'Turn on Show notation and play the example, watching the staff.',
      'Play the roots with your left hand and only the 3rd and 7th with your right: F and C over D, B and F over G, E and B over C.',
      'At each change, say which of the two notes moves and which one stays.',
      'Take the same moves round the circle of fifths in another key.',
    ],
    listen: 'At each change one note slips down a half step while the other holds still.',
    tryChord: 'G7',
    example: {
      label: 'ii–V–I in C, slowly',
      description: 'D minor 7, G7 and C major 7, two bars each. Watch the 3rds and 7ths on the staff.',
      bpm: 72,
      chords: [{ symbol: 'Dm7', beats: 8 }, { symbol: 'G7', beats: 8 }, { symbol: 'Cmaj7', beats: 8 }],
    },
    sources: ['hutchinson-jazz-voicings', 'keller-rootless'],
  }),
  exercise({
    id: 'voicing-into',
    title: 'Two ways into the next chord',
    goal: 'Compare holding shared notes with sliding the whole shape.',
    steps: [
      'Load G7 in Practice and open Voicings.',
      'Under Into a next chord, type C7 as the Next chord and press Enter. Keeping the same chord type lets Same shape slide every voice.',
      'Play the Smooth lead, then the Same shape lead.',
      'Turn on Show notation and count, on each staff, how many notes stay put and how many move.',
    ],
    listen: 'Smooth keeps the shared notes still and nudges the rest; Same shape moves every voice together.',
    tryChord: 'G7',
    sources: ['harmony-musicianship-common-tone', 'rwu-part-writing', 'hutchinson-planing', 'learnmusictheory-planing'],
  }),
]);
