# Hip voicings, heard through gravity: design

Date: 2026-12-20. Asked for by David: "include some really hip jazz voicings
in the Learn section, examples of Chick Corea, Herbie Hancock, Keith
Jarrett, Brad Mehldau, etc.", then "try to show several examples and tie it
back to the Lydian Chromatic Concept", with original examples (not
recreations of recordings).

## Intent

Give players modern jazz piano voicings they can use straight away, each
tied to a pianist known for that sound, and show what makes each one sound
the way it does in the app's own terms: how far its notes reach in the order
of tonal gravity, counted from the chord's Lydian tonic. The chapter runs
from voicings whose notes all sit close to home to voicings that reach far
out, so the pianists' sounds become different distances in gravity: the
Lydian Chromatic Concept's own idea of ingoing and outgoing.

## Goals

- A new Learn chapter, **"Hip voicings"** (David may rename it), placed
  after "Voice leading" in `CHAPTERS` (`public/js/data/learn.js`).
- Five cards, possibly six (see "Cards"), ordered by how far their voicings
  reach in gravity.
- **Several examples per card:** two to four, each playable on the grand
  staff with every note's rank, like the existing Learn examples.
- **The Lydian tie-in on every example,** computed, never hand-written: the
  chord's Lydian tonic, each note's rank from it, and how far the voicing
  reaches (`lydianAnalysis` in `public/js/theory/chords.js`, `gravityReading`
  and `rankFrom` in `public/js/theory/reading.js`). One short sentence per
  card in original words says what the reach means.
- **Try it in Practice** on each card, loading its chord, like other cards.
- Every pianist named on a card rests on **two independent sources** that
  say that pianist is known for that technique. Every technique and every
  Lydian claim rests on two sources too, per `CLAUDE.md`.

## Non-goals

- New voicing types in Practice's voicing menu (a possible follow-up; each
  type would need rules for every chord quality).
- Recreating passages from recordings or compositions, or reproducing
  printed transcriptions. Single, widely taught voicing shapes (the "So
  What" chord, a fourths stack) are fine; a tune's actual chord sequence,
  rhythm or melody is not. Examples run over generic progressions (ii–V–I,
  a one-chord vamp, a short original sequence).
- New sound, new audio files, new network requests.

## Anti-goals (a failure even if it works)

- A pianist named for a technique without two sources saying so.
- Any text, chart or example copied from Russell's book, a transcription
  book or a lesson site.
- Claiming a voicing "resolves" or "should" move: outgoing is a colour you
  can stay in (the reading's existing wording rule).
- Decoration that competes with reading (`CLAUDE.md` usability rules).

## Cards (in order of reach)

The ranks below were a first pass with the app's code on 2026-12-20, read
from each *basic* chord. They are superseded by "How each example is read"
below: the builder recomputes every reading from the notes played, orders
the cards by the result, and writes each card's wording to fit the
computed numbers, never the other way round.

| # | Card | Pianists (if two sources hold) | Example voicings (all original) | Reach, from the Lydian tonic |
|---|---|---|---|---|
| 1 | **Fourths** | McCoy Tyner; Chick Corea | D–7 as E A D G; the shape moved through the D Dorian scale over a D–7 vamp; a ii–V–I in C in fourths | E A D G on D–7 from F: ranks 6 5 4 3, all inside |
| 2 | **The "So What" chord** | Bill Evans, with Miles Davis | E A D G B on D–7; the same shape moved down a step through the scale; on a second minor chord | adds B, rank 7: the Lydian ♯4, the last tone of the Lydian scale |
| 3 | **Sus chords from a triad** | Herbie Hancock | G9sus4 as an F triad over G; a sus vamp moving between two sus chords (original sequence); a sus chord into its resolution | F triad over G, from F: ranks 1 5 2, the tonic's own triad over another bass |
| 4 | **Rootless A and B voicings** | Bill Evans | a ii–V–I in A form, then in B form, then alternating through a longer run | builder computes; the card notes that leaving the root to the bass changes which ranks the hand plays |
| 5 | **Upper-structure triads** | no single pianist (a technique of jazz pianists and arrangers) | C7 with a D triad on top; C7 with an A♭ triad on top; each resolving to F | D/C7 from B♭: reaches rank 8; A♭/C7: reaches ranks 10 and 11 |
| 6 | **Triads and fixed shapes over moving chords** | Brad Mehldau | G over E♭ (E♭Δ7♯5); one three-note group held in the right hand over a moving progression (original notes and progression); major triads stepping down over chords they don't belong to | G/E♭ from E♭: reaches rank 8. For the held group, the reading is shown per chord: the same notes change rank as the Lydian tonic moves |
| (7) | **Keith Jarrett** | only if two sources name a specific voicing trait | as the sources describe | computed |

**One rule for every pianist** (Claude's call): a pianist is named on a card
only with two independent sources, read in full where the network allows,
saying that pianist is known for that technique. Otherwise the card names
no pianist and stands on its technique, which also needs two sources (card
5 already names none). If Keith Jarrett's sources don't hold, he gets no
card and the chapter's intro does not imply he has one. Card 4 overlaps the Voice leading chapter's rootless rule; it shows A
and B forms side by side and links to that rule rather than repeating it.

Each card: a title (jazz names first; classical names only as a
cross-reference with two sources), two to four sentences of original
writing, the examples, the computed reading under each example, one
sentence tying the reach to the Lydian Chromatic Concept, practice ideas,
Try it in Practice, and its sources.

## Credit where credit is due (David, 2026-12-20)

- **The musicians:** each card names the pianist whose sound it describes
  (with two sources), and says plainly that the examples are original ones
  written in that manner, not transcriptions of their playing.
- **The scholars:** every claim on a card carries an APA 7 in-text citation
  where it is made, with the page when there is one, for example
  "(Pellegrin, 2023, p. 251)". The full APA 7 reference appears on the
  Reference page and in `docs/theory-sources.md`.
- **The concept:** the Lydian tie-in credits George Russell's Lydian
  Chromatic Concept and the sources the app already uses for it.
- A test checks that every in-text citation on a card matches a source in
  the Sources list, and that every cited source is listed.

## How each example is read (Claude's call, 2026-12-20)

- **The notes played decide the parent scale,** as in Russell's concept: the
  Lydian tonic is one whose parent scale holds every note of the voicing,
  bass included. So "D over C7" is read as C7♯11 (Lydian ♭7, from C), not as
  plain C7.
- **No new chord types.** Each example gets its tonic from its own pitch-class
  set through the existing reader (`lydianTonicsFor` in
  `public/js/theory/sus.js`). Where several tonics fit, prefer the one the
  example's basic chord gives (`lydianAnalysis` of its parsed symbol);
  otherwise the reader's first. If none fits, the example is wrong and the
  test fails.
- **Two symbols per example:** a jazz display name shown as the label (for
  example "C13♯11", "D/C7", "G/E♭"), and a basic chord symbol the app already
  parses (for example `C7`), used for the staff, the bass and "Try it in
  Practice". Practice and Reference are unchanged.
- **Tests:** the basic symbol parses; the bass is that chord's bass; every
  played note is in the chosen parent scale; the card's wording about reach
  matches the computed reading (a test reads the computed top rank).

## Constraints

- `CLAUDE.md` (this repo) in full, notably:
  - Jazz names first; every note spelled by its role in the chord.
  - Two sources per theory row in `docs/theory-sources.md`, and two per
    pianist attribution, recorded there too.
  - Original words only; never copy from Russell's book.
  - No inline scripts or styles; tokens from `tokens.css`; strict CSP
    unchanged; no new network requests.
  - Sound only after a press, shown on screen, stopping on its own
    (existing player).
  - The six UX rules: 5:1 text, 3:1 non-text, reflow at 320 px, focus
    never hidden, no dragging, speed targets.
- Learn's data shape: a section has one `example` today
  (`public/js/data/learn.js`). This chapter needs several examples per card.
  The builder extends sections with an optional list of examples, rendered
  in order with the existing player and staff. Every existing section must
  render exactly as before.
- Hand-written voicings are lists of MIDI notes above the chord's bass, as
  in `public/js/data/voicelead.js`. A test checks that every note of every
  example is a note of its named chord (tensions included) and that the
  chord symbol parses.
- Sources: prefer academic and textbook pages read in full where the network
  allows; Wikipedia only when nothing better is found, and say so in
  `docs/theory-sources.md`. Google Scholar is out of bounds; David sends
  PDFs himself.

## Approaches considered

1. **A new Learn chapter with hand-written original examples (chosen by
   David).** Reuses the Learn player, staff and gravity reading; fastest
   route to what was asked for.
2. Learn chapter plus new voicing types in Practice. More powerful, much
   larger: rules and two sources for every chord quality. Left as a
   follow-up.
3. Recreations of famous recorded moments. Rejected by David in favour of
   original examples; also a copyright risk.

## Leads for sources (to be read before writing)

Found by search on 2026-12-20, not yet read in full:
- Tyner and fourths: Satterthwaite, DMA dissertation (University of North
  Texas, 2020); Ethan Iverson, "McCoy Tyner's Revolution".
- Hancock and sus chords in fourths: a *Journal of Music Theory* 49.2
  article and a book chapter on Hancock, both in UC Irvine course readings.
- Evans and rootless voicings: Harvey Mudd College handout (already the
  app's `keller-rootless`) and other teaching material.
- Upper structures: Wikipedia "Upper structure"; lesson sites.
- Mehldau: **read** (David's upload, 2026-12-20; kept out of the repo):
  Pellegrin, "Salience, Common Tones, and Middleground Dissonance in the
  Fourth Chorus of Brad Mehldau's Improvisation on 'All the Things You
  Are'", *Intégral* 36 (2023): 247–261. p. 251: the right hand keeps to one
  three-note group over the changing chords, each note becoming chord tone,
  extension and alteration in turn. pp. 255–256: right-hand triads that
  don't correspond to the chord changes, including a stepwise descent of
  major triads built from roots. Not yet read: Stuhlmacher, Euromac 2017
  (major triads over dissonant bass notes, the augmented major 7th; open
  access); Arthurs, Indiana dissertation (2011).
- Many leads are open access (the North Texas dissertation, Iverson's
  essay, the *Journal of Music Theory* article on the UC Irvine course
  page, Stuhlmacher). David supplies PDFs only where a paywall blocks the
  session; the builder lists those as they come up.
- Jarrett: Terefenko, Eastman dissertation (2004), on standards; nothing
  yet on a specific voicing.

## Left to the builder

- The chapter's exact title text, card titles and wording (David reviews).
- The exact example voicings, within the rules above, and their keys.
- How the examples list is rendered (one player per example, in order).
- Test design, beyond the checks named above.

## References read (APA 7)

David asked for APA 7 references (2026-12-20). When a source is used in the
app, its entry in `public/js/data/sources.js` and its row in
`docs/theory-sources.md` use the same APA 7 form, plus the page numbers the
claim rests on.

Pellegrin, R. (2023). Salience, common tones, and middleground dissonance in
the fourth chorus of Brad Mehldau's improvisation on "All the Things You
Are." *Intégral, 36*, 247–261.
https://theory.esm.rochester.edu/integral/wp-content/uploads/2023/05/Integral_Vol36_Pellegrin.pdf

(No DOI found on Crossref, 2026-12-20, so the publisher's URL is given.
Claims used: p. 251 and pp. 255–256.)
