// The Learn tab: a short course on tonal gravity for players, in chapters.
// All wording is original (David Petry, all rights reserved; see LICENSE).
// Each section names its tradition, Russell's Lydian Chromatic Concept,
// classical voice leading, or both, and cites the sources in sources.js.
// "Ideas" are practice suggestions, not rules from either tradition.
import { HIP } from './hip.js';

const section = (s) => Object.freeze({ ideas: [], try: null, ...s });

// Chapters render in this order; a chapter with no sections yet is skipped.
export const CHAPTERS = Object.freeze([
  { id: 'concept', title: 'What it is' },
  { id: 'theory', title: 'The theory' },
  { id: 'purpose', title: 'Why use it' },
  { id: 'exercises', title: 'Exercises' },
  { id: 'tension', title: 'Tension and release' },
  { id: 'voice-leading', title: 'Voice leading' },
  { id: 'hip', title: 'Hip voicings' },
].map((c) => Object.freeze(c)));

export const LEARN = Object.freeze([
  section({
    id: 'what-it-is',
    chapter: 'concept',
    title: 'A theory of home',
    tradition: 'russell',
    paragraphs: [
      'George Russell’s Lydian Chromatic Concept of Tonal Organization is a theory of tonal gravity: the pull every note feels toward a home tone. It first came out in 1953, and Russell kept reworking it for decades; the fourth edition appeared in 2001.',
      'Most theory books build home from the major scale. Russell builds it from Lydian. Stack perfect fifths up from C (C, G, D, A, E, B, F♯) and those seven tones are the C Lydian scale. To Russell that stack is the most settled sound there is, so a C major chord lives most naturally in C Lydian, where many teachers would reach for C major.',
      'His habit of pairing every chord with a scale grew into what jazz teachers now call chord–scale theory, the backbone of many jazz method books. This app follows Russell’s own version, and says so wherever the two part ways.',
    ],
    try: 'gravity',
    sources: ['wikipedia-lcc', 'french-2018', 'mcclimon', 'wikipedia-chord-scale', 'italianpiano', 'russell-2001'],
  }),
  section({
    id: 'home-away',
    chapter: 'theory',
    title: 'Home and away',
    tradition: 'russell',
    paragraphs: [
      'Every tone feels some pull toward a centre, the way a room has a front door. George Russell called that pull tonal gravity. The nearest seven tones stack in perfect fifths up from home, each a little further out; the last five follow Russell’s own order, ending with the flat second. The Gravity view shows the whole ladder.',
      'Near tones blend into home. Far tones lean away and ask for an answer. You can hear the distance before you can name it, so start by listening.',
    ],
    example: {
      label: 'Home, near, far, home',
      description: 'C stays in the bass the whole time. First C major 7 (home), then D major over C, whose notes all live inside C Lydian (near), then A♭ major over C, which reaches outside it (far), and back home.',
      bpm: 72,
      chords: [{ symbol: 'Cmaj7', beats: 4 }, { symbol: 'D/C', beats: 4 }, { symbol: 'Ab/C', beats: 4 }, { symbol: 'Cmaj7', beats: 4 }],
    },
    try: 'gravity',
    sources: ['french-2018', 'mcclimon'],
  }),
  section({
    id: 'ingoing-outgoing',
    chapter: 'theory',
    title: 'Ingoing and outgoing tonal gravity',
    tradition: 'russell',
    paragraphs: [
      'Ingoing means a sound that hugs its centre; outgoing means one that stretches away from it. In Russell’s system the seven principal scales on one Lydian tonic run from the most ingoing (Lydian) to the most outgoing (Auxiliary Diminished Blues), each one reaching a little further down the order of tonal gravity.',
      'That turns tension into a dial rather than a list of right and wrong notes. Over the same chord you can choose how far from home to travel, and when to come back. The scale list in Practice is that dial: the top row is the most ingoing, and each row down reaches further out.',
    ],
    ideas: [
      'Start ingoing, travel outgoing for the climax of a solo, then come home for the last phrase.',
      'Keep an A section ingoing and let the B section go outgoing, so the form itself breathes.',
      'Over a long pedal bass, step one scale further out each chorus.',
      'Comp ingoing while a soloist goes outgoing: the contrast makes both sound more themselves.',
    ],
    example: {
      label: 'The same centre, travelling out and back',
      description: 'C stays the Lydian tonic and the bass throughout. C major 7 (Lydian, ingoing), then C major 7 sharp 5 (Lydian Augmented, a step out), then C7 sharp 11 (Lydian Flat Seventh, further out), then home to C major 7.',
      bpm: 72,
      chords: [{ symbol: 'Cmaj7', beats: 4 }, { symbol: 'Cmaj7#5', beats: 4 }, { symbol: 'C7#11', beats: 4 }, { symbol: 'Cmaj7', beats: 4 }],
    },
    try: 'practice',
    sources: ['mcclimon', 'french-2018'],
  }),
  section({
    id: 'vertical',
    chapter: 'theory',
    title: 'Vertical: one chord, one centre',
    tradition: 'russell',
    paragraphs: [
      'Vertical means hearing the chord of the moment. Russell asks which Lydian scale the chord sits in most naturally; that scale’s tonic is where the chord leans. For a minor 7 chord, the answer is a minor third up: C minor 7 leans toward E♭.',
      'Those are the same seven notes most players call C Dorian. Russell names them from E♭, the centre of gravity. In Practice each scale row leads with the name most players use, C Dorian, with Russell’s Lydian name for it written underneath.',
    ],
    example: {
      label: 'C minor 7 and its Lydian home',
      description: 'C minor 7, then E♭ major 7, then C minor 7 again. Both chords come from the same seven notes, so the second sounds like the first one’s home.',
      bpm: 72,
      chords: [{ symbol: 'Cm7', beats: 4 }, { symbol: 'Ebmaj7', beats: 4 }, { symbol: 'Cm7', beats: 4 }],
    },
    try: 'practice',
    sources: ['italianpiano', 'wikipedia-mode'],
  }),
  section({
    id: 'horizontal',
    chapter: 'theory',
    title: 'Horizontal: a passage leaning toward one centre',
    tradition: 'russell',
    paragraphs: [
      'Horizontal means hearing a whole passage, not chord by chord, even though each chord has its own Lydian tonic. D minor 7 and G7 both live in F Lydian; in this phrase they lead on to C, where it lands.',
      'Playing horizontally means choosing one sound that floats over several chords instead of changing scale on every chord. The next chapter, Why use it, shows when that way of hearing pays off.',
      'In minor the picture is less tidy. D–7(♭5), G7(♭9) and C–7 make a minor ii–V–i in C minor: a half-diminished ii (“Ii–V–I Progression,” n.d.) and an altered dominant as the V (Keller, 2002, p. 26). The last chord varies; the encyclopedia’s example ends on C–Δ7 (“Ii–V–I Progression,” n.d.). Read chord by chord, the three lean toward three Lydian tonics: A♭, then F in its Lydian Diminished scale, then E♭ (Russell, 2001). Between them they use eight notes, one more than any seven-note scale holds: G7(♭9)’s B becomes C–7’s B♭.',
    ],
    examples: [
      {
        label: 'ii–V–I as one gravity',
        description: 'D minor 7, G7, then C major 7, with smooth voice leading. Listen for the whole phrase settling into C, rather than three separate chords.',
        bpm: 80,
        chords: [{ symbol: 'Dm7', beats: 4 }, { symbol: 'G7', beats: 4 }, { symbol: 'Cmaj7', beats: 8 }],
      },
      {
        label: 'Minor ii–V–i in C minor',
        description: 'D–7(♭5), G7(♭9), then C–7. Watch the Lydian tonic move with each chord, and listen for whether the phrase still lands on C.',
        bpm: 80,
        chords: [{ symbol: 'Dm7b5', beats: 4 }, { symbol: 'G7b9', beats: 4 }, { symbol: 'Cm7', beats: 8 }],
      },
    ],
    try: 'practice',
    sources: ['italianpiano', 'cafesaxophone', 'wikipedia-ii-v-i', 'keller-rootless', 'russell-2001'],
  }),
  section({
    id: 'why-use-it',
    chapter: 'purpose',
    title: 'What it gives you as a player',
    tradition: 'russell',
    paragraphs: [
      'A dial, not a rulebook. Over any chord, Russell’s scales run from ingoing, hugging home, to outgoing, reaching away from it. You choose how much tension you want, instead of sorting notes into right and wrong.',
      'One home across several chords. Many jazz method books pair each chord with its own scale, so the scale changes every time the chord does. Some players do the opposite and keep one scale over a whole passage, and listeners often accept it. Russell’s concept gives one way to hear the second habit: several chords can sit in the same Lydian scale, so a passage can lean toward one centre while the chords move underneath.',
    ],
    ideas: [
      'Pick one chord and play its scales from the top of the list to the bottom. Listen for the row where it stops sounding like home.',
      'Over a ii–V–I, first change scale on every chord, then play one Lydian scale across the ii and the V before landing. Compare how each one moves.',
    ],
    try: 'practice',
    sources: ['mcclimon', 'french-2018', 'hutchinson-chord-scale', 'wikipedia-chord-scale', 'italianpiano', 'cafesaxophone'],
  }),
  section({
    id: 'two-views',
    chapter: 'purpose',
    title: 'Two views, side by side',
    tradition: 'both',
    paragraphs: [
      'Classical voice leading listens to lines: which note moves where, and how strongly it wants to. Russell listens to centres: which tonic a chord or a passage leans toward, and how far in or out a sound sits.',
      'They agree that music is a pattern of pulls and resolutions. They differ in where they put home: the classical view hears G7 resolving into C, while Russell also hears G7 leaning toward F Lydian before the music moves on. Neither cancels the other; hearing both gives you more ways to choose your notes.',
    ],
    example: {
      label: 'G7 to C, heard two ways',
      description: 'G7 held, then C major. Classically, B rises to C and F falls to E, and you can hear both lines move. In Russell’s terms, the first chord leans toward F Lydian and the second sits at home in C Lydian.',
      bpm: 66,
      chords: [{ symbol: 'G7', beats: 4 }, { symbol: 'C', beats: 8 }],
    },
    try: 'gravity',
    sources: ['geneseo-dominant-seventh', 'italianpiano', 'french-2018'],
  }),
  section({
    id: 'scale-dial',
    chapter: 'tension',
    title: 'The scale dial',
    tradition: 'russell',
    paragraphs: [
      'Over one chord, the seven principal scales run from ingoing to outgoing. Walking down that list is a tension dial: the chord stays put while the line around it grows more restless. Walking back up lets the tension go.',
      'Because the chord never changes, all of the tension lives in the melody. That makes the dial handy wherever the harmony stands still: vamps, intros, long endings.',
    ],
    ideas: [
      'Shape a solo like a hill: start on the top row, climb two rows down, save the furthest row for the peak, then step straight back to the top.',
      'Play a phrase on a far row, then answer it with the same phrase on the top row. The echo sounds like coming home.',
    ],
    example: {
      label: 'Four bars of F major 7',
      description: 'One chord, held, to turn the dial over. Pick a scale in Practice and play along.',
      bpm: 80,
      chords: [{ symbol: 'Fmaj7', beats: 16 }],
    },
    try: 'practice',
    sources: ['mcclimon', 'french-2018'],
  }),
  section({
    id: 'gravity-distance',
    chapter: 'tension',
    title: 'Far tones, near tones',
    tradition: 'russell',
    paragraphs: [
      'A tone’s place in the gravity order measures its distance from home. Over C, the first tones melt into the chord and the last ones lean furthest away, asking to move.',
      'So tension can be set note by note: hold a far tone, then step to a near one. In the example, C major 7 ♯5 puts G♯ (8th) against C, and it falls a half step to G (2nd) as the chord becomes plain C major 7. Both chords share C as their Lydian tonic, so the ranks on the staff stay the same.',
    ],
    ideas: [
      'Save one far tone for the high point of a solo, then let it step to its nearest neighbour in the order.',
      'Over a drone, play pairs: a far tone, then a near tone a half step away. Rate the pull of each pair from 1 to 5.',
    ],
    example: {
      label: 'A far tone falling to a near one',
      count: 'rank', // this stop's lesson is the ranks themselves
      description: 'C major 7 ♯5 to C major 7, twice. Listen to G♯ fall a half step to G.',
      bpm: 72,
      chords: [{ symbol: 'C+maj7', beats: 4 }, { symbol: 'Cmaj7', beats: 4 }, { symbol: 'C+maj7', beats: 4 }, { symbol: 'Cmaj7', beats: 8 }],
    },
    try: 'gravity',
    sources: ['french-2018', 'mcclimon'],
  }),
  section({
    id: 'pedal-point',
    chapter: 'tension',
    title: 'Pedal point',
    tradition: 'both',
    paragraphs: [
      'A pedal point holds one note, usually in the bass, while the chords above it move. The held note can clash with chords it does not belong to; that clash is the tension, and it dissolves when the chords come back to one that holds the note.',
      'In the example C stays in the bass. F over C wanders a little, and G7 over C clashes most, since C is not in G7. The return to C is the release.',
    ],
    ideas: [
      'Put a pedal under the last bars of a tune and let the chords wander before they land.',
      'Hold the long note on top instead, and let the chords move underneath it.',
    ],
    example: {
      label: 'A C pedal',
      description: 'C, F over C, G7 over C, and back to C, all over a held C in the bass.',
      bpm: 76,
      chords: [{ symbol: 'C', beats: 4 }, { symbol: 'F/C', beats: 4 }, { symbol: 'G7/C', beats: 4 }, { symbol: 'C', beats: 8 }],
    },
    try: 'practice',
    sources: ['wikipedia-pedal-point', 'puget-sound-pedal'],
  }),
  section({
    id: 'harmonic-rhythm',
    chapter: 'tension',
    title: 'Harmonic rhythm',
    tradition: 'both',
    paragraphs: [
      'Harmonic rhythm is how often the chords change. Slow changes give each chord room to settle; quick ones stack one pull on the next. Many tunes speed their changes up as they near a cadence, so the ending feels driven home.',
      'In the example, C and A minor 7 last two bars each. Then D minor 7 and G7 trade every two beats before C arrives and stays.',
    ],
    ideas: [
      'Take the last four bars before an ending and double the chord changes, then let the final chord ring.',
      'Do the opposite to calm a section down: stretch two chords over twice the time.',
    ],
    example: {
      label: 'Changes that speed up into C',
      description: 'Two slow bars each of C and A minor 7, then D minor 7 and G7 every two beats, then C held.',
      bpm: 88,
      chords: [
        { symbol: 'C', beats: 8 }, { symbol: 'Am7', beats: 8 },
        { symbol: 'Dm7', beats: 2 }, { symbol: 'G7', beats: 2 }, { symbol: 'Dm7', beats: 2 }, { symbol: 'G7', beats: 2 },
        { symbol: 'C', beats: 8 },
      ],
    },
    try: 'practice',
    sources: ['wikipedia-harmonic-rhythm', 'britannica-harmonic-rhythm'],
  }),
  section({
    id: 'line-over-chords',
    chapter: 'tension',
    title: 'One line over moving chords',
    tradition: 'both',
    paragraphs: [
      'Heard horizontally, a line follows one centre across several chords instead of switching scale on each. D minor 7 and G7 share F Lydian, so one line can run across both while the pull it gathers leans toward C.',
      'The tension builds on the way and lets go at the landing. A neat landing: the 7th of G7, F, falls a step to E, the 3rd of C major 7. That is the same step classical voice leading asks of a chord’s seventh.',
    ],
    ideas: [
      'Hold F over the G7 a beat longer than feels comfortable, then let it fall to E.',
      'Sing the landing note first, then improvise a line that heads for it.',
    ],
    example: {
      label: 'ii–V–I, with a landing',
      description: 'D minor 7 and G7 for a bar each, then C major 7 for two bars.',
      bpm: 84,
      chords: [{ symbol: 'Dm7', beats: 4 }, { symbol: 'G7', beats: 4 }, { symbol: 'Cmaj7', beats: 8 }],
    },
    try: 'practice',
    sources: ['italianpiano', 'cafesaxophone', 'geneseo-dominant-seventh', 'harmony-musicianship-lt7'],
  }),
  section({
    id: 'suspension',
    chapter: 'tension',
    title: 'Suspension and resolution',
    tradition: 'classical',
    paragraphs: [
      'A suspension holds a note over from one chord into the next, where it clashes, then lets it fall a step to a note of the new chord. Its three parts are the preparation, the suspension and the resolution, and the clash usually lands on a strong beat.',
      'In the example, C sounds in the C chord, is held into G7sus4, where it rubs a 4th above the bass, then falls to B as the chord becomes G7. Classical theory names suspensions by their intervals over the bass; this one is a 4–3. Chord symbols write the clash as its own chord, G7sus4; classical analysis hears one G7 with C as a non-chord tone. Same sound, two ways of naming it.',
    ],
    ideas: [
      'Hold the suspension a bar longer than written and listen to the pull grow before it falls.',
      'Through a whole progression, carry one note of each chord into the next and let it fall a step a beat late.',
    ],
    example: {
      label: 'A 4–3 suspension',
      description: 'C, then G7sus4 with the C held over, then G7 as it falls to B, then home to C.',
      bpm: 72,
      chords: [{ symbol: 'C', beats: 4 }, { symbol: 'G7sus4', beats: 4 }, { symbol: 'G7', beats: 4 }, { symbol: 'C', beats: 8 }],
    },
    try: 'practice',
    sources: ['hutchinson-suspension', 'omt-embellishing'],
  }),
  section({
    id: 'passing-diminished',
    chapter: 'tension',
    title: 'A diminished chord in between',
    tradition: 'both',
    paragraphs: [
      'Between two chords whose roots are a whole step apart, slip in a diminished seventh chord on the note between them. In CΔ7 → C♯°7 → D–7 the bass climbs C, C♯, D by half steps, and C♯°7 leans hard toward the chord that follows. Jazz players call it a passing chord: it passes from one chord to the next.',
      'Classical theory hears the same C♯°7 as a borrowed leading-tone chord. C♯ is the leading tone of D minor, so it rises into D. Analysts write it vii°7/ii, “seven of two”: the leading-tone chord of D minor, borrowed for a moment. Same sound, two names.',
      'A diminished seventh chord is four notes a minor third apart, so it repeats itself every three half steps: C♯°7, E°7, G°7 and B♭°7 are the same four notes. That means there are only three different diminished seventh chords, and each one can lead into four different keys.',
    ],
    ideas: [
      'Do the same between D–7 and E–7, with D♯°7 in the middle.',
      'Put F♯°7 before G7 and listen to F♯ rise into G.',
      'Play C♯°7, then move the same shape up a minor third, and again: the notes never change.',
    ],
    example: {
      label: 'A diminished chord in between',
      description: 'CΔ7, then C♯°7 as the bass climbs C, C♯, D, then D–7, G7 and home to CΔ7.',
      bpm: 72,
      chords: [{ symbol: 'Cmaj7', beats: 4 }, { symbol: 'C#dim7', beats: 4 }, { symbol: 'Dm7', beats: 4 }, { symbol: 'G7', beats: 4 }, { symbol: 'Cmaj7', beats: 8 }],
    },
    try: 'practice',
    sources: ['hutchinson-secondary-dim', 'omt-applied', 'hutchinson-dim7-pivot', 'wikipedia-dim7', 'watkins-chord-progression'],
  }),
  section({
    id: 'voice-leading-bass',
    chapter: 'voice-leading',
    title: 'Voice leading and the bass',
    tradition: 'classical',
    paragraphs: [
      'Classical voice leading hears gravity in single lines. Some notes are tendency tones: the leading tone wants to rise a half step to the tonic, and the seventh of a chord wants to fall by step. In G7 to C, B rises to C while F falls to E.',
      'Harmonic rhythm is how often the chords change. Slow harmonic rhythm lets each pull settle; fast harmonic rhythm piles pulls on top of each other and drives toward the cadence.',
      'The bass steers it all. Listen to how it moves: by fifths, by step, or held as a pedal point, one note sustained while the chords above change, even when the held note sits outside them. An inversion puts a note other than the root in the bass: C over E is the same chord as C over C, but the bass line it makes is different.',
    ],
    example: {
      label: 'One progression, three bass lines, two harmonic rhythms',
      description: 'The same ii–V–I three times. First with the roots in the bass, four beats each, ending on a plain C chord. Then with inversions, so the bass moves by step: F, F, E. Then over a G pedal, with ii and V at twice the harmonic rhythm.',
      bpm: 84,
      chords: [
        { symbol: 'Dm7', beats: 4 }, { symbol: 'G7', beats: 4 }, { symbol: 'C', beats: 4 },
        { symbol: 'Dm7/F', beats: 4 }, { symbol: 'G7/F', beats: 4 }, { symbol: 'Cmaj7/E', beats: 4 },
        { symbol: 'Dm7/G', beats: 2 }, { symbol: 'G7', beats: 2 }, { symbol: 'Cmaj7/G', beats: 4 },
      ],
    },
    try: 'practice',
    sources: ['geneseo-dominant-seventh', 'harmony-musicianship-lt7', 'wikipedia-harmonic-rhythm', 'britannica-harmonic-rhythm', 'wikipedia-pedal-point', 'puget-sound-pedal', 'omt-inversion', 'wikipedia-first-inversion'],
  }),
  ...HIP,
]);
