# Progress bookmark

Last updated: 2026-12-27 (clearer edges and a Display panel; the Gravity view draws four ways; the Sine waves card is back as pictures only; the small-phone overflow is fixed; Scale on the staff is live).

This file says where the work stands, so any future session (or person) can pick up from here.

## Resume here (2026-12-22)

- **The Gravity view, four ways:** Circle, Spiral, Well and Hill, each with
  the staff's weight balls and a key underneath. In the well, a played tone's
  ball rolls home (off under reduced motion). Spec
  `docs/superpowers/specs/2026-12-22-gravity-four-views-design.md`.
- **Next tone to play (David, 2026-12-22):** a menu above Previous tone and
  Next tone in the Gravity view. The default, "In gravity order", names the
  tone coming up. Any of the twelve tones can be chosen instead (a shown
  scale's tones come first); it plays once, on the press of Next tone, and
  the order carries on from there. Nothing is stored.
  With a scale shown, both buttons walk that scale in its own rising order
  ("In scale order"), up to the tonic above; gravity order stays in the menu.
- **American spelling (David, 2026-12-22):** everything people read in the
  app says practicing, center, color. `tests/spelling.test.mjs` guards it.
  Source titles keep their published spelling.
- **Clearer edges, live (#73, David, 2026-12-27):** `--edge` in `tokens.css`
  outlines every button, menu, box and piano key at 3:1 or better. Tests
  measure it as painted.
- **Display panel (David, 2026-12-27):** the Aa button in the header opens
  Contrast (Standard/High 7:1), Text size (Standard/Large/Larger) and
  Spacing (Standard/Roomy). `js/display-panel.js` sets `data-contrast`,
  `data-text` and `data-space` on `<html>`; the end of `tokens.css` and
  `app.css` does the rest. New drawn text should multiply its size by
  `--text-scale`; the staves keep one size. Saved as `lce.display`.
- **Live (#63): "Scale on the staff"** on Practice, under the Keyboard. The chosen scale on a grand staff, both
  hands, redrawn when the chord, scale, "Start on" or drone changes. Staves
  everywhere now draw a natural sign after an accidental on the same line,
  and follow Windows high contrast. Spec
  `docs/superpowers/specs/2026-12-22-scale-grand-staff-design.md`. It shows
  each note's scale degree (against the major scale) and its gravity in
  two named rows. The notes light up as they play, and gravity is
  drawn: a curve under every scale, a weight ball beside every chord note.
- **Sine waves card, pictures only (David, 2026-12-26):** taken out on
  2026-12-23, then asked for again without any audio. Two waves, their sum,
  four beat pictures and the Piano/Pure tuning switch. Don't add sound to it
  unless David asks.
  At its top, one labeled wave of the Lydian tonic (amplitude, period,
  frequency, peak, trough), drawn at real width by `views/one-wave.js`.
- **Small-phone overflow fixed:** at 320 px with widened text spacing
  (WCAG 1.4.12), the menu now wraps and the Explore card stays inside the
  screen. A test covers every view.

## Earlier (2026-12-21)

- **Live (#57): Learn's "Hip voicings" chapter.** Six cards, ordered from
  inside to far out: fourths, So What, sus triad, rootless A/B, triads
  over a bass, and upper structures. Each card plays original voicings and
  reads each chord from the notes played: its Lydian tonic, its parent
  scale and the rank of every note. Every claim carries an APA 7 citation.
  Spec `docs/superpowers/specs/2026-12-20-hip-voicings-design.md`, plan
  `docs/superpowers/plans/2026-12-21-hip-voicings.md`.
- **Also in #57 (David, 2026-12-21): the altered chord names its raised
  5th ♯5, not ♭13.** C7alt spells it G♯, which leaves the 13th free for a
  player who adds it. This applies across the whole app.
- **Live (#58): two additions.**
  - A minor ii–V–i in C minor (D–7(♭5), G7(♭9), C–7) sits beside "ii–V–I
    as one gravity". It reads from three Lydian tonics (A♭, F Lydian
    Diminished, E♭). Sources: Keller (2002, p. 26) and Wikipedia.
  - The "Maiden Voyage" changes are on the Hancock sus card, in original
    voicings. Sources differ on the fourth chord (Real Book A♭–7/D♭,
    Owens C♯–13); the card names both and plays Owens's reading.
- **Open, needs David (as PDFs, kept out of the repo):**
  - A second source for the "Maiden Voyage" changes: a Real Book page or
    Henry Martin's *Enjoying Jazz*. Only Wikipedia has been read so far;
    jazzstandards.com lists no changes.
  - Levine, M., *The Jazz Piano Book* (Sher Music, 1989), or Waters on
    Hancock. Either would replace the Wikipedia-only credits for Evans
    (So What) and Hancock (sus). David chose to ship those credits as
    they are.
  - Arthurs (2011) or another study of Brad Mehldau's voicings, so he can
    be named. Any study of Keith Jarrett's voicings, for a Jarrett card.
- **Small items from the hip-voicings review: done** (2026-12-22). The
  Tyner sentence is softened, with one APA citation for both studies; the
  "later beat" idea is credited to Siskind; the sus card says G13; the
  outward note in a reading is spelled by its degree (B♯, ♯5 from E); the
  reading's fallback has unit tests; the inline Try links are 44 px tall.

## Earlier (2026-12-19)

- **Live:** the Gravity view's Circle | Spiral switch (#52). The spiral of
  fifths turns with buttons, keeps one size at every turn, and bows its
  gravity path around tones it doesn't join. Plain zeros everywhere (no
  slashed zeros, David). Spec `docs/superpowers/specs/2026-12-19-gravity-spiral-design.md`,
  plan `docs/superpowers/plans/2026-12-19-gravity-spiral.md`.
- **Also live (#54):** the Reference page lists the spiral's five academic
  sources (Chew 2000; Meredith 2007; Temperley 1997 and 2000; Moss,
  Neuwirth and Rohrmeier 2023) with a "Spiral of fifths" glossary entry.
  Publication details were checked on Crossref; the full texts were not
  read.
- **Nothing is in progress.** Pick one of these next, with David's go-ahead:
  1. Three small deferred items from the spiral review:
     - the path-drawing animation doesn't replay after a turn until the
       layout is switched;
     - the phone checks in the browser tests look at the first turn only
       (the geometry tests cover all twelve);
     - a missing space in `notes.js` (`ACC_SPOKEN ={`).
     (The fourth, naming the unit tests instead of Wolfram in
     `docs/theory-sources.md`, was done in #54.)
  2. The other gravity ideas, none built yet: waves and figures (a mockup
     exists as a private artifact), the gravity well, the gravity ladder,
     and a **sine wave section** David asked about (2026-12-19) and then
     put on hold. Plan for it: the tonic's and the chosen tone's pure sine
     waves with their sum, a Play button for the two as sine tones (sound
     only after a press, stops on its own), a plain caption on how often
     the waves line up, and the usual reduced-motion and screen-reader
     versions. Mock it up before building.
  3. Reading the spiral's sources in full (they are cited from records and
     abstracts only): Chew's thesis and Meredith 2007. Their sites were
     unreachable; allowing `www.ccarh.org` and `research.gold.ac.uk`
     (David's OK) would let a session read them.
  4. Older open items: mirror "jazz names first" in the site's CLAUDE.md;
     a Real Book chord-symbol check (needs a
     PDF, or OK to reach musescore.org); a short test with real people.
- **David's standing wish:** keep offering new ways to see and hear concepts
  (3D, waves, shapes). Other mockups not yet built: waves and figures, the
  gravity well, the gravity ladder.
stands, so any future session (or person) can pick up from here.

## Live

- **App:** https://lydian-chromatic-explorer.davidpetry.workers.dev/
- **Hosting:** Cloudflare Workers (free), Worker `lydian-chromatic-explorer`,
  configured by `wrangler.jsonc`. Every merge to `main` redeploys; every pull
  request gets a preview build.
- **Linked from:** David's site, on the exercises page (under Drum Studio):
  https://david-petry-site.davidpetry.workers.dev/drum-exercises
- **Tests:** `npm test` runs on every pull request (GitHub Actions).
  Unit tests, plus Playwright tests under the real security headers.

## Done

| What | Where |
|---|---|
| Design and build plan | `docs/superpowers/specs/`, `docs/superpowers/plans/` |
| Practice view: chord → Lydian tonic, parent scale, seven principal scales ingoing → outgoing, keyboard, scale runs, drone, chord loop | #1 |
| Gravity view: twelve tones by the order of tonal gravity | #1 |
| Reference view: glossary, chord table, sources | #1 |
| Strict security policy, attack tests, accessibility fixes (WCAG 2.2 AA checks, 320 px reflow, reduced motion, screen-reader announcements) | #1 |
| Independent code review: all findings fixed, minors included | #1 |
| Live address in README and CLAUDE.md | #5 |
| `wrangler.jsonc`, so preview builds work | #6 |
| Dependabot updates: setup-node 7, checkout 7, Playwright 1.65.1 | #2, #3, #4 |
| Electric-piano sound; scale cards select without playing | #7 |
| MIDI keyboard: hold a chord to set it (bass note = root, inversions understood); review fixes: uneven releases, repeated strikes, unplugging, one announcement per chord, correct spellings | #8 |
| Each scale card also reads "From C: … · C Dorian" (major-mode names), with Start on: Chord root for playback | #9 |
| MIDI accepts seventh-family chords without the 5th (G B F = G7, G B F A = G9) | #9 |
| Site `CLAUDE.md`: new apps go on Cloudflare Workers; the Explorer's live address | david-petry-site#27 |
| 7 more chord types: 7♯11, maj9, add9, maj13, m9, m11, m13 (19 in all) | #10 |
| Slash chords and a bass-note drone everywhere (Drone on: bass, Lydian tonic, root, other) | #11 |
| Learn tab: six sourced, playable sections on tonal gravity, voice leading and the bass | #11 |
| Recorded grand piano (Salamander, CC BY 3.0) with the electric piano as fallback; **Stop after** (default 30 s) fades out drones, chord loops and scale runs; drones re-strike each bar; the chord loop holds its chord for the bar; Stop cancels a press still waiting for the piano | #13 |
| 9 more chord types from Russell's Chart A: m6, m7♭5, dim (inferred), 7♯5, 7alt, m(maj7), dim7, 7♭9, 7♯9 (28 in all; 7sus4 waits) | #14 |
| Scale runs an octave lower (octave 3, on the keyboard); **Stop after** in bars (2, 4, 6, 8 or until Stop; default 8); **Drone sound**: organ (default then; the pad since #25), synth pad, upright bass (VSCO 2 CE, CC0), piano, through a shared instrument format | #15 |
| **Voicings card** in Practice: your chord in sourced piano voicings (close, drop 2, drop 3, quartal, cluster, rootless A and B; drop 2 & 4 and spread wait for sources), extra notes from the Russell parent scale, Play/Stop toggles, Play all, and a tonal-gravity reading counted from the drone note (D-7 over G: G Mixolydian) | #16 |
| Docs and the paused bookmark | #17 |
| **Voice leading into a next chord** on the Voicings card: Smooth (smallest motion, aiming at the same voicing type) and Same shape (planing), each chord heard from its own drone note, each voice's move read toward home or away by gravity rank | #18 |
| `CLAUDE.md` rule: textbook, university and academic sources first; Wikipedia only when nothing better is found, and say so | #19 |
| Voicings sources upgraded to textbooks and university pages (Hutchinson, Berklee, SF Conservatory, Harvey Mudd, Stevens, Acevedo & Rush, Feezell); **drop 2 & 4 ships** | #20 |
| **Spread voicing** (Hutchinson's five notes: root, 7th and 3rd, then two parent-scale tones, keeping the chord's own colour tones); Smooth leads five voices into a triad; keys light only for notes on the keyboard | #21 |
| Deferred minors fixed: smoother summaries, constant toggle names, Play all names the voicing, focus kept (without scrolling), organ drones in a bass-less lead, background bass retry, short pad notes, piano drone level; inversion wording; doubling sources | #22 |
| **Sus chords** sus2, sus4, 7sus2, 7sus4 with **no single parent scale**: every Lydian tonic that holds the chord, in tonal-gravity order, with "Hear from" buttons that set the drone; David's name in the header | #24 |
| **Chord loop plays the picked voicing** (Close by default); **a gentler drone**: 1 s soft start, "Hold the drone underneath" off by default, synth pad as the default sound, Stop after 2 bars by default; **Stop bar** on every view while sound plays, **Esc** stops all sound; **tempo** 88 by default and typed or slid | #25 |
| The drone's soft start is for a press from silence only; restarts while playing come straight back. **Lydian chords** (David's names): Clyd (C F♯ G), Clyd7 (C F♯ B♭, no 5th) with **two homes**, C Lydian ♭7 and F♯ Lydian, each a Hear from button, and Clydmaj7 (C F♯ G B) | #26 |

## Decisions to remember

- **Dominant chords** take the Lydian scale a whole step below the root
  (G7 → F Lydian), following two sources on Russell's derivation.
- **Only chords with two agreeing sources ship (28 types; 7sus4 waits).** The rest are
  listed in the app under "Sources differ". See `docs/theory-sources.md`.
- **Hosting is Cloudflare, never Netlify,** because David's Netlify plan
  limits deploys.
- **Sound** is the Salamander Grand Piano V3 (Alexander Holm, CC BY 3.0,
  credited in the footer and `THIRD-PARTY-NOTICES.md`): 25 notes, every
  three semitones from C1 to C7, 8 seconds each (so a bar at 40 bpm never drops out), about 2.3 MB, loaded from the app's own
  address on the first press (`connect-src 'self'`). Natural (stretch)
  tuning kept, as a real piano is tuned. Logic Pro's sounds can't be used:
  Apple's licence forbids redistributing them as samples.
- **Stop after** counts bars (2, 4, 6, 8 or until Stop; **default 2**,
  David 2026-12-04, was 8), following tempo changes; it applies to looping
  patterns only, and Learn examples always finish. Gravity counts at its
  80 bpm.
- **A gentle drone (David, 2026-12-04):** the synth pad is the default
  drone sound; "Hold the drone underneath" is off until ticked (remembered);
  a held drone swells in over 1 s when starting from silence, but not on a
  restart; a Stop bar pins to every view while sound plays and Esc stops
  everything (an Esc in a search box with text clears the search first).
- **Tempo** is 88 bpm by default, typed (Enter or leaving the box, kept to
  40–200) or slid.
- **Chord loop** plays the voicing picked beside it (Close by default,
  remembered); one that doesn't fit the chord plays Close and says so.
- **Lydian chords (David's names, no source names them):** Clyd = C F♯ G
  (C Lydian only), Clydmaj7 = C F♯ G B (C Lydian only), Clyd7 = C F♯ B♭
  with no 5th (a natural 5th clashes a half step above the ♯4). Clyd7 has
  two homes (David chose both): C Lydian ♭7 first (as 7♯11) and F♯ Lydian
  (C is its ♯4); its Hear from buttons set the drone, as the sus chords do.
- **Sus chords have no single parent scale (David):** every plain Lydian
  tonic that holds the chord is listed, most ingoing first (they run down
  in fifths); the drone note picks the one heard, and "Hear from" sets the
  drone and stays (David's choice A). 7sus2 is the sourced sus2 rule on a
  dominant 7th, labelled so.
- **Instruments** (`public/js/audio/instruments.js`) are the start of the
  future sound and arranging library: each says whether it holds or dies
  away. Organ and pad drones are one held voice; piano and bass re-strike.
- **Voicings** (David): piano first; extra notes from the Russell parent
  scale; Play is a toggle; gravity ranks are counted from the drone note,
  which is the app's convention (David's modal lens), labelled as such in
  `docs/theory-sources.md`; the wording describes and never prescribes
  ("if it's going outward, it's not necessarily going somewhere
  immediately").
- **Chords with two homes on Chart A** use the most ingoing one (David,
  2026-11-24), and the Reference table names the other. The two-source rule
  still comes first: 7♯9 uses the home both sources share (Auxiliary
  Diminished, tonic a whole step below), not the more ingoing one. Tonics a
  tritone or major third away take the spelling with fewer accidentals. The diminished
  triad ships as inferred (from m7♭5). 7sus4 waits: its pentatonic sound
  fits several Lydian tonics.
- **Two names for one scale:** Russell names a scale from the Lydian tonic
  (Cm7 → E♭ Lydian); cards also show it from the chord root (C Dorian),
  because players read it that way. Only the seven major-scale modes get
  mode names.
- **MIDI:** the bass note is the root; exact matches are tried before a
  missing 5th; rootless voicings are not guessed; chords settle 250 ms
  after the last key goes down; lifting keys never changes the chord.
- **Drone = bass note by default** (David): the slash note, or the root. Also
  Lydian tonic, chord root or any note. The bass never changes the Lydian
  analysis.
- **Learn tab** is for players arriving from David's site: every section
  names its tradition (Russell, classical or both) and cites two or more
  sources; practice ideas are labelled "Idea".
- **Model choice:** Opus (medium) for theory and feature work and reviews;
  Sonnet (medium) for small follow-ups.
- Sound starts only from a press. Picking a scale card only selects it.
  Changing the chord while something plays switches to the new chord.
  Gravity tones play over a tonic drone.

## Next step

0. **Merged since the last bookmark (10–14 December 2026):**
   - #29: grand-staff notation with tonal-gravity ranks, and jazz-style
     chord names. Its rulings stand: half-diminished shows as C–7(♭5) (ø7
     noted), minor-major as C–Δ7, Bravura renamed "LCE Notation", labels
     speak note names in words, ranks recount on a drone change, and scale
     lines show the treble staff alone when no note needs the bass clef.
   - #30, #31, #32: David's Security Standard. Layer 2 means
     `default-src 'none'`, no referrer, HSTS and `security.txt`, all
     checked on the live site.
   - #33: links to David's site at https://david-petry-site.davidpetry.workers.dev/,
     plus a fix for a test that read the live announcement too early.
   - Deferred minors from #29: source forms like "C–7♭5" and "CΔ7♯11" can't
     be typed yet (normalise ♭/♯ in `asShown`), and the sources doc wrongly
     says C–(Δ7) can; the 32 px glyph size is a literal; the 320 px test
     uses only the easy chord pair.
   - **Practice layout: merged** (#35, live 2026-12-14): chord strip,
     one Play row with Sound settings, keyboard, then Scales | Voicings
     (tabs on phones), each scale row led by its mode name with its own ▶.
   - **Learn course: complete and live** (parts A #36, B #37, C #38). David
     (2026-12-14): done means the app fully explains the concept, its
     theory, its purpose, practical exercises, inventive tension and
     release, and proper voice leading, shown on a grand staff. Voice
     leading is taught jazz and classical side by side, with planing as
     its own effect.
     - Design: `docs/superpowers/specs/2026-12-14-how-to-use-design.md`.
     - Plan: `docs/superpowers/plans/2026-12-14-how-to-use.md` (11 tasks,
       three pull requests: A = Tasks 1–5, B = 6–8, C = 9–11; each merges
       only on David's yes).
     - David chose **native** for every part.
     - **Finish line (the design's six points), all built:** 1 the
       concept ("What it is"); 2 its theory (home and away, ingoing and
       outgoing, vertical, horizontal); 3 its purpose ("Why use it", eight
       How to use it cards); 4 exercises (five drills); 5 tension and
       release (six stops); 6 voice leading (the bass stop plus seven
       rules, jazz and classical side by side with planing, each on the
       grand staff).
   - **Part A: merged and live** (#36, Tasks 1–5):
     chapters and a contents list; "What it is" and "Why use it"; every
     Learn example on the grand staff (Learn has its own Show notation
     switch; since part C it keeps its own setting and starts on, while
     Practice's starts off); eight "How to use it" cards; "Start
     here" and "What's this?" in Practice.
   - **Deferred from the part A review (small):** a sources-doc table row
     left stranded after the new subsections; cut claims listed inline
     rather than under "Sources differ, or not enough found"; contents
     links opened in a new tab land on Practice; the minor-seven card
     repeats the vertical stop's example; every staff box is a tab stop
     even when it doesn't scroll.
   - **Part B: merged and live** (#37, Tasks 6–8): five Exercises
     (gravity ladder, one scale per chorus, one sound across a ii–V, guide
     tones, two ways into the next chord) and six Tension and release stops
     (scale dial, far and near tones, pedal point, harmonic rhythm, one line
     over moving chords, suspension).
   - **Deferred from the part B review (small):** the Gravity drill
     describes keyboard steps only (add a tap route); "climb two rows down"
     wording; duplicate Try button names, and labels say Dm7 where the app
     shows D–7; a few tests could pin more; the vamp idea appears three
     times; a section's "Try it in Practice" link doesn't load its chord.
   - **Part C: merged and live** (#38, Tasks 9–11): seven voice-leading
     rules (keep common tones; guide tones; rootless voicings; no parallel
     fifths or octaves; resolve tendency tones, with Hutchinson's free
     resolution named; double the root, where the sources differ on
     strictness; planing), each with a hand-written before and after on
     the grand staff, a before naming the voices at fault. Smooth and
     Same shape now say what they follow and link to their rule. Final
     review done; its critical and important findings fixed. David's
     follow-ups, all in #38: Learn notation on by default (own setting);
     every Learn staff numbers chord tones (altered ones as ♯5, ♯11 …),
     except Far tones, near tones, which keeps ranks; the rootless rule
     plays rootless with a Play the root in the bass switch; his D–9,
     G13, CΔ13 example; and a fix for rule examples that had no tempo.
   - **Deferred from the part C review (small):** the tests check
     parallel and contrary fifths and octaves but not direct ones or
     spacing; rule example headings read "Listen: Before: …";
     Ctrl/Cmd-click on a rule link is swallowed.
   - **Left on the course:** the small deferred items above, and the two
     claims waiting on sources below.
   - #39: bigger header name and mark, a two-row phone header, a 24 px
     checkbox (UX/UI audit fixes); notation drawn 1.25 times larger, with
     chord names at 18 px semibold centred over their own notes; and no
     endless loop by default: "Until I press Stop" lasts one visit only,
     and the scale-walk exercise asks for 8 bars.
   - #40: light theme moves to an ivory page, white cards and a deep clay
     accent (`#9e4a30`, 5.7:1), with firmer card edges and soft shadows;
     the Lydian tonic sits on a raised clay-bordered tile in both themes.
     Easy navigation: every view ends with Back to top and links to the
     other views; every Learn chapter ends with Back to contents. It is a
     strong rule in CLAUDE.md. New tests cover the light theme (there were
     none), including a 5:1 sweep of all visible text on Practice and Learn.
   - **Research:** David searches Google Scholar himself and uploads
     papers as PDFs (see CLAUDE.md). Two claims wait on better sources:
     the 1953 date (Wikipedia only) and Russell's influence on modal jazz
     (left out).
   - **Optional:** the Sheet Music Analysis plugin could double-check the
     part C voice-leading examples; scores sent to it leave Claude.
   - **Repository settings (done 2026-12-14):** both repositories'
     "Protect main" rulesets require the `test` check, and private
     vulnerability reporting and Dependabot security updates are on in
     both.

0a. **Merged 16 December 2026 (all live):**
   - #42: Learn polish. Try buttons write chords as the app shows them
     (D–7, not Dm7); a section's "Try it" link loads its first chord into
     Practice; a staff box is a Tab stop only when it has something to
     scroll.
   - #43: phones. White keys 44 px and black keys 29 px; Gravity dots 44 px
     even at 320 px wide (circle radius 146, rank numbers at 194); the
     in-scale mark is now a dashed ring, so marks never overlap; Previous
     tone and Next tone buttons under the circle step the ladder and play
     each tone.
   - #44: Learn → Tension and release → "A diminished chord in between":
     CΔ7 → C♯°7 → D–7 → G7 → CΔ7. Both names (jazz "passing chord",
     classical vii°7/ii), and why there are only three diminished seventh
     chords (there are twelve diminished triads). Sources in
     `docs/theory-sources.md`.
   - #46: the six UX rules in `CLAUDE.md` (site #54 has the same).
   - #47: the accessibility statement, `public/accessibility.html`, linked
     from the footer (site #55 adds `/accessibility` and the same link at
     the end of every page).
   - #48: a second written source for the jazz name "passing chord":
     Mark Watkins (Director of Jazz Studies, BYU–Idaho), "Chord
     Progression" handout, item 23 "Diminished passing chords"
     (page 21 of 21). `docs/theory-sources.md` also records what was read
     and not cited, and what could not be reached.

   **Quick UX/UI audit, 17 December 2026 (Explorer, real browser):** four
   views × dark and light × 390, 320 and 1280 px wide (24 combinations):
   no sideways scroll, no console or policy errors, every control named,
   no image without alt text, one visible `h1` per view. Controls under
   44 px: the black piano keys (29 px wide, on purpose: above the 24 px
   WCAG 2.5.8 minimum, and keys also walk with the arrow keys) and the
   hold-tonic checkbox (24 px, but inside a 230 × 44 px label, so the
   target is 44 px). Nothing to fix. Not covered: a real screen reader, or
   people (see the open list).

0b. **Open, pick one next time (updated 17 December 2026):**
   - **Still open, easiest first:** (1) Netlify deploy previews: David
     turns them off in Netlify (Project configuration → Build & deploy →
     Deploy previews); they are harmless noise, and the old-address
     forwarding does not depend on them. (2) Real Book check, below.
     (3) A short test with real people, including a screen-reader or
     keyboard-only user; then update the "Known gaps" on both statement
     pages. (4) The Display panel decision, below. (5) GitHub link and
     CONTRIBUTING.md, below.
   - **AA stays the standard** (David, 2026-12-16: "AA is fine", "use AA
     design methods"). Every new screen follows WCAG 2.2 AA.
   - **Display panel (built 2026-12-27, see the top):** David earlier asked for
     AAA-level options for people who need them. The
     proposal waiting for his answer: a Display panel (high contrast 7:1,
     larger text, roomy spacing, motion off, big keys of 44 px or more) that
     also follows the device's own contrast and motion settings, plus an
     accessibility statement page. His open question: reading only, or
     playing the Explorer too. No overlay widgets (third-party scripts).
   - **Accessibility statement: merged and live** (#47, site #55) as
     `public/accessibility.html`, linked from the app's footer and in the same
     place on the site's pages. It says the standard (WCAG 2.2 AA), what is in
     place, the known gaps and how to report (public GitHub issue for
     access problems; private reporting stays for security). Update its
     "known gaps" when the real-people test or the Display panel happen.
   - **Six UX rules** (merged into both CLAUDE.md files in #46 and site #54), from a
     research check against WCAG 2.2, Apple, Google, NN/g and GOV.UK:
     non-text contrast 3:1 (1.4.11); reflow at 320 px and 400% zoom and
     user text spacing (1.4.10, 1.4.12); focus never hidden by sticky bars,
     no drag-only actions, help in a consistent place; a short test with
     real users including a screen-reader or keyboard-only user before a
     major release; an accessibility statement; performance targets (load
     2.5 s or less, respond 200 ms or less, no layout jumps).
   - **Polish:** done in #42 and #43, except "a couple of awkward
     phrases", never pinned down; find them in a read-through if wanted.
   - **Second source for the jazz name "passing chord":** done in #48.
     A page from *Jazzology* (Rawlins & Bahha, p. 104) or *Jazzing It Up*
     (Sokolow, p. 9) would add a printed book if David wants one.
   - **GitHub collaboration link and CONTRIBUTING.md:** recommended (a
     footer link to the repository plus a short guide); David hasn't
     answered.
   - **Real Book check:** David asked for chord-symbol sizing to follow
     published Real Book charts. Engraving manuals (MuseScore, Dorico) are
     blocked from the session and the charts are copyrighted; a PDF of a
     lead sheet David owns, or allowing musescore.org, would settle it.

1. **GitHub About section:** done. One topic is misspelled,
   `george-russel` (missing an "l"). David can fix it in the repo's About
   settings (the gear next to "About").
2. **Passing diminished chords:** done in #44 (see 0a).
3. **Later library layers:** instrument ranges and timbres, horn sections
   (big band section writing), and the tension map (inside/outside, tension
   and release, coupled with tonal gravity).
4. **Form & Gravity lab** and the **book check** (see "Open ideas" 1).
5. **Drop 2 and drop 3 still cite Wikipedia and lesson sites:** Open Music
   Theory defines them but blocks automated reading. A page number from a
   Berklee Press book (Pease & Pullig, *Modern Jazz Voicings*) would
   upgrade them.
6. **Deferred minors:**
   - from #25: the bass isn't always the lowest note under wide voicings
     (Drop 2 & 4, Quartal, Drop 3 can sit at or below the octave-2 bass, on
     the card and in the loop); a loop pick made while the piano is still
     loading applies on the next restart; the Stop bar and its padding
     flash in around one-shot Learn examples; Firefox reads a fading drone's
     level less exactly when stopped mid-swell.
   - from #24: the parent line names one tonic for a sus chord without
     "one of 5"; the chosen scale card resets on any drone change while a
     sus chord shows.
   - from #22: the summary's inner commas could be semicolons; focus falls
     to the page when the focused voicing stops applying; "Now: …" sits
     below the list, far from Play all.
   - kept by design: 7♭9's spread tops out a 3rd apart; Same shape from
     Spread into a triad reads "Not for this chord".

Working notes:
- The environment "David Petry sites" allows the research hosts used for
  theory checks: university and open-textbook sites (Puget Sound, Pressbooks,
  U of Minnesota, Harvey Mudd, Stevens, Berklee, SF Conservatory, Rutgers,
  LibreTexts, tobyrush.com, learnmusictheory.net) plus scholar.colorado.edu,
  files.mcclimon.org, www.diva-portal.org, jazzimproviser.com,
  www.italianpiano.com, www.andyfrench.co.uk and en.wikipedia.org. Pressbooks
  sites refuse automated reading even when allowed.
- Since #13 the first press loads the piano, so browser tests must wait for
  playback (`playing(page)` in `tests/e2e.test.mjs`) before reading what
  plays.
- Since #40 browser tests choose the theme they need with `setTheme(page,
  'light' | 'dark')`: Playwright reports a light device, so the app starts
  light.
- Since #25 Stop after defaults to 2 bars, so browser tests that keep working
  with the sound choose "until Stop" first (`selectOption('#stop-after',
  '0')`), or a slow CI machine fades it out mid-test.
- GitHub from Claude's session: the GitHub MCP tools are retired; use
  `gh api` (REST). Repository settings (About, topics) can't be changed from
  the session; David edits those on github.com.

## Gravity series (agreed order)

1. **Learn tab:** done and live (#11), with slash chords and the bass-note
   drone. Review fixes included: examples play what the text says (G7 → C:
   B rises, F falls), Learn and Gravity playback isn't hijacked by Practice,
   the first chord is highlighted, and the "fifths" wording is exact.
2. **Form & Gravity lab:** sections of 4–8 bars, A/B sections that change key centre or harmonic rhythm, many chords at once, heard as the big picture.
3. **Live line feedback:** notes marked by gravity rank as you play (MIDI or clicks).

## Open ideas (not started)

0. **Passing diminished chords (David, 2026-11-24):** done in #44, in Learn
   (Tension and release). The jazz name now has two written sources (#48).

1. **Book check:** with Russell's 4th edition (or Baker), confirm or correct:
   - 7♯9's home (Auxiliary Diminished II in the app; Chart A also lists
     Lydian Diminished VII);
   - dim7's tonic (Lydian Diminished +IV; the second source names no mode);
   - the diminished triad (shipped as inferred, David's choice);
   - 7sus4, the one chord still pending (its pentatonic sound fits
     several Lydian tonics);
   - the dominant mapping (G7 → F Lydian);
   - positions 8–11 of the order of tonal gravity (inferred);
   - how Russell analyses a bass outside the parent scale (D/C). The app
     currently keeps the chord's own parent and says so.
2. **More MIDI** (David chose these out for now): lighting the on-screen
   keys from MIDI, inside/outside feedback while playing, playing MIDI
   notes through the app's sound.
3. **Horizontal scales:** the theory's horizontal side isn't in the app yet.
4. **Custom domain** (for example `lydian.<your domain>`), if David buys one.
5. **Cloudflare API connector** (`https://mcp.cloudflare.com/mcp`), which
   could read build logs. David chose to keep using the older Cloudflare
   Developer Platform connector, which works for status checks.
6. **Mode names beyond the major modes** (melodic-minor and other modes):
   names vary between sources, so they would need sourcing first.
