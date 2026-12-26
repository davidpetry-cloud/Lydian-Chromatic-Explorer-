# Theory sources

Every scale, the order of tonal gravity, and every chord mapping in
`public/js/theory/` traces to a row here. Source ids match
`public/js/data/sources.js`.

**How this was checked (2026-11-21):** web search only. This session's
network blocks fetching the pages themselves, so each row rests on the
search engine's quoted summaries of the pages, not on a full reading.
None of the sources is the book itself. **The book check below is still
open.** If David (or anyone with the 4th edition) confirms or corrects a
row, record it here with the page number.

## Rule

A fact ships (`status: 'verified'`) when two independent sources support
it. Where sources disagree, or only one source speaks to it, the row stays
`pending`: the app refuses that chord and lists it under "Sources differ".

## Scales and gravity (Task 3)

| Fact | Value in the app | Sources | What they say | Verdict |
|---|---|---|---|---|
| The seven principal scales and their order | Lydian, Lydian Augmented, Lydian Diminished, Lydian Flat Seventh, Auxiliary Augmented, Auxiliary Diminished, Auxiliary Diminished Blues | french-2018 (citing p. 14), tjps, kvr-forum | French lists the seven as the principal chord-producing scales: four of "lydian derivation", three "auxiliary". KVR lists them in order of dissonance. | Agree |
| Lydian Flat Seventh is Lydian with ♭7 | 1 2 3 ♯4 5 6 ♭7 | french-2018 (Lydian Dominant article), italianpiano | French: Russell calls the Lydian Dominant scale the "Lydian Flat Seventh" scale. | Agree |
| Auxiliary Augmented is whole-tone | 1 2 3 ♯4 ♯5 ♭7 | kvr-forum | "Aux Aug = Whole Tone". | One named source; fits every description of the scale. **Book check wanted.** |
| Auxiliary Diminished is whole-half | 1 2 ♭3 4 ♯4 ♯5 6 7 | kvr-forum, plus one search result whose page wasn't identified | "Aux Dim = Whole Half Dim"; the alternating half/whole scales are what Russell calls auxiliary diminished and auxiliary diminished blues. | Agree |
| Auxiliary Diminished Blues is half-whole and completes the 12 tones | 1 ♭2 ♭3 3 ♯4 5 6 ♭7 | french-2018, plus the unidentified result above | French: it includes the ♭II (note 12), so it has a 12-tone order. | Agree |
| Lydian Augmented raises the 5th; Lydian Diminished lowers the 3rd | as in the app | italianpiano, kvr-forum, wikipedia-lydian-chord | "Lydian Dim = Lydian ♭3". The Lydian augmented scale is Lydian with ♯5. | Agree |
| Order of tonal gravity | 1 5 2 6 3 7 ♯4 ♯5 ♭3 ♭7 4 ♭2 | french-2018, mcclimon | The first seven tones are the Lydian scale as stacked fifths. Five extension tones follow, with ♭II last; gravity levels run from ingoing (7) to outgoing (12). | First seven and the last tone agree. Positions 8–11 are inferred: each is the tone the next principal scale adds, which fits every source but isn't quoted by any. **Book check needed.** |

## Chord mappings (Task 5)

"Tonic" is the Lydian tonic as a degree above the chord root.

| Quality | Tonic | Parent | Sources | What they say | Verdict |
|---|---|---|---|---|---|
| major, maj7, 6, 6/9 | 1 | Lydian | italianpiano, wikipedia-chord-scale | Russell derives the major chord from the first degree of the Lydian scale; Russell associated the C major chord with the Lydian scale. | Verified |
| maj7♯11 | 1 | Lydian | italianpiano, wikipedia-lydian-chord | The Lydian chord is the major chord with ♯11, from the Lydian scale. | Verified |
| dominant 7, 9, 13 | ♭7 (a whole step below the root) | Lydian | italianpiano, cafesaxophone | Russell derives the dominant chord from the second degree of the Lydian scale; a forum example: "for A7 I would play G Lydian". | Verified. **This changes the plan**, which had the root's Lydian Flat Seventh. That scale still appears in the chord's ladder. |
| minor 7, minor | ♭3 (a minor third above the root) | Lydian | italianpiano, gct-f-lydian | italianpiano: Russell derives the minor seventh chord from the sixth degree of the Lydian scale. gct-f-lydian confirms Dm7 is the vi chord of F Lydian (the structure, not Russell's attribution). | Verified, with a weaker second source. **Book check wanted.** |
| augmented, maj7♯5 | 1 | Lydian Augmented | italianpiano, wikipedia-lydian-chord | Russell includes Lydian Augmented because it gives the augmented chord, which the Lydian scale lacks; Wikipedia ties the Lydian augmented chord to the Lydian augmented scale. | Verified |

## MIDI recognition and mode names (2026-11-22)

| Fact | Value in the app | Sources | What they say | Verdict |
|---|---|---|---|---|
| The perfect 5th may be left out of seventh-family chords | MIDI recognition accepts maj7, 6, 6/9, m7, 7, 9 and 13 without the 5th, only after exact matches fail | wikipedia-seventh-chord, tjps-shell | In jazz the fifth of a seventh chord is often omitted; shell voicings keep root, 3rd and 7th and drop the 5th. | Agree |
| The seven modes of the major scale, and their names | Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian, as rotations of the Lydian scale (computed in `modes.js`) | wikipedia-mode, berklee-modes | Each mode is the major scale started on a different degree; Dorian is natural minor with a raised 6th, Mixolydian lowers the 7th, and so on. | Agree. Only these seven get names; other scales show their notes from the root without a name. |
| Degrees on the staff compare each note with the major scale on the same first note (Lydian 1 2 3 ♯4 5 6 7, Dorian 1 2 ♭3 4 5 6 ♭7), 2026-12-22 | computed by `degreeFrom` in `notes.js` | omt-scales, italianpiano | omt-scales (Moseley, n.d.) spells every mode from “do” beside the major scale: Lydian has fi (♯4), Dorian has me and te (♭3, ♭7). | Agree. A convention for reading, separate from Russell’s gravity ranks. |

## More chord types (2026-11-23)

| Quality | Tonic | Parent | Sources | What they say | Verdict |
|---|---|---|---|---|---|
| 7♯11 | 1 | Lydian Flat Seventh | wikipedia-lydian-chord, french-lydian-dominant | The dominant 7♯11 is the chord of the Lydian dominant scale; Russell calls that scale the Lydian Flat Seventh. | Verified |
| maj9, add9, maj13 | 1 | Lydian | as major (italianpiano, wikipedia-chord-scale) | Extensions of the major chord whose every tone is in the same Lydian scale, the same reasoning that ships 9 and 13 with the dominant. | Verified (by extension) |
| m9, m11, m13 | ♭3 | Lydian | as minor 7 (italianpiano, gct-f-lydian) | Extensions of the minor 7 chord whose every tone is in the same Lydian scale. | Verified (by extension); the minor 7 book check also covers these |

A second research round (search only) did **not** reach two sources for:
- **7♯5:** one forum example uses Auxiliary Augmented.
- **7♭9 and 7♯9:** the sources contradict each other.
- **dim7:** Lydian Diminished vs Auxiliary Diminished.
- **m7♭5, altered, minor-major 7, m6, dim and 7sus4:** no source tying them to Russell's system. (The sus chords now ship with no single parent scale; see that section.)

## Learn tab (2026-11-23)

| Claim in Learn | Sources | Verdict |
|---|---|---|
| The nearest seven tones stack in fifths; near and far tones (§1) | french-2018, mcclimon | Agree |
| Ingoing ↔ outgoing as the seven principal scales from Lydian to Auxiliary Diminished Blues (§2) | mcclimon, french-2018 | Agree. The four "Ideas" are practice suggestions, labelled as such, not claims about Russell. |
| Minor 7 leans to the Lydian tonic a minor third up; same notes as Dorian from the root (§3) | italianpiano, wikipedia-mode | As in the chord table |
| ii and V both live in the Lydian scale a whole step below V; the passage leans to I (§4) | italianpiano, cafesaxophone | As in the chord table |
| Leading tone rises by half step; chordal seventh falls by step (§5) | geneseo-dominant-seventh, harmony-musicianship-lt7 | Agree |
| Harmonic rhythm = how often chords change; it often speeds up toward cadences (§5) | wikipedia-harmonic-rhythm, britannica-harmonic-rhythm | Agree |
| Pedal point: a held bass note under changing chords, which may lie outside them (§5) | wikipedia-pedal-point, puget-sound-pedal | Agree |
| Inversion: a chord tone other than the root in the bass; C/E is first inversion (§5) | omt-inversion, wikipedia-first-inversion | Agree |
| Classical view hears lines and resolutions; Russell hears centres (§6) | geneseo-dominant-seventh, italianpiano, french-2018 | Summary of the rows above |

### Learn course, part A (2026-12-14)

The stops above now sit in chapters (concept, theory, purpose, voice
leading). Two new sections:

| Claim in Learn | Sources | Verdict |
|---|---|---|
| The concept is a theory of tonal gravity with Lydian as home (What it is) | wikipedia-lcc, french-2018 | Agree |
| Stacking fifths from C gives the seven tones of C Lydian (What it is) | french-2018, mcclimon | As in §1 |
| First published in 1953 (What it is) | wikipedia-lcc, wikipedia-chord-scale | Both are Wikipedia; nothing better was reachable. Check the date against the book's own front matter (russell-2001). |
| Fourth edition, 2001 (What it is) | mcclimon, russell-2001 | Agree |
| Russell pairs a major chord with Lydian where many teachers use the major scale (What it is) | wikipedia-chord-scale, italianpiano | As in the chord table |
| Chord–scale theory grew out of Russell's concept (What it is) | wikipedia-chord-scale ("Originating with…"), mcclimon (slide "Chord/Scale Theory after Russell", listing Aebersold, Levine and the Berklee jazz harmony book) | Agree |
| Ingoing ↔ outgoing as a dial over any chord (Why use it) | mcclimon, french-2018 | As in §2 |
| Many method books pair each chord with its own scale (Why use it) | hutchinson-chord-scale (§31.10), wikipedia-chord-scale | Agree |
| Some players keep one scale over a whole passage, and listeners often accept it (Why use it) | hutchinson-chord-scale (§31.9, the blues scale "over any and every chord"), wikipedia-chord-scale (one scale "throughout all chords") | Agree |
| Several chords can share one Lydian scale, so a passage leans to one centre (Why use it); offered as one way to hear the one-scale habit, not as Russell's account of it | italianpiano, cafesaxophone | As in §4 |

**Left out (one kind of source only):** that Russell's ideas shaped modal
jazz and *Kind of Blue*. Both Wikipedia articles say so; no textbook or
university page was reachable to confirm it.

### How to use it cards (2026-12-14)

Steps marked "Idea" in the app are practice suggestions, not claims. The
claims, card by card:

| Card: claim | Sources | Verdict |
|---|---|---|
| Vamp: the top scale is the most ingoing; each row down reaches further out | mcclimon, french-2018 | As in §2 |
| ii–V–I: D–7 and G7 both sit in F Lydian | italianpiano, cafesaxophone | As in §4 |
| ii–V–I: textbooks give D Dorian over D–7 and G Mixolydian over G7 | hutchinson-chord-scale (§31.10 table: m7 → Dorian, 7 → Mixolydian), mcclimon (Levine's major-scale table: Dorian D–7, Mixolydian G7) | Agree. That D Dorian, G Mixolydian and F Lydian are the same seven notes is computed, not cited. |
| ii–V–I: chord–scale teaching changes scale on every chord | wikipedia-chord-scale, hutchinson-chord-scale | Agree |
| Major 7: Russell puts the major chord in Lydian; textbooks list major or Lydian | italianpiano, wikipedia-chord-scale, hutchinson-chord-scale | Agree (the two views named in the card) |
| Major 7 ♯11: Lydian holds every chord tone | hutchinson-chord-scale, wikipedia-lydian-chord | Agree |
| Dominant: a plain 7 sits in the Lydian a whole step down | italianpiano, cafesaxophone | As in the chord table |
| Dominant: 7♯11 takes Lydian Flat Seventh, which textbooks call Lydian dominant | french-lydian-dominant, wikipedia-chord-scale, hutchinson-chord-scale | Agree |
| Dominant: textbooks use the whole-tone scale for 7♯5 | hutchinson-chord-scale, wikipedia-chord-scale | Agree. Russell's own home for 7♯5 (Lydian Augmented, a major third up) is in the chord table. |
| Minor 7: Russell's home is the Lydian a minor third up, the notes of Dorian from the root | italianpiano, wikipedia-mode | As in §3 |
| Minor 7: the key decides; ii takes Dorian, vi takes natural minor | hutchinson-chord-scale ("All the Things You Are": F–7 as vi), mcclimon (Levine's table: Dorian on ii, Aeolian on vi) | Agree |
| Comping: keep common tones, move the rest the shortest way | harmony-musicianship-common-tone, rwu-part-writing | Agree |
| Writing: a pedal point holds the bass while chords change | wikipedia-pedal-point, puget-sound-pedal | As in §5 |
| Ear: each tone in the Gravity order sits further from home | french-2018, mcclimon | As in §1 |

**Left out (one source only):** pairing 7♭9 with the half-whole
diminished scale. Hutchinson's table does; the Wikipedia chord-scale
article lists the diminished scale but doesn't pair it with a chord.

Three sentences were brought up to date with the Practice layout: the
scale list runs from ingoing at the top to outgoing at the bottom; each
row leads with the common mode name, with Russell's Lydian name under it;
and the horizontal stop now points to "Why use it" instead of a lab that
isn't planned.

| Order of tonal gravity beyond the first seven (§1 wording) | french-2018, mcclimon | Only the first seven are stacked fifths; positions 8–11 are inferred (see "Scales and gravity" above). §1 now says so. |

**Open question:** when the bass lies outside the chord's parent scale (D/C: C is not in D Lydian), no source says how Russell analyses it. The app keeps the chord's own parent and says so in Practice. This is for the book check.

The bass note never changes the Lydian analysis in this app. No source found treats inversions differently in Russell's system; if the book does, this is the place to record it.

### Exercises (2026-12-14)

Every exercise is a practice idea, not a claim. The theory each one
practises:

| Exercise: claim | Sources | Verdict |
|---|---|---|
| Gravity ladder: tones further down the order sit further from home | french-2018, mcclimon | As in §1 |
| One scale per chorus: the scale list runs ingoing to outgoing | mcclimon, french-2018 | As in §2 |
| One sound across a ii–V: D–7 and G7 share F Lydian; chord–scale teaching splits them | hutchinson-chord-scale, mcclimon, italianpiano | As in the ii–V–I card. That C major 7's 3rd is E, and that D–7 and G7 both analyse to F, are computed and tested. |
| Guide tones: the 3rd and 7th; in a ii–V–I they move by step | hutchinson-jazz-voicings (§31.7.1: "Guide Tones are the 3rd and 7th of a chord. In any circle of fifths progressions (including ii–V–I …) the guide tones move by step."), keller-rootless (Major ii–V: "b7 resolves to 3. Only one finger moves") | Agree. The note names in the steps are computed and tested. |
| Two ways in (G7 into C7, the same chord type, so Same shape planes): Smooth keeps shared notes; Same shape is planing | harmony-musicianship-common-tone, rwu-part-writing, hutchinson-planing, learnmusictheory-planing | As in the voice-leading table |

### Tension and release (2026-12-14)

The "Ideas" are practice suggestions, not claims. The claims:

| Section: claim | Sources | Verdict |
|---|---|---|
| The scale dial: the scale list runs ingoing to outgoing over one chord | mcclimon, french-2018 | As in §2 |
| Far tones, near tones: later tones in the order sit further from home | french-2018, mcclimon | As in §1. The example (C major 7 ♯5 to C major 7) keeps C as the Lydian tonic of both chords; G♯ (8th) falling to G (2nd) is computed and tested in sound and on the staff. |
| Pedal point: a held note under moving chords, which may clash with chords it is not in | wikipedia-pedal-point, puget-sound-pedal | As in §5. That C is not in G7 is computed and tested. |
| Harmonic rhythm: how often chords change; it often speeds up toward cadences | wikipedia-harmonic-rhythm, britannica-harmonic-rhythm | As in §5 |
| One line over moving chords: D–7 and G7 share F Lydian; G7's 7th falls a step to C's 3rd | italianpiano, cafesaxophone (shared home); geneseo-dominant-seventh, harmony-musicianship-lt7 (the seventh falls by step) | Agree. The note names are computed and tested. |
| Suspension: prepared, held into a chord where it clashes (usually on a strong beat), resolved down by step; named by intervals over the bass (4–3, 9–8 …) | hutchinson-suspension (§10.9), omt-embellishing ("preparation … suspension itself (accented) … resolution"; "proceeds down by step") | Agree. The text also says chord symbols write the clash as G7sus4 while classical analysis hears a non-chord tone over G7. |

#### A diminished chord in between (2026-12-16)

David's idea (2026-11-24), approved 2026-12-16: CΔ7 → C♯°7 → D–7.

| Claim | Sources | Notes |
|---|---|---|
| A fully diminished seventh chord leads into the minor chord a half step above it (C♯°7 → D–7, vii°7/ii) | Hutchinson MT21C §18.2 (minor triads are tonicized by fully diminished sevenths); Open Music Theory, "Applied chords" (the raised tone is the leading tone of the tonicized key) | Agree. |
| Jazz calls it a passing chord (F–F♯°7–G7; I–♯I°7–ii) | Wikipedia, "Diminished seventh chord" and "Passing chord"; Mark Watkins (Director of Jazz Studies, BYU–Idaho), "Chord Progression" handout from *Fundamentals of Jazz Improvisation*, item 23 "Diminished passing chords" (B♭ B° \| C– C♯° \| D–); David | Two written sources (2026-12-17). Watkins is a teaching handout by a named teacher, item 23 is on p. 21 of 21 (PDF page numbering). Wikipedia's "Passing chord" page cites two jazz books (Rawlins & Bahha, *Jazzology*, p. 104; Sokolow, *Jazzing It Up*, p. 9) that are not read here. Also read, not cited: Nancy Rogers (Florida State), "Common-Tone Diminished Seventh Chords" handout, which calls a common-tone diminished seventh between two functional chords a "passing chord (non-functional)"; that is the common-tone chord, a different device from this one. Open Music Theory 6.5 "Embellishing Chords" covers the chord but does not use the word "passing." The University of Tennessee page was unreachable (HTTP 502). |
| Only three different diminished seventh chords | Computed: four notes a minor third apart repeat every 3 half steps, so 12 ÷ 4 = 3. Hutchinson MT21C §23.3 (each sonority implies four keys); Wikipedia (inversions are symmetrical) | Agree. Note: there are twelve diminished *triads*; it is the seventh chords that come in only three. |

## Voice-leading rules (2026-12-14)

Jazz and classical side by side, with planing as its own effect (David,
2026-12-14). The examples are hand-written voicings; tests check that each
uses only its chord's notes, that the parallels "before" really has
parallel fifths and octaves, that no other classical example hides any,
and that the planing example really moves every voice together.

| Rule (tradition) | Sources | Verdict |
|---|---|---|
| Keep common tones; move the other voices by step (both) | Classical: hutchinson-doubling (§26.7.2, for I–IV: "Retain the common tone and move the other two voices by step"), harmony-musicianship-common-tone, rwu-part-writing. Jazz: keller-rootless (root position makes "the hand … move a lot"; "with good voice leading, they progress smoothly"), hutchinson-jazz-voicings (guide tones move by step) | Agree |
| Guide tones (3rd and 7th) move by step or hold through a ii–V–I (jazz) | hutchinson-jazz-voicings (§31.7.1), keller-rootless ("b7 resolves to 3. Only one finger moves") | Agree |
| Rootless voicings leave the root to the bass; each note moves a step at most, and from ii to V only one moves (jazz) | keller-rootless (Types A and B; "Only one finger moves"), tjps-rootless | Agree. The voicings are Keller's Type A, B, A. |
| Second example: the same hand over the roots, D–9, G13, CΔ13 (D F A C E, G F A B E, C E A B E), one note moving at each change | Same sources as the row above; the voicing is David's (2026-12-14), and a test checks every note is in its chord and that one note moves by step at each change | Agree. CΔ13 here leaves out the 5th and 9th and doubles the 3rd; the symbol names the 13th over a major 7. |
| Avoid parallel fifths and octaves; parallel 3rds and 6ths are fine (classical) | hutchinson-parallels (§26.3: such parallels "were thought to destroy the independence of the voices"), sfcm-four-part ("Forbidden Parallel Motions") | Agree |
| The leading tone rises to the tonic; a chord's 7th falls by step (classical) | geneseo-dominant-seventh, harmony-musicianship-lt7, sfcm-four-part (the 7th and the leading tone need "a specific resolution"), hutchinson-v7-i (§27.3) | **Qualified.** Hutchinson §27.3 also allows a "free" resolution: "If 7̂ is not in the soprano part, you can resolve it down by the interval of a third to 5̂." The rule says "in the soprano", the text names the free resolution, and the before puts the leading tone in the soprano. |
| Double the root of a root-position triad (classical) | hutchinson-doubling ("Always double the root in root position triads"; Principle 26.7.4 then doubles the 3rd in the minor-mode deceptive progression), sfcm-four-part ("All else being equal, it's best to double the root … not … a hard-and-fast rule") | **Differ on strictness.** The app says so in the rule. |
| Planing: whole shapes move in parallel on purpose, as in Debussy (planing) | hutchinson-planing, learnmusictheory-planing | Agree |

**Numbers on Learn's staves** (David, 2026-12-14): on every Learn staff
each note is numbered by its place in its own chord, counted from the root
by letter (1, 3, 5, 7, then 9, 11, 13; 2 or 4 in a sus chord, 6 in a chord
with no 7th), so G7sus4 voiced G C D F G reads 1, 4, 5, 7, 1. Altered 5ths
and tensions carry their sign (♭5, ♯5, ♭9, ♯9, ♯11, ♭13); 3rds and 7ths
stay plain, since the chord symbol already says which they are. The one
exception is "Far tones, near tones", whose lesson is the gravity ranks;
its staff shows ranks and says so. Practice's staves still show gravity
ranks. This is a labelling convention, computed and tested, not a theory
claim.

**Rootless switch** (David, 2026-12-14): the rootless rule plays its
examples without the root, as its name says, with a "Play the root in the
bass" switch that adds it to the sound and the staff.

Not claimed: that jazz "allows" parallel fifths, or forbids them. Keller
notes that voicing everything in root position "means a lot of 'parallel'
fifths, which sound droning", but that is one source and a matter of taste,
so the app makes no jazz rule about parallels.

## Russell's Chart A: nine more chord types (2026-11-24)

**How this was checked:** two independent reproductions of Russell's own
tables, both read in full this time (not search summaries):

- **french-chart-a:** Andy French, Part 6, reproduces **Chart A** from the
  4th edition's inside cover. Chart A lists the principal and sub-principal
  chordmodes for every mode of all seven principal scales.
- **mcclimon:** McClimon's SMT slides quote Russell's table of **primary
  modal tonics** (p. 29). It says which Lydian degree each chord family
  sits on. The slides also reproduce Mark Levine's minor-scale harmony
  table.

Every row was also checked by pitch: the chord's notes lie in the parent
scale on all 12 roots (`tests/chords.test.mjs`).

**Rule for chords with more than one home (David, 2026-11-24):** where
Chart A lists a chord in more than one scale, the app uses the **most
ingoing** one, nearest plain Lydian in the order of the seven principal
scales. This is the app's convention, not Russell's statement; it matches
how dominant 7 already works (G7 → F Lydian, not G Lydian ♭7). The other
homes still appear in the chord's ladder, and the app's Reference table
names them in a Note column.

| Quality | Tonic | Parent | Chart A cell | Second source | Verdict |
|---|---|---|---|---|---|
| minor 6 | ♭3 | Lydian | Lydian VI "min 6th" | mcclimon: p. 29, VI = "minor and altered minor chords" | Verified |
| half-diminished (m7♭5) | ♭5 or ♯4, whichever spells the parent with fewer accidentals | Lydian | Lydian +IV "min 7th ♭5" | mcclimon: p. 29, +IV = "minor seventh ♭5" | Verified |
| diminished triad | ♭5 / ♯4 | Lydian | Not named. It is m7♭5 without the 7th (Lydian +IV). | — | **Inferred**: David chose on 2026-11-24 to ship it so labelled. Its cited sources name m7♭5, not the triad. |
| 7♯5 | 3 or ♭4, fewer accidentals | Lydian Augmented | LA +V "7th +5"; **also** LD VII, L♭7 II and Aux Aug II, +IV, +V | mcclimon: p. 29, +V = "seventh +5 chords" | Verified; other homes named |
| altered (7alt) | 3 or ♭4 | Lydian Augmented | LA +V: "7th +5 ♭9", "+9 +11", "7th +5 +9", "7th +5 +11" | mcclimon: p. 29, +V = "seventh +5 chords" fixes the tonic. Levine's table confirms the notes (the altered chord is VII of melodic minor) but not the tonic. The raised 5th is named and spelled ♯5 (G♯ in C7alt), as Russell's labels write it ("+5"), not ♭13 (David, 2026-12-21): a player may add the 13th as well. | Verified |
| minor-major 7 | ♭3 | Lydian Augmented | LA VI "min +7"; **also** LD I "Dim Maj 7th" | mcclimon: p. 29, VI = "minor and altered minor chords" fixes the tonic. Levine (CmM7 = C melodic minor = E♭ Lydian Augmented) confirms the notes. | Verified; second home named |
| diminished 7 | ♭5 / ♯4 | Lydian Diminished | LD +IV "Dim tetrachord"; **also** Aux Dim +IV | italianpiano: Russell derives the diminished seventh chord from Lydian Diminished. It names no mode, and may be reading "Dim Maj 7th" (see below). | Verified on the scale; **the tonic waits for the book check**, and the app says so |
| 7♭9 | ♭7 | Lydian Diminished | LD II "7th ♭9"; **also** LD VII and the auxiliary diminished scales | mcclimon: p. 29, II = "seventh and altered seventh chords" | Verified; other homes named |
| 7♯9 | ♭7 | **Auxiliary Diminished** | Aux Dim II "7th +9 +11"; **also** LD VII "7th +9" | mcclimon: p. 29 puts altered sevenths on **II** | Verified on the home **both** sources share. The two-source rule outranks the most-ingoing convention here. The app names the Lydian Diminished home. |

**Russell's naming trap:** on Chart A, "Dim Maj 7th" (Lydian Diminished I)
means 1 ♭3 5 7, a minor-major seventh, not a diminished seventh chord.
italianpiano's "diminished seventh from Lydian Diminished" may come from
this name. This is one more reason for the book check.

**Book check wanted:**
- 7♯9: confirm or correct.
- The diminished triad.
- Whether Russell has a principal home for chords Chart A lists twice.

David Baker's *Techniques of Improvisation, Vol. 1: The Lydian Chromatic
Concept* (Russell's former sideman) would make a strong second source.

## Voicings (2026-11-24, sources upgraded the same day)

**How this was checked:** following the textbooks-first rule in `CLAUDE.md`,
these pages were read in full on 2026-11-24: Hutchinson §31.7 and §32.3
(University of Puget Sound open textbook), the San Francisco Conservatory
four-part writing supplement, Mitch Haupers's Berklee lesson, Robert Keller's
Harvey Mudd course notes, Acevedo and Rush's *Music Theory 21c*, Andy Brick's
Stevens Institute class notes 4 and 6, and Mark Feezell's LearnMusicTheory.net
handout. Earlier, Wikipedia's "Voicing (music)", "Quartal and quintal harmony"
and "Tone cluster" were read in full. The lesson-site rows rest on search
summaries. Every definition is written in my own words in
`public/js/theory/voicings.js`; nothing is copied.

**Couldn't be read:** Open Music Theory's "Jazz Voicings" chapter and
*Harmony and Musicianship with Solfège* ch. 39 (both on Pressbooks) refuse
automated reading, so nothing here rests on them. The Berklee Press
arranging books (Pease and Pullig, *Modern Jazz Voicings*; Lowell and Pullig,
*Arranging for Large Jazz Ensemble*) are print only and aren't cited.

| Voicing | Definition used | Sources | What they say | Verdict |
|---|---|---|---|---|
| Close | The four tones as compact as possible, inside an octave | hutchinson-jazz-voicings, haupers-berklee, sfcm-four-part | Hutchinson: the four upper notes "in close position" over the bass; Haupers: "4-way close" seventh chords; SFCM: close means no chord tone could fit between the upper voices | Verified |
| Drop 2 | From a four-note close voicing, the 2nd voice from the top moves down an octave | wikipedia-voicing, pianogroove-drop2 | "A drop-2 voicing lowers the second voice by an octave"; begin with a 4-note closed voicing, drop the 2nd note from the top an octave | Verified. **Wikipedia and a lesson site only:** no textbook page defining it could be read (see above) |
| Drop 3 | Same, with the 3rd voice from the top | wikipedia-voicing, bonedo-drop3 | Voices are numbered from the top, and "drop-3" lowers the third; drop 3 drops the third-highest note | Verified. **Wikipedia and a lesson site only**, as for drop 2 |
| Drop 2 & 4 | Same, with the 2nd and 4th voices | haupers-berklee, wikipedia-voicing | Haupers: voices two and four of a four-way close chord are dropped an octave; Wikipedia gives the drop-2-and-4 voicings of G7 | **Verified** (now shipped). Wikipedia is the second source because no other readable one was found |
| Spread | Five notes: the root lowest, then the 7th (or 6th) and the 3rd (or sus 4th), either way up; then two parent-scale tones that are a 9th, 11th, 5th or 13th of the root, stacked up from the base, keeping the chord's own extensions and altered 5th first | hutchinson-jazz-voicings, pianogroove-spread | Hutchinson: 5-note "spread" voicings with the root, 3rd and 7th as the lowest notes and "other chord members voiced above, often in the interval of a fourth or fifth" (the root always lowest; the 3rd above or below the 7th); voice a sus4 like the 3rd and a 6th like the 7th. PianoGroove: a 3-note root–3rd–7th spread | Verified. **Sources differ on the size** (Hutchinson five notes, PianoGroove three); the app uses five and says so in the row. **Hutchinson puts chord members above; the app takes parent-scale tones** (David's decision), so on a plain seventh chord the top two may not be in the chord symbol (Cmaj7: A and D) |
| Quartal | Four notes stacked in fourths, using the parent scale's tones; a fourth may be augmented where the scale has one | hutchinson-quartal, acevedo-rush-quartal, brick-fourths | Hutchinson: chords "stacked entirely (or mostly) in fourths"; Acevedo and Rush: built by stacking **perfect** fourths; Brick: a three-note stack may be P4–P4, P4–A4 or A4–P4 | Verified. **Sources differ on the augmented fourth:** the app follows Brick and says so in the row |
| Cluster | Four parent-scale tones in consecutive steps (seconds), spanning no more than a fifth, holding **one** of the 3rd and 7th: here the 3rd, from the step below it | brick-seconds, feezell-sonorities, pianogroove-cluster, pianowithjonny-cluster | Brick: clusters are chords with most voices a second apart, and diatonic clusters keep to the scale or mode; Feezell: a stack of seconds within one octave; the jazz lesson sites add the within-a-fifth span and keep only one of the 3rd and 7th | Verified. The fifth span and the 3rd-not-7th rule come from the lesson sites; the textbooks allow up to an octave |
| Rootless A / B | A: 3–5–7–9; B: 7–9–3–5. On dominant chords the 13th replaces the 5th (A: 3–13–7–9; B: 7–9–3–13). Only on major 7, minor 7 and dominant chord families | keller-rootless, hutchinson-jazz-voicings, tjps-rootless | Keller: Type A 3-5-7-9, Type B 7-9-3-5, and on dominants "we substitute the 6 (i.e. 13) for the 5"; Hutchinson: four close notes over the bass, usually with the 7th or 3rd lowest; The Jazz Piano Site gives the same A/B names | Verified |

**The app's own conventions** (no source states them; labelled as such):
- **Four tones for drop voicings:** a chord with four distinct tones uses
  them; a triad doubles its root; a larger chord keeps, in this order, the
  3rd, the 7th (or 6th), the extensions from the top down, then the 5th, then
  the root. The bass note sounds the root anyway.
- **Extra notes** (9ths, 13ths, the steps of a cluster, the fourths of a
  quartal stack) come from the chord's Russell parent scale (David's
  decision).
- **Placement:** inside C3–B4, with the top note as near G4 as possible.
- **Spread:** the best pair of top notes keeps the most of the chord's own
  extensions and altered 5th, then has the most fourths and fifths (steps of
  a perfect 4th, perfect 5th or augmented 4th; a minor or major 3rd only as
  a fallback, since Hutchinson says "often"), then the plain 5th, then the
  7th below the 3rd (the classic shape), then the lower top. So Cmaj7 is
  C B E A D, but Cmaj7♯11 is C E B F♯ A, and m7♭5 and dim7 keep their ♭5.
  The root sits in C3–B3, an octave above the octave-2 bass, so a spread can
  reach above the on-screen keyboard; keys light only for notes that are on
  it.

## Gravity reading from a chosen centre (2026-11-24)

| Claim | Basis | Verdict |
|---|---|---|
| The order of tonal gravity (1 5 2 6 3 7 ♯4 ♯5 ♭3 ♭7 4 ♭2) ranks tones from a Lydian tonic | french-2018, mcclimon (see "Scales and gravity") | As shipped since #1 |
| The Voicings card counts those ranks **from the drone note**, whatever it is | **The app's convention (David's modal lens, 2026-11-24).** Russell counts from the Lydian tonic; treating another note as the centre is like asking "what if this note were the Lydian tonic?". No source states it, and the card never replaces Russell's own analysis, which stays shown | App convention, labelled |
| "Heard from G, the parent scale sounds as G Mixolydian" | The mode name of the parent scale's notes started on the centre: the major-mode rotation rule already sourced (wikipedia-mode, berklee-modes) | As the mode names |
| Ranks 1–7 read as "inside" | The first seven ranks are the Lydian scale (french-2018, mcclimon) | Agree |

## Voice leading (2026-11-24)

**How this was checked:** textbooks and teaching sources first (David,
2026-11-24: "better sources than Wikipedia before going to Wiki"). The rows
rest on search summaries of these pages; Wikipedia's "Voice leading" and
"Parallel harmony" agree but are not cited.

| Way in | Definition used | Sources | What they say | Verdict |
|---|---|---|---|---|
| Smooth | Each of the four voices moves to a note of the next chord by the smallest total motion; common tones stay; voices don't cross. The target notes are those of the same voicing type on the next chord (David, 2026-11-24: rootless stays rootless), or its four main tones where that voicing doesn't fit | rwu-part-writing, harmony-musicianship-common-tone | Two open textbooks: keep the common tone in its voice and move the other voices to the nearest chord tones of the next chord | Verified |
| Same shape (planing) | Same chord type: the whole shape moves in parallel by the root interval. A different chord type: the same voicing type of the next chord, placed nearest | hutchinson-planing, learnmusictheory-planing | Hutchinson: parallelism, or planing, moves every voice of a chord in parallel (Debussy, Ravel). Feezell: whole chords moving in parallel; chromatic planing keeps the exact intervals, diatonic planing follows a scale | Verified. Exact parallel motion = chromatic planing; "same voicing type" when the chord type changes is the app's reading of the looser, diatonic kind |

**The app's conventions** (labelled as such):
- **Smooth tie-breaks:** at equal total motion, more shared notes held
  (the sources' common-tone rule), then the smaller largest single move,
  then the lower result.
- **"Toward home / away":** compares each voice's gravity rank, counted from
  each chord's own drone note (David's lens). A held note "is held"; when
  its rank changes under the new centre, the summary says so ("is held,
  nearer home under the new centre (rank 11 → 5)"), held notes grouped by
  that change.
- **More voices than target notes** (a five-note spread into a triad): the
  extra voices double the root first (hutchinson-doubling, sfcm-four-part:
  "double the root"), then the 5th, least-used first. The 5th before the 3rd
  is the app's convention; neither source ranks them for jazz voicings.
- **Smooth's target notes:** the same voicing type on the next chord
  (David's choice), else its four main tones by the drop-voicing convention
  (`fourTones`).

## The Lydian triad (2026-12-04)

| Chord | Spelling | Sources | What they say | Verdict |
|---|---|---|---|---|
| Lydian triad (`lyd`, e.g. Clyd) | 1–♯4–5 (C F♯ G) | italianpiano, wikipedia-lydian-chord | The Lydian scale has a raised 4th; the "Lydian chord" of jazz is built on the Lydian mode's first degree with its ♯11 | **David's chord name** (no source names this triad, searched 2026-12-04; "sus♯4" turns up only loosely). Its notes are the Lydian scale's own root, ♯4 and 5th, and it lies in exactly one Lydian scale, its root's (computed), so its parent is not a matter of judgement. The app's note says so. |
| Lydian 7 (`lyd7`, e.g. Clyd7) | 1–♯4–♭7 (C F♯ B♭), no 5th: a natural 5th sits a half step above the ♯4 and clashes (David) | wikipedia-lydian-chord, french-lydian-dominant | The ♯11 chord belongs to the Lydian mode; Russell's Lydian Flat Seventh (Lydian Dominant) scale has both the ♯4 and the ♭7 | **David's chord name and spelling.** Its home in the app is the root's Lydian Flat Seventh, the same as 7♯11. **Two homes:** without the 5th, the same notes also lie in one plain Lydian scale, G♭ (F♯) Lydian, where C is the ♯4 (computed); **David chose both (2026-12-04):** C Lydian ♭7 comes first, and a "Hear from F♯ (Lydian)" button sets the drone to F♯ to hear it from F♯ Lydian, as the sus chords' buttons do |
| Lydian major 7 (`lydmaj7`, e.g. Clydmaj7) | 1–♯4–5–7 (C F♯ G B) | italianpiano, wikipedia-lydian-chord | As the Lydian triad, with the scale's own major 7th | **David's chord name.** One Lydian scale holds it, its root's (computed) |

## Sus chords: no single parent scale (2026-11-24)

**How this was checked:** Hutchinson §6.5 and §31.2 (University of Puget
Sound open textbook) and the Open Music Theory "Lead-Sheet Chord Symbols"
handout were read in full on 2026-11-24. Russell's Chart A names no sus
chord (see the Chart A section).

| Chord | Spelling | Sources | What they say | Verdict |
|---|---|---|---|---|
| sus4 (also `sus`) | 1–4–5 | hutchinson-sus, omt-lead-sheet | Hutchinson: "a perfect 4th replaces the 3rd" (also labelled simply "sus"); OMT lists Csus(4) with figures 5/4 | Verified |
| sus2 | 1–2–5 | hutchinson-sus, omt-lead-sheet | Hutchinson: "a major 2nd replaces the 3rd"; OMT lists Csus2 with figures 5/2 | Verified |
| 7sus4 (also `7sus`) | 1–4–5–♭7 | hutchinson-chord-symbols, omt-lead-sheet | Hutchinson: "sus" means 4, so "C7sus has C–F–G–B♭"; OMT lists C7sus4 | Verified |
| 7sus2 | 1–2–5–♭7 | hutchinson-sus, omt-lead-sheet | Neither names 7sus2: it is their sus2 rule (a 2nd in place of the 3rd) applied to a dominant 7th | Verified as a composition of two sourced rules, and the chord's note in the app says so |

**The app's conventions** (labelled as such):
- **No single parent (David's reading, 2026-11-24):** a sus chord lies in
  several Lydian scales at once, so the app lists every plain Lydian tonic
  that holds it, most ingoing first, ordered by how far up the ladder of
  fifths the chord tones sit. This builds on the order of tonal gravity:
  its first seven tones are the Lydian scale stacked in fifths up from the
  tonic (french-2018, mcclimon; see "Scales and gravity"). The drone note picks the tonic heard ("Hear from" sets it), and
  "Drone on: Lydian tonic" means the most ingoing one.
- **The ladder line:** the tonics always run down in fifths, the way the
  order of tonal gravity stacks; five of them make a major pentatonic, named
  on the last tonic (Csus4: F B♭ E♭ A♭ D♭ = D♭ major pentatonic). This is
  arithmetic on the list, labelled the app's reading, not a source claim.
- **Also read as:** other names for exactly the same notes, from the four sus
  types and their 7sus forms without the 5th (Csus4 = Fsus2 = G7sus4 with no
  5th).
- **Voicings:** a sus 4th stands in for the 3rd (Hutchinson §31.7); a sus 2nd
  does the same where there is no 4th, by analogy. A sus2 chord has no
  cluster, since its stand-in is the cluster's own 9th.
- **MIDI:** exact matches on any root still come first, so G C F over a G
  bass reads Csus4/G. 7sus4 and 7sus2 may leave out their 5th (C D B♭ is
  C7sus2).

## Chord symbols: jazz style (2026-12-09)

David chose the Berklee / jazz-symbol style "if possible; if not, lead
sheet / Real Book". Each family ships in jazz style only where two sources
agree; where sources disagree the app says so. Pages read in full:

- **Hutchinson**, *Music Theory for the 21st-Century Classroom*, §31.1
  "Jazz Chord Basics" and §6.2 "Lead Sheet Symbols" (University of Puget
  Sound): "maj" or Δ; "m" or –; ø7 = m7(♭5); + for augmented (C+, C+7);
  parentheses for altered tones, C7(♭9); ° for diminished.
- **Gotham et al.**, *Open Music Theory* 2e, §6.2 "Chord Symbols"
  (LibreTexts): "altered extensions often placed in parentheses, so that a
  performer can easily see that the accidental is to be applied to the
  extension"; symbols "were never completely standardized".
- **David Feurzeig**, "Introduction to lead-sheet chord symbols",
  University of Vermont handout: Δ7 for major 7 (CΔ7); – for minor (C–7);
  "dim7 or o7" (C°7), with C° strictly the triad; C+7; C–Δ7 for
  minor-major 7. On half-diminished: "the notation ø7 is a rare exception,
  not the norm"; he writes C–7♭5.
- **Samuel Gingher**, "Lead Sheet Literacy in the Group Piano Lab", MTNA
  handout (East Carolina University, 2026), following Brandt and Roemer's
  *Standardized Chord Symbol Notation*: CMA7 (the triangle "carries two
  contradictory meanings in the wild: major seventh, and
  half-diminished"); CMI7(♭5); C+; C° for the diminished seventh; changes
  "go in parentheses".
- *The Berklee Book of Jazz Harmony* (Mulholland & Hojnacki, Berklee
  Press 2013): –7 and °7. Cited, not read in full here.
- The Open Music Theory lead-sheet handout (openmusictheory.github.io):
  ø and °7.

| Family | Shown as | Agree | Differ |
|---|---|---|---|
| Major 7 (and 9, 13, ♯11, ♯5) | CΔ7, CΔ9, CΔ13, CΔ7(♯11), CΔ7(♯5) | Hutchinson, Feurzeig | Gingher / Brandt & Roemer prefer CMA7: Δ is ambiguous |
| Minor (triad, 6, 7, 9, 11, 13) | C–, C–6, C–7, C–9, C–11, C–13 | Hutchinson, Feurzeig, Berklee | — |
| Minor-major 7 | C–Δ7 | Feurzeig, Hutchinson (– and Δ) | Gingher: CMI(MA7) |
| Half-diminished | C–7(♭5) | Feurzeig (C–7♭5), Gingher (CMI7(♭5)), Hutchinson (ø7 = m7(♭5)) | Hutchinson and the OMT handout also use Cø7; Feurzeig and Gingher call ø non-standard |
| Diminished 7 | C°7 | Feurzeig, OMT handout, Berklee | Gingher writes C° alone for the seventh chord |
| Diminished triad | C° | Hutchinson §6.2, Feurzeig | Gingher: CMI(♭5) |
| Augmented, augmented 7 | C+, C+7 | Hutchinson, Feurzeig (and Gingher for C+) | — |
| Altered tensions | C7(♭9), C7(♯9), C7(♯11) | Hutchinson, Gotham et al., Gingher | Feurzeig writes some without parentheses |

- **Half-diminished is the one change from David's proposal (Cø7).**
  Four sources split two and two on ø, while all four accept the
  minor-7-flat-5 spelling, so the app shows C–7(♭5) and Reference notes
  "also written Cø7; sources differ". Typing Cø7 still works.
- **Minor-major 7** is shown C–Δ7, as Feurzeig writes it, not the
  proposed C–(Δ7); both can be typed.
- Every displayed name can be typed back into the chord field.

## Sources differ, or not enough found

These ship as `pending`: the app refuses them and lists them in Reference.
None is pending now (2026-11-24): 7sus4, the last, ships with the sus chords
above. Reference hides the list while it is empty.

## Gravity spiral of fifths (2026-12-19)

The Gravity view can draw the same order on a spiral instead of a circle. It
adds no new theory claim: the order and its sources are unchanged (see "Scales
and gravity"). What it adds is a way of drawing.

| Row | Sources | Status |
|---|---|---|
| A helix that turns a quarter turn per fifth puts tones a major third apart one above another | `chew-2000`: Chew, *Towards a Mathematical Model of Tonality* (MIT PhD thesis, 2000; the Spiral Array); `meredith-2007`: Meredith, *Computer Music Journal* 31(2): 54–72 (2007), on the line of fifths and pitch spelling | Shape credited to Chew. Neither full text was read here; both are cited from their records and abstracts, with publication details checked on Crossref (2026-12-19). The quarter-turn and stacked-thirds geometry is checked by `tests/spiral.test.mjs`. |
| Each spelled note has one place on a line of fifths (F C G D A E B, then sharps rising and flats falling) | `temperley-2000`: Temperley, "The Line of Fifths", *Music Analysis* 19(3): 289–319 (2000); `temperley-1997`: Temperley, *Music Perception* 15(1): 31–68 (1997); `moss-2023`: Moss, Neuwirth and Rohrmeier, *Journal of Mathematics and Music* 17(2): 173–197 (2023); `meredith-2007` | Full texts not read here; details checked on Crossref (2026-12-19). The positions (C 0, G 1, F −1, F♯ 6, B♭ −2) are computed from intervals in `notes.js` and checked by `tests/gravity.test.mjs`. All five sources are listed on the app's Reference page, under the glossary's Spiral of fifths entry. |
| The spiral's two faint circles (♭6 and ♯1 from the tonic, A♭ and C♯ from C) are spellings the order never uses | Computed: the twelve ranks take every line-of-fifths step from −5 to 8 except −4 and 7 | No source needed: it follows from the order above. |
| The order past rank 7 is inferred | As "Scales and gravity" | The spiral's hint says so in the app. |

## Gravity well, hill and weight balls (2026-12-22)

Three more ways of drawing the same order; they add no theory claim. Distance
from home follows the rank and nothing else (`well-geometry.js`,
`gravity-mark.js`), and the balls turn hollow past rank 7, where the Lydian
scale ends. The well is an illustration of our own, not a figure from
Russell's book. The app says the pictures show the order, not a measured pull,
and that the order past rank 7 is inferred. Checked by `tests/well.test.mjs`.

## Sine waves (2026-12-22)

For the card below the Gravity figure
(`docs/superpowers/specs/2026-12-22-sine-waves-card-design.md`). It adds
nothing to the gravity order, and says that the order doesn't measure how
smooth two tones sound.

| Row | Sources | Status |
|---|---|---|
| Two tones close together beat as many times a second as their frequencies differ | `moebs-2016`: Moebs, Ling and Sanny (2016), section 17.6, equation 17.17; `wolfe-uncertainty`: Wolfe (n.d.), University of New South Wales | Both pages read, 2026-12-22. |
| At a peak of a sound wave the air is squeezed most, at a trough spread most | `moebs-2016`, section 17.1 | Page read, 2026-12-26. |
| Amplitude is the greatest displacement from the middle; period is the time for one cycle; frequency is cycles each second | `moebs-2016`, section 15.1 | Page read, 2026-12-26. |
| Frequency is heard as pitch; a taller wave at the same pitch sounds louder | `moebs-2016`, section 17.3 | Page read, 2026-12-26. "Taller sounds louder at the same pitch" is our plain wording of intensity rising with amplitude, and the page's note that pitch also affects loudness. |
| Simple tones a little apart sound rough, and lose the roughness when far enough apart | `plomp-levelt-1965`: Plomp and Levelt (1965), abstract only; `wikipedia-critical-band`: "Critical band" (n.d.), used because nothing better could be reached | The card says the paper was read as an abstract only. |
| 30 a second as the "rough" example | Plomp and Levelt's abstract puts the most dissonant point near a quarter of a critical bandwidth | An example to look at, not a limit; the card gives no cutoff. |
| Pure ratios by rank, and when peaks meet | Computed in `public/js/theory/waves.js` from stacked 3:2 fifths | Arithmetic: no source needed. The card says other pure tunings exist. |

Left out until a full source is read: a chart sorting all twelve tones into
rough and smooth.

## Hip voicings (2026-12-21)

For the Learn chapter "Hip voicings"
(`docs/superpowers/specs/2026-12-20-hip-voicings-design.md`). Every pianist
named needs two independent sources saying they are known for the technique;
every technique needs two sources. The examples are original; each one's
Lydian tonic and ranks are computed from the notes played
(`public/js/theory/voicing-reading.js`), so they need no source of their own.
Wikipedia is used only where nothing better could be reached in this session,
and said so.

| Row | Sources (in-text key) | What they say | Verdict |
|---|---|---|---|
| Voicings stacked in fourths (quartal) | `hutchinson-quartal` (Hutchinson, n.d.-c, §32.3); `colligan-fourths` (Colligan, n.d.); `wikipedia-so-what-chord` | Hutchinson: quartal harmony is chords stacked entirely or mostly in fourths. Colligan: fourth voicings, as used by jazz pianists. | Agree |
| McCoy Tyner is known for fourths | `satterthwaite-2020` (p. 1, and abstract); `linna-2019` (abstract); `colligan-fourths` | Satterthwaite: Tyner is recognised mostly for quartal harmony and pentatonic scales (he argues the picture is too narrow). Linna: writing on Tyner emphasises scales and quartal harmony (he also stresses Tyner's dominant chords). Colligan: Tyner's name is "almost synonymous" with fourths in jazz. | Agree, named. Both dissertations say the label is too narrow; the card says so. |
| Chick Corea uses fourths | `colligan-fourths`; `wikipedia-so-what-chord` | Colligan names Corea, with Tyner and Hancock, among pianists who use fourth voicings. Wikipedia: Tyner's similar voicings were an early influence on Corea. | Agree, named |
| The So What chord: three perfect fourths and a major third on top, a minor 11th shape | `wikipedia-so-what-chord`; `wikipedia-bill-evans` | Both: Evans used it on Miles Davis's "So What"; the Bill Evans article credits him with it, after Mark Levine's name for it. | Agree, named. **Both are Wikipedia**; Levine's *The Jazz Piano Book* (cited by both) is the book check wanted. |
| A triad or 7th chord over another bass reads as a sus chord | `hutchinson-sus` (Hutchinson, n.d.-d, §6.5); `wikipedia-maiden-voyage` | Hutchinson: a 4th in place of the 3rd. Wikipedia: Am7 over D read as D–9 with a suspended 4th. | Agree |
| Herbie Hancock is known for sus chords | `wikipedia-suspended-chord`; `wikipedia-maiden-voyage` | Hancock described the structural chord of "Maiden Voyage" as a 7th chord with a suspended 4th; Ted Gioia and Jerry Coker call its chords suspended. | Named, **both Wikipedia**. Waters's Hancock chapter (UC Irvine course reading) could not be read here; for David to check. |
| Rootless voicings, A form (3 5 7 9) and B form (7 9 3 5) | `keller-rootless` (Keller, 2002); `hutchinson-jazz-voicings` (Hutchinson, n.d.-a, §31.7) | Keller: Type A 3-5-7-9, Type B 7-9-3-5. | Agree (already the app's rootless rule) |
| Bill Evans left the root to the bass | `wikipedia-bill-evans`; `siskind-2022` (p. XVII) | Wikipedia: one of his traits is excluding the root, leaving it to the bassist. Siskind: Evans often plays the essential tones and adds the bass note afterwards, or omits it. | Agree, named |
| Upper-structure triads: a triad on top of a fuller chord | `wikipedia-upper-structure`; `hutchinson-polychords` (Hutchinson, n.d.-b, §32.4) | Wikipedia: a major or minor triad in the top notes of a more complex harmony, a voicing approach of jazz pianists and arrangers. Hutchinson: a polychord is two chords, often two triads, sounding at once. | Agree; no single pianist named |
| Triads over chords they don't spell | `pellegrin-2023` (pp. 255–256); `hutchinson-polychords`; `wikipedia-upper-structure` | Pellegrin: right-hand triads that don't correspond to the chord changes, including a stepwise descent of major triads. | Agree on the technique |
| Brad Mehldau is known for it | `pellegrin-2023` only | Pellegrin analyses one Mehldau improvisation (pp. 251, 255–256). | **One source: Mehldau is not named on the card.** Stuhlmacher (Euromac 2017) is about a sighing motif, not triads; its file has moved. Arthurs (2011) not reached. For David to fetch. |
| Keith Jarrett and a specific voicing | none found | — | **No card** |

### References (APA 7)

Bill Evans. (n.d.). In *Wikipedia*. Retrieved December 21, 2026, from https://en.wikipedia.org/wiki/Bill_Evans

Colligan, G. (n.d.). Chord doctor: Fourth voicings. *Keyboard*. Copy shared for teaching by City College of San Francisco. https://fog.ccsf.edu/~rmauleon/Fourth_voicing_article.pdf

Hutchinson, R. (n.d.-a). Jazz chord voicings (§31.7). In *Music theory for the 21st-century classroom*. University of Puget Sound. https://musictheory.pugetsound.edu/mt21c/JazzChordVoicings.html

Hutchinson, R. (n.d.-b). Polychords (§32.4). In *Music theory for the 21st-century classroom*. University of Puget Sound. https://musictheory.pugetsound.edu/mt21c/polychords.html

Hutchinson, R. (n.d.-c). Quartal, quintal, and secundal harmony (§32.3). In *Music theory for the 21st-century classroom*. University of Puget Sound. https://musictheory.pugetsound.edu/mt21c/QuintalHarmony.html

Hutchinson, R. (n.d.-d). Simple “sus” chords (§6.5). In *Music theory for the 21st-century classroom*. University of Puget Sound. https://musictheory.pugetsound.edu/mt21c/SimpleSusChords.html

Keller, R. (2002). *Rootless voicings for jazz* [Course notes, Music 84]. Harvey Mudd College. https://www.cs.hmc.edu/courses/2002/fall/mus84/rootless.pdf

Linna, S. (2019). *McCoy Tyner, modal jazz, and the dominant chord* [Doctoral dissertation, Sibelius Academy of the University of the Arts Helsinki]. EST Publication Series 50. https://taju.uniarts.fi/handle/11111/1017

Maiden Voyage (composition). (n.d.). In *Wikipedia*. Retrieved December 21, 2026, from https://en.wikipedia.org/wiki/Maiden_Voyage_(composition)

Pellegrin, R. (2023). Salience, common tones, and middleground dissonance in the fourth chorus of Brad Mehldau's improvisation on "All the Things You Are." *Intégral, 36*, 247–261. https://theory.esm.rochester.edu/integral/wp-content/uploads/2023/05/Integral_Vol36_Pellegrin.pdf

Russell, G. (2001). *Lydian chromatic concept of tonal organization* (4th ed.). Concept Publishing.

Satterthwaite, G. (2020). *Beyond fourths and pentatonics: A critical analysis of selected recordings of McCoy Tyner from 1962 to 1963* [Doctoral dissertation, University of North Texas]. UNT Digital Library. https://digital.library.unt.edu/ark:/67531/metadc1703303/

Siskind, J. (2022). *Playing solo jazz piano*. Indiana University Press. https://jeremysiskind.com/wp-content/uploads/2022/12/Chapter-B-1.pdf

So What chord. (n.d.). In *Wikipedia*. Retrieved December 21, 2026, from https://en.wikipedia.org/wiki/So_What_chord

Suspended chord. (n.d.). In *Wikipedia*. Retrieved December 21, 2026, from https://en.wikipedia.org/wiki/Suspended_chord

Upper structure. (n.d.). In *Wikipedia*. Retrieved December 21, 2026, from https://en.wikipedia.org/wiki/Upper_structure

No DOI was found for these on Crossref; publishers' or authors' URLs are given.

## Minor ii–V–i (2026-12-21)

A second example beside "ii–V–I as one gravity" in The theory (David, 2026-12-21): D–7(♭5), G7(♭9), C–7 in C minor.

| Claim | Sources | Notes |
|---|---|---|
| The ii of a minor ii–V–i is half-diminished (m7♭5) | `wikipedia-ii-v-i` ("Ii–V–I progression," n.d.); Hutchinson's "Jazz Chord Basics" page also names ø7 as m7(♭5) in jazz (read, not cited in the app) | Wikipedia used because no textbook page on the minor ii–V–i was reachable (Hutchinson has none; Open Music Theory refused the request). |
| Its V is an altered dominant | `keller-rootless` (Keller, 2002, p. 26: "The altered dominant is used as the V in a minor ii-V-i progression"); `wikipedia-ii-v-i` (its example's V is G♭9) | Agree. |
| The last chord varies | `wikipedia-ii-v-i` ends on Cm(Δ7); this example ends on C–7, as David plays it | Said in the app rather than picking one. |
| The three chords' Lydian tonics: A♭ Lydian, F Lydian Diminished, E♭ Lydian | Computed from each chord's verified row above (Russell, 2001) | Eight different chord notes, so no seven-note scale holds all three. |

References (APA 7):

Ii–V–I progression. (n.d.). In *Wikipedia*. Retrieved December 21, 2026, from https://en.wikipedia.org/wiki/Ii%E2%80%93V%E2%80%93I_progression

Keller, R. (2002). *Rootless voicings for jazz* [Course notes, Music 84]. Harvey Mudd College. https://www.cs.hmc.edu/courses/2002/fall/mus84/rootless.pdf

## "Maiden Voyage" changes (2026-12-21)

On the Hip voicings sus card (David, 2026-12-21). The chord symbols only; the voicings are original.

| Claim | Sources | Notes |
|---|---|---|
| 32-bar AABA, two chords per section: A–7/D and C–7/F (A), B♭–7/E♭ and a fourth chord (B) | `wikipedia-maiden-voyage` ("Maiden Voyage," n.d.), which cites the Real Book, Owens and Hancock | **One source read.** jazzstandards.com (allowed 2026-12-21) gives no changes, only a pointer to Henry Martin's *Enjoying Jazz* (Schirmer). A second source still needed: a Real Book page or Martin's book as a PDF from David. |
| The fourth chord: the Real Book writes A♭–7/D♭; Thomas Owens hears C♯–13, which the E in the recording supports | `wikipedia-maiden-voyage` | Sources differ; the app plays Owens's reading and names both. |
| Each sus chord reads from the Lydian tonic a whole step below its bass (C, E♭, D♭); C♯–13 reads from E | Computed from the notes played (`notesReading`) | |

## Not yet used

The four horizontal scales: sources mention them ("Seven Principal Scales and Four Horizontal Scales") but don't agree on the details, so the glossary describes the idea without listing them.
