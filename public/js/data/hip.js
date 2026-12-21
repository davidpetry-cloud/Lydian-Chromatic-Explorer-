// Learn: Hip voicings, heard through gravity. All wording and every example
// are original (David Petry, all rights reserved; see LICENSE): voicings
// written in each manner over generic progressions, not transcriptions.
// Each example is read from the notes played (theory/voicing-reading.js);
// `reach` is the largest rank the card's examples compute, and a test checks
// it. Cards run in order of reach. Every claim carries an APA 7 in-text
// citation; every pianist named has two sources (docs/theory-sources.md,
// "Hip voicings"). Spec: docs/superpowers/specs/2026-12-20-hip-voicings-design.md.
const ch = (symbol, beats, midis, display) => Object.freeze({ symbol, beats, midis, ...(display ? { display } : {}) });
const example = (e) => Object.freeze({ readFromNotes: true, bpm: 72, ...e });
const card = (c) => Object.freeze({ chapter: 'hip', tradition: 'russell', try: 'practice', ideas: [], pianists: [], ...c });

export const HIP_SOURCE_IDS = Object.freeze(['pellegrin-2023', 'satterthwaite-2020', 'linna-2019', 'colligan-fourths', 'siskind-2022', 'hutchinson-quartal', 'hutchinson-polychords', 'wikipedia-so-what-chord', 'wikipedia-bill-evans', 'wikipedia-suspended-chord', 'wikipedia-maiden-voyage', 'wikipedia-upper-structure']);

const INSIDE = 'Every note here sits within rank 7, inside the Lydian scale of its tonic: in Russell’s terms, an ingoing sound (Russell, 2001).';

export const HIP = Object.freeze([
  card({
    id: 'fourths',
    title: 'Fourths',
    paragraphs: [
      'Stack the notes a 4th apart instead of a 3rd and you have quartal harmony (Hutchinson, n.d.-c); jazz pianists call these fourth voicings (Colligan, n.d.). With no 3rd to name it, a stack of fourths is vague about its root, so one shape can sit over several basses (“So What Chord,” n.d.).',
      'McCoy Tyner’s name is close to synonymous with the sound (Colligan, n.d.), though both studies of his playing say the label is too narrow: he was just as much a bebop and dominant-chord player (Satterthwaite, 2020, p. 1) (Linna, 2019). His fourths were an early influence on Chick Corea (“So What Chord,” n.d.).',
    ],
    credit: 'In the manner of McCoy Tyner and Chick Corea. The examples are original, written for this app, not transcriptions of their playing.',
    pianists: [
      { name: 'McCoy Tyner', sources: ['satterthwaite-2020', 'linna-2019', 'colligan-fourths'] },
      { name: 'Chick Corea', sources: ['colligan-fourths', 'wikipedia-so-what-chord'] },
    ],
    examples: [
      example({
        label: 'Fourths on D–7',
        description: 'E, A, D and G over a D bass: three perfect 4ths, with no 3rd or 7th on top to pin the chord down.',
        chords: [ch('Dm7', 8, [52, 57, 62, 67])],
      }),
      example({
        label: 'The shape climbing the scale over a D–7 vamp',
        description: 'The same stack moved up through the notes of D Dorian, one step at a time, while the bass holds D. Two of the stacks hold a tritone (F to B), and that is the colour.',
        chords: [ch('Dm7', 4, [52, 57, 62, 67]), ch('Dm7', 4, [53, 59, 64, 69]), ch('Dm7', 4, [55, 60, 65, 71]), ch('Dm7', 4, [57, 62, 67, 72])],
      }),
      example({
        label: 'A ii–V–I in C, in fourths',
        description: 'D–7, then G13 voiced F, B, E, A, then C6/9 voiced E, A, D, G. Each chord keeps the fourths shape and moves as little as it can.',
        chords: [ch('Dm7', 4, [52, 57, 62, 67]), ch('G13', 4, [53, 59, 64, 69]), ch('C69', 8, [52, 57, 62, 67], 'C6/9')],
      }),
    ],
    reach: 7,
    tieIn: `Read from the notes played, the D–7 stacks sit on F, the Lydian tonic a minor 3rd above D, and climb no further than rank 7. ${INSIDE}`,
    ideas: [
      'Over a long D–7, move the stack up and down the scale and let the melody choose which one you land on.',
      'Try the same stack over G7sus4: the notes are the same, the bass makes it a different chord.',
    ],
    sources: ['hutchinson-quartal', 'colligan-fourths', 'satterthwaite-2020', 'linna-2019', 'wikipedia-so-what-chord', 'russell-2001'],
  }),
  card({
    id: 'so-what',
    title: 'The So What chord',
    paragraphs: [
      'Three perfect 4ths with a major 3rd on top: five notes that work as a minor 11th chord (“So What Chord,” n.d.). Bill Evans played it on Miles Davis’s “So What” (“So What Chord,” n.d.), and Mark Levine’s name for it comes from that tune (“Bill Evans,” n.d.).',
      'Because it has no 3rd at the bottom, the same five notes fit several chords; move it to another bass and it changes meaning (“So What Chord,” n.d.).',
    ],
    credit: 'In the manner of Bill Evans. The examples are original, written for this app, not transcriptions of his playing.',
    pianists: [{ name: 'Bill Evans', sources: ['wikipedia-so-what-chord', 'wikipedia-bill-evans'] }],
    examples: [
      example({
        label: 'The shape on D–7, then a step up',
        description: 'D, G, C, F and A over a D bass, then the same shape built from E (E, A, D, G, B), still over D.',
        chords: [ch('Dm11', 4, [50, 55, 60, 65, 69], 'D–11'), ch('Dm7', 4, [52, 57, 62, 67, 71], 'D–7')],
      }),
      example({
        label: 'The same notes over G',
        description: 'D, G, C, F and A again, now over a G bass: G9sus4, with C, the 4th, where the 3rd would be (Hutchinson, n.d.-d).',
        chords: [ch('G7sus4', 8, [50, 55, 60, 65, 69], 'G9sus4')],
      }),
    ],
    reach: 7,
    tieIn: `The same five notes read from F over a D bass and over a G bass: the bass changes the chord’s name, not its Lydian tonic. Moved up a step to E over D, the shape’s top note B is rank 7 from F: the ♯4, the last tone of the Lydian scale. ${INSIDE}`,
    ideas: [
      'Play the shape on D, then on E, over a held D bass, and listen to the B appear.',
      'Over G7sus4 and FΔ7, look for the So What shape that fits each one.',
    ],
    sources: ['wikipedia-so-what-chord', 'wikipedia-bill-evans', 'hutchinson-sus', 'russell-2001'],
  }),
  card({
    id: 'sus-triad',
    title: 'Sus chords from a triad',
    paragraphs: [
      'Put a major triad a whole step below the bass on top and you get a sus chord: F over G is G9sus4, with C (the 4th) where the 3rd would be (Hutchinson, n.d.-d). Jazz writers read slash chords like this as suspended chords (“Maiden Voyage,” n.d.).',
      'Herbie Hancock described the main chord of his “Maiden Voyage” as a 7th chord with a suspended 4th (“Suspended Chord,” n.d.), and writers on jazz hear that tune as a run of sus chords (“Maiden Voyage,” n.d.).',
    ],
    credit: 'In the manner of Herbie Hancock. The examples are original, written for this app, not transcriptions of his playing.',
    pianists: [{ name: 'Herbie Hancock', sources: ['wikipedia-suspended-chord', 'wikipedia-maiden-voyage'] }],
    examples: [
      example({
        label: 'An F triad over G',
        description: 'F, A and C in the right hand, G in the bass: G9sus4 with no 3rd anywhere.',
        chords: [ch('G7sus4', 8, [53, 57, 60], 'F/G')],
      }),
      example({
        label: 'A sus vamp',
        description: 'F over G, then E♭ over F, then back: two sus chords a whole step apart, each a triad over its own bass.',
        chords: [ch('G7sus4', 4, [53, 57, 60], 'F/G'), ch('F7sus4', 4, [51, 55, 58], 'E♭/F'), ch('G7sus4', 8, [53, 57, 60], 'F/G')],
      }),
      example({
        label: 'The sus, then the 3rd',
        description: 'F over G, then G7 with its 3rd (B) in place of C, then CΔ9.',
        chords: [ch('G7sus4', 4, [53, 57, 60], 'F/G'), ch('G7', 4, [53, 59, 64], 'G13'), ch('Cmaj9', 8, [52, 59, 62], 'CΔ9')],
      }),
      example({
        label: 'The changes of “Maiden Voyage”',
        description: 'Hancock’s tune in short, a bar per chord: A–7/D and C–7/F from the A section, B♭–7/E♭ and the fourth chord from the bridge, then home to A–7/D (“Maiden Voyage,” n.d.). The first three are each a minor 7th over a bass a 5th below: sus chords. Sources differ on the fourth chord: the Real Book writes A♭–7/D♭, while Thomas Owens hears C♯–13, and the E in the recording supports him (“Maiden Voyage,” n.d.). This plays Owens’s reading. The voicings are original, not Hancock’s.',
        chords: [
          ch('D7sus4', 4, [57, 60, 64, 67], 'A–7/D'),
          ch('F7sus4', 4, [58, 60, 63, 67], 'C–7/F'),
          ch('Eb7sus4', 4, [56, 58, 61, 65], 'B♭–7/E♭'),
          ch('C#m9', 4, [52, 58, 59, 63, 68], 'C♯–13'),
          ch('D7sus4', 8, [57, 60, 64, 67], 'A–7/D'),
        ],
      }),
    ],
    reach: 7,
    tieIn: `Read from its notes, F over G is the F triad (ranks 1, 5 and 2) over a G at rank 3: the tonic’s own chord over another bass. “Maiden Voyage” does the same three times: each sus chord reads from the Lydian tonic a whole step below its bass (C under D, E♭ under F, D♭ under E♭). Only the B of G7 and the A♯ of C♯–13 reach rank 7. ${INSIDE}`,
    ideas: [
      'Over any 7sus4, play the major triad a whole step below the bass.',
      'Hold a sus chord for four bars before letting the 3rd in, and listen to how little changes in gravity.',
    ],
    sources: ['hutchinson-sus', 'wikipedia-maiden-voyage', 'wikipedia-suspended-chord', 'russell-2001'],
  }),
  card({
    id: 'rootless-ab',
    title: 'Rootless A and B voicings',
    paragraphs: [
      'Leave the root to the bass and the hand is free for colour: four notes in close position with the 3rd or the 7th at the bottom (Hutchinson, n.d.-a). The A form puts the 3rd at the bottom (3, 5, 7, 9); the B form puts the 7th there (7, 9, 3, 5). Through a ii–V, an A form into a B form moves only one finger (Keller, 2002).',
      'Bill Evans often left the root out of his chords, to the bass or to another beat (“Bill Evans,” n.d.), and in solo playing he often sounded the chord’s essential tones first and added the bass note after (Siskind, 2022, p. XVII). The Voice leading chapter’s rootless rule shows the idea before and after.',
    ],
    credit: 'In the manner of Bill Evans. The examples are original, written for this app, not transcriptions of his playing.',
    pianists: [{ name: 'Bill Evans', sources: ['wikipedia-bill-evans', 'siskind-2022'] }],
    examples: [
      example({
        label: 'ii–V–I starting with an A form',
        description: 'D–9 as F, A, C, E (A form), G13 as F, A, B, E (B form), CΔ9 as E, G, B, D (A form). The bass plays the roots.',
        chords: [ch('Dm9', 4, [53, 57, 60, 64], 'D–9'), ch('G13', 4, [53, 57, 59, 64]), ch('Cmaj9', 8, [52, 55, 59, 62], 'CΔ9')],
      }),
      example({
        label: 'ii–V–I starting with a B form',
        description: 'D–9 as C, E, F, A (B form), G13 as B, E, F, A (A form), CΔ9 as B, D, E, G (B form).',
        chords: [ch('Dm9', 4, [60, 64, 65, 69], 'D–9'), ch('G13', 4, [59, 64, 65, 69]), ch('Cmaj9', 8, [59, 62, 64, 67], 'CΔ9')],
      }),
    ],
    reach: 7,
    tieIn: `Leaving out the root changes which ranks the hand plays, not how far they reach: D–9 reads from F, and the furthest note in either form is G13’s B, rank 7. ${INSIDE}`,
    ideas: [
      'Play the same ii–V–I in both forms, then pick the one that sits nearer the melody.',
      'Take the bass out of the left hand entirely and comp the forms alone against a bass line.',
    ],
    sources: ['keller-rootless', 'hutchinson-jazz-voicings', 'wikipedia-bill-evans', 'siskind-2022', 'russell-2001'],
  }),
  card({
    id: 'triads-over',
    title: 'Triads over chords they don’t spell',
    paragraphs: [
      'A plain major triad over a bass or chord it doesn’t belong to makes two sounds at once, a polychord (Hutchinson, n.d.-b). In jazz the right hand can keep to triads while the harmony moves underneath, even stepping triads down a scale against the changes (Pellegrin, 2023, pp. 255–256).',
      'A G triad over an E♭ bass, for example, spells E♭Δ7♯5, a chord this app places in the Lydian Augmented scale.',
    ],
    credit: 'Not tied here to one pianist: the second source this would need was not found. Pellegrin (2023) studies it in a recorded improvisation. The examples are original, written for this app.',
    examples: [
      example({
        label: 'G over E♭',
        description: 'G, B and D over an E♭ bass: E♭Δ7♯5, a major triad a major 3rd above the bass.',
        chords: [ch('Ebmaj7#5', 8, [55, 59, 62], 'G/E♭')],
      }),
      example({
        label: 'Triads stepping down over a C bass',
        description: 'D, then C, then B♭ major triads, all over C. The first is C Lydian’s bright side, the last is a sus chord.',
        chords: [ch('C', 4, [62, 66, 69], 'D/C'), ch('C', 4, [60, 64, 67]), ch('C7sus4', 8, [58, 62, 65], 'B♭/C')],
      }),
      example({
        label: 'One group of notes over moving chords',
        description: 'G, C and D held in the right hand while the left plays guide tones, the 3rd and 7th of each chord: F and B♭ for G–7, E and B♭ for C7, E and A for FΔ7. The held notes stay; their meaning changes with each chord.',
        chords: [ch('Gm7', 4, [53, 55, 58, 60, 62], 'G–7'), ch('C7', 4, [52, 55, 58, 60, 62]), ch('Fmaj7', 8, [52, 55, 57, 60, 62], 'FΔ7')],
      }),
    ],
    reach: 8,
    tieIn: 'G over E♭ reaches rank 8 from E♭: the ♯5, the first step past the seven Lydian tones and the note that turns Lydian into Lydian Augmented (Russell, 2001). The held group shows the other side: the same three notes change rank only when the Lydian tonic moves.',
    ideas: [
      'Over a held bass note, try each major triad in turn and sort them by how far they reach.',
      'Keep three notes in the right hand through a ii–V–I and watch their ranks in the reading below each chord.',
    ],
    sources: ['pellegrin-2023', 'hutchinson-polychords', 'wikipedia-upper-structure', 'russell-2001'],
  }),
  card({
    id: 'upper-structure',
    title: 'Upper-structure triads',
    paragraphs: [
      'Over a dominant 7th, keep the 3rd and 7th in the left hand and put a triad on top: the triad supplies the tensions (“Upper Structure,” n.d.). It is a voicing approach developed by jazz pianists and arrangers (“Upper Structure,” n.d.): a polychord, two chords sounding at once (Hutchinson, n.d.-b).',
      'A D triad over C7 gives the 9th, ♯11 and 13th: C7♯11. An A♭ triad over C7 gives the ♯5, the root and the ♯9: C7alt, the altered dominant, which Russell lists as a 7th with ♯5 and ♯9 (Russell, 2001). Spelled by role, the ♯5 is G♯ and the ♯9 is D♯, the notes an A♭ triad would call A♭ and E♭.',
    ],
    credit: 'No single pianist: a shared technique. The examples are original, written for this app.',
    examples: [
      example({
        label: 'D over C7, then FΔ9',
        description: 'E and B♭ in the left hand, D, F♯ and A on top: C7♯11. Then FΔ9 as A, C, E, G.',
        chords: [ch('C7#11', 4, [52, 58, 62, 66, 69], 'D/C7'), ch('Fmaj9', 8, [57, 60, 64, 67], 'FΔ9')],
      }),
      example({
        label: 'A♭ over C7, then FΔ9',
        description: 'E and B♭ in the left hand, an A♭ triad on top, spelled as C7alt spells it: C (root), D♯ (♯9) and G♯ (♯5). Then FΔ9 as A, C, E, G.',
        chords: [ch('C7alt', 4, [52, 58, 60, 63, 68]), ch('Fmaj9', 8, [57, 60, 64, 67], 'FΔ9')],
      }),
    ],
    reach: 10,
    tieIn: 'Read from its notes, D over C7 sits on C in the Lydian Flat Seventh scale, and its B♭ reaches rank 10: further from home than any note in the cards before it, though still a note of its parent scale (Russell, 2001). A♭ over C7 reads from E, Lydian Augmented, and its bass C is rank 8.',
    ideas: [
      'Over one C7, alternate D on top and A♭ on top, and listen to the distance change.',
      'Add the 13th, A, above the A♭ triad. Calling the A♭ the ♯5 (G♯) rather than the ♭13 leaves the name 13 free for it.',
      'Play the upper structure alone, with no left hand, and hear which chord the triad suggests by itself.',
    ],
    sources: ['wikipedia-upper-structure', 'hutchinson-polychords', 'russell-2001'],
  }),
]);
