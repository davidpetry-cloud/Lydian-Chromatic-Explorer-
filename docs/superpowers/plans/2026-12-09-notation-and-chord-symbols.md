# Grand-staff notation and chord symbols Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show every chord in a standard jazz-symbol name, and, behind a
"Show notation" switch, draw each voicing, each lead and each scale card
on a grand staff with every note's tonal-gravity rank: vertically (the
chord) and horizontally (the mode as a line).

**Architecture:**
- Chord names come from a per-quality `display` and `spoken` field in
  `chords.js`. The typed `chord.symbol` stays unchanged.
- One shared speller turns MIDI numbers into spelled notes with octaves.
- A pure layout module (`theory/staff.js`) turns spelled notes into staff
  positions.
- One view module (`views/staff-view.js`) draws them as SVG with a
  self-hosted Bravura subset.
- Voicings, Lead and the Practice scale cards call the view when the
  switch is on.

**Tech Stack:** plain ES modules, SVG via `createElementNS`, CSS in
`public/css/app.css`, `node --test` and Playwright (`npm test`).

**Spec:** `docs/superpowers/specs/2026-12-09-notation-and-chord-symbols-design.md`

## Global Constraints

- No inline `<script>`, `on…=`, `<style>` or `style=""`. SVG attributes
  for geometry (`x`, `y`, `width`, `d`) are fine; colour and font come from
  classes in `app.css`, using the tokens in `tokens.css`.
- No network request off the site; the font is served from
  `public/fonts/`. No `_headers` change.
- `localStorage` only via `public/js/prefs.js`: the new key is
  `lce.showNotation`, default `false`.
- Accidentals in shown names are ♯ and ♭, never # and b. The minor sign
  is the en dash `–` (U+2013).
- Ranks are numbers, never colour alone. Every staff is `role="img"`
  with a text name, and the visible note names stay.
- 320 px wide with no sideways scrolling (WCAG 2.2 AA reflow).
- A source per theory row in `docs/theory-sources.md`, textbooks first.
  A symbol family ships in jazz style only with two agreeing sources;
  otherwise it uses the lead-sheet column below.
- Record Bravura in `THIRD-PARTY-NOTICES.md` with its OFL text.
- Run `npm test` before every commit.

## Review Focus

1. **Enharmonic and double-accidental notes** (B♯3, C♭5, F𝄪4, B𝄫3)
   must sit on their letter's line or space, in their letter's octave.
   Pinned in Task 2 and Task 3.
2. **Slash chords** (D–7/G) must show the bass as its own note on the bass
   staff, even when a voicing note shares its letter in another octave.
   The name must read back from the field. Pinned in Task 1 and Task 4.
3. **Names copied from the app** must parse when typed back: "C–7",
   "CΔ7(♯11)", "C7(♯9)", "Cø7", "C°7", "D–7/G", with or without spaces.
   Pinned in Task 1.
4. **A lead row at 320 px** with the switch on (two chords side by side)
   must not scroll sideways, and neither may the page. Pinned in Task 4.
5. **Toggling notation while a voicing plays** must keep the sound
   playing and keep focus on the switch. Pinned in Task 4.

---

### Task 1: Standard chord names (display and spoken)

**Files:**
- Modify: `public/js/theory/chords.js` (rows, `ALIAS_TO_ID`, exports)
- Modify: `public/js/views/voicings.js:39,82,89`, `lead.js:56,111`,
  `practice.js:121,127,130,252,253,285,301`, `reference.js:59,62`,
  `learn.js:54,76`, `midi-panel.js:33`
- Modify: `docs/theory-sources.md` (a "Chord symbols" table)
- Test: `tests/chords.test.mjs`, `tests/e2e.test.mjs`

**Interfaces:**
- Produces:
  - `chordName(chord) → string`, e.g. "D–7/G"
  - `spokenChord(chord) → string`, e.g. "D minor 7, over G"
  - each quality gains `display`, `spoken`, and
    `symbolStyle: 'jazz' | 'lead-sheet'`
- `chord.symbol` is unchanged (typed form; `chord-input.js:71` keeps
  using it).

The table (`display` = jazz; `fallback` = lead-sheet, used when a family
lacks two sources):

| id | display | fallback | spoken |
|---|---|---|---|
| maj | `` | `` | major |
| maj7 / maj9 / maj13 | Δ7 / Δ9 / Δ13 | maj7 / maj9 / maj13 | major 7 / major 9 / major 13 |
| maj7s11 / maj7s5 | Δ7(♯11) / Δ7(♯5) | maj7(♯11) / maj7(♯5) | major 7, sharp 11 / major 7, sharp 5 |
| m / m6 / m7 / m9 / m11 / m13 | – / –6 / –7 / –9 / –11 / –13 | m / m6 / m7 / m9 / m11 / m13 | minor / minor 6 / minor 7 / … |
| mmaj7 | –(Δ7) | m(maj7) | minor, major 7 |
| m7b5 | ø7 | m7(♭5) | half-diminished 7 |
| dim / dim7 | ° / °7 | dim / dim7 | diminished / diminished 7 |
| aug / 7s5 | + / +7 | aug / 7(♯5) | augmented / augmented 7 |
| 7b9 / 7s9 / 7s11 | 7(♭9) / 7(♯9) / 7(♯11) | same | 7, flat 9 / 7, sharp 9 / 7, sharp 11 |
| 6, 69, 7, 9, 13, add9, 7alt | 6, 6/9, 7, 9, 13, add9, 7alt | same | 6 / 6 9 / 7 / 9 / 13 / add 9 / 7 altered |
| sus4, sus2, 7sus4, 7sus2 | unchanged | same | sus 4 / sus 2 / 7 sus 4 / 7 sus 2 |
| lyd, lyd7, lydmaj7 | lyd, lyd7, lydΔ7 | lyd, lyd7, lydmaj7 | Lydian / Lydian 7 / Lydian major 7 |

- [ ] **Step 1: Record sources.**
  - Add a "Chord symbols" table to `docs/theory-sources.md`, one row per
    family: Δ, –, ø, °, +, and parenthesised alterations.
  - Known now:
    - Hutchinson §31.1 "Jazz Chord Basics": "maj" or Δ, "m" or –,
      ø7 = m7(♭5), +, parentheses.
    - Open Music Theory lead-sheet handout: ø, °7.
    - *The Berklee Book of Jazz Harmony* (Berklee Press 2013): –7, °7.
      Cite only; don't use the unofficial copy online.
  - Search textbooks first for a second source for Δ, +, and parentheses.
  - A family still at one source uses its fallback column
    (`symbolStyle: 'lead-sheet'`), and the row says so. Tell David which
    families fell back.

- [ ] **Step 2: Write the failing tests** in `tests/chords.test.mjs`
  - `every quality has a display name and a spoken name`: table-driven
    over the table above. Assert `chordName(parseChord('C' + alias))`
    equals `'C' + expected`, where expected is the display column, or the
    fallback column for rows marked lead-sheet in Step 1. Assert
    `spokenChord` equals `'C ' + spoken` (just `'C major'` for maj).
  - `names copied from the app parse back`: for every supported quality,
    `parseChord(chordName(c)).quality === c.quality`. Also
    `parseChord('D–7/G')` gives quality m7 with bass G and
    `chordName === 'D–7/G'`, and `parseChord('C 7 (♯9)').quality === '7s9'`.
  - `the typed symbol is kept`: `parseChord('Dm7').symbol === 'Dm7'`
    while `chordName(...) === 'D–7'`.
  - `slash chords speak their bass`:
    `spokenChord(parseChord('Dm7/G')) === 'D minor 7, over G'`.

- [ ] **Step 3: Run** `node --test tests/chords.test.mjs`. Expected: the
  new tests FAIL with "chordName is not a function" or similar.

- [ ] **Step 4: Implement in `chords.js`.**
  - Add `display`, `spoken` and `symbolStyle` to `q()` through its
    options object.
  - `ALIAS_TO_ID` also maps each row's `display`.
  - `parseChord` normalises the quality text before lookup: `−`/`–` → `-`
    only when no alias matches as typed. Parentheses are dropped only
    around a ♯/♭/#/b alteration, so `(add9)` and `m(maj7)` still match
    their own aliases.
  - `chordName` uses `noteName(root)` + display + `/` + `noteName(bass)`
    for slash chords.
  - `spokenChord` uses `spokenName` from `notes.js` + `' '` + spoken, then
    `', over '` + `spokenName(bass)` for slash chords.

- [ ] **Step 5: Use `chordName` everywhere a chord is shown,** at the
  view lines listed under Files.
  - Visible text and transport `label`s use `chordName`.
  - Live-region announcements (`practice.js:301`) and accessible names
    use `spokenChord`.
  - Reference: the example cell shows `chordName`, and the haystack keeps
    `chord.symbol` and the aliases, so searching "maj7" still finds the
    row. A `lead-sheet` row appends "Shown in lead-sheet style: sources
    differ." to its note cell.
  - Add `test('chord names are shown in jazz style', …)` to
    `tests/e2e.test.mjs`: type `Dm7`, then assert `#h-voicings` reads
    "Voicings of D–7" and `#chord-name` contains "D–7". Use the actual
    style if Step 1 changed it.

- [ ] **Step 6: Run** `npm test`. Expected: all pass (353 before + new).
  Existing e2e assertions that read a heading with a typed symbol
  (e.g. "Voicings of Cmaj7") are updated to the display name.

- [ ] **Step 7: Commit** — `git commit -m "Chord names in jazz-symbol style, spoken names for screen readers"`

---

### Task 2: One shared speller with octaves

**Files:**
- Create: `public/js/theory/spelling.js`
- Modify: `public/js/views/voicings.js:34-37` and `lead.js:11,19-23`
  (remove their own `SHARPS` spellers)
- Test: `tests/notes.test.mjs`

**Interfaces:**
- Consumes: `pc`, `noteName` from `notes.js`.
- Produces:
  - `spellMidi(midi: number, spellings: Note[]) → SpelledNote`, where
    `SpelledNote = { letter, acc, octave, midi }`
  - `spellerFor(chord, centre) → (midi) => SpelledNote`, using
    `chordNotes(chord)` then `lydianAnalysis(chord, { centre }).parentNotes`
  - `spelledName(s) → "B♯3"`

- [ ] **Step 1: Write the failing tests**
  - `spellMidi takes the first spelling with the same pitch class`:
    `spellMidi(61, [{letter:'D',acc:-1}])` → D♭4.
  - `with no spelling, it falls back to the app's sharps/flats table`
    (C, C♯, D, E♭, E, F, F♯, G, A♭, A, B♭, B): `spellMidi(63, [])` → E♭4.
  - `the octave follows the letter`: B♯ at 60 → octave 3; C♭ at 71 →
    octave 5; F𝄪 (acc 2) at 67 → octave 4; B𝄫 at 57 → octave 3.
  - `spelledName` gives "B♯3", "C♭5".

- [ ] **Step 2: Run** `node --test tests/notes.test.mjs`. Expected: FAIL,
  module not found.

- [ ] **Step 3: Implement.** The octave is
  `Math.floor((midi - (LETTER_PC[letter] + acc)) / 12) - 1`, so B♯ at 60
  gives 3. Export `LETTER_PC` from `notes.js` if needed.

- [ ] **Step 4: Switch Voicings and Lead to `spellerFor`.** They join
  `spelledName` minus the octave (`noteName`) for the row text, so the
  row text is unchanged. Run `npm test`: all pass.

- [ ] **Step 5: Commit** — `git commit -m "One shared speller for row text and the staff"`

---

### Task 3: Staff layout (pure)

**Files:**
- Create: `public/js/theory/staff.js`
- Test: `tests/staff.test.mjs`

**Interfaces:**
- Consumes: `SpelledNote` from Task 2.
- Produces:
  - `staffStep(s: SpelledNote) → number`: a diatonic step with C4 = 0,
    D4 = 1, B3 = −1. It is `(octave − 4) * 7 + 'CDEFGAB'.indexOf(letter)`.
  - `STAFF_LINES = { treble: [2, 4, 6, 8, 10], bass: [-10, -8, -6, -4, -2] }`
    (E4 G4 B4 D5 F5 / G2 B2 D3 F3 A3)
  - `layoutChord(notes: SpelledNote[]) → { treble: Placed[], bass: Placed[] }`
  - `layoutLine(notes: SpelledNote[]) → Placed[]`, the notes in order,
    each with `column` = its index
  - `Placed = { note, staff: 'treble'|'bass', step, side: 0|1,
    accColumn: number|null, ledgers: number[] }`

- [ ] **Step 1: Write the failing tests** in `tests/staff.test.mjs`
  - `split by pitch at middle C`: MIDI ≥ 60 goes to treble, below goes
    to bass. B♯3 (MIDI 60) is on treble at step −1, with ledger [0].
  - `ledger lines`:
    - treble C4 → [0]
    - treble A5 (step 12) → [12]
    - bass C2 (step −14) → [−12, −14]
    - bass E2 (step −12) → [−12]
    - D3 (step −6) → []
  - `seconds alternate sides`: C4 D4 E4 (steps 0, 1, 2) give sides 0, 1, 0.
  - `accidentals take columns`:
    - two accidentals a sixth or more apart (steps differ ≥ 5) share
      column 0
    - closer ones get columns 0 and 1, the top note taking column 0
    - natural notes get `accColumn: null`
  - `a line keeps order`: `layoutLine` of D4 E4 F4 G4 A4 B4 C5 gives
    columns 0–6, all treble.

- [ ] **Step 2: Run** `node --test tests/staff.test.mjs`. Expected: FAIL.

- [ ] **Step 3: Implement.**
  - Ledgers: on treble, every even step from 0 down to the note's step
    when the step ≤ 0, and from 12 up when the step ≥ 12. On bass, every
    even step from 0 up when the step ≥ 0, and from −12 down when the
    step ≤ −12.
  - Sides: walk each staff low to high; a note one step above a note on
    side 0 takes side 1.
  - Accidental columns: walk high to low; put each accidental in the
    lowest column whose last note is ≥ 5 steps above it.

- [ ] **Step 4: Run** the test: PASS. Then `npm test`.

- [ ] **Step 5: Commit** — `git commit -m "Staff layout: steps, ledgers, seconds and accidental columns"`

---

### Task 4: Drawing the staff, the switch, and the three places it shows

**Files:**
- Create: `public/js/views/staff-view.js`
- Create: `public/fonts/bravura-notation.woff2` (subset) and
  `public/fonts/OFL-bravura.txt`
- Modify: `public/fonts/fonts.css` (`@font-face` 'Bravura', `font-display: block`)
- Modify: `public/css/app.css` (`.staff`, `.staff-line`, `.staff-glyph`,
  `.staff-rank`, `.staff-ring`, `.staff-symbol`; colours from tokens;
  `max-width: 100%`)
- Modify: `public/index.html:162` (add the switch beside Play all)
- Modify: `public/js/prefs.js` (`showNotationPref`)
- Modify: `public/js/views/voicings.js`, `lead.js`, `practice.js`
  (`renderLadder`)
- Modify: `THIRD-PARTY-NOTICES.md`, `SECURITY.md`, `README.md`
- Test: `tests/core.test.mjs`, `tests/e2e.test.mjs`

**Interfaces:**
- Consumes: `layoutChord`, `layoutLine`, `STAFF_LINES` (Task 3);
  `spellerFor`, `spelledName` (Task 2); `chordName` (Task 1);
  `rankFrom(centre, pc)` from `reading.js`.
- Produces:
  - `drawStaff({ chords: [{ notes: SpelledNote[], ranks: number[], symbol?: string }], label: string }) → SVGSVGElement`.
    This is the vertical view: one stacked chord per entry, side by side,
    with ranks to the right of each notehead.
  - `drawLine({ notes: SpelledNote[], ranks: number[], chordTones: Set<number>, label: string }) → SVGSVGElement`.
    This is the horizontal view: ranks under each note, chord tones (by
    pitch class) ringed.
  - `staffLabel(placedWithRanks) → string`, e.g.
    "Bass staff: D2 rank 1, D3 rank 1, A3 rank 2. Treble staff: C4 rank 10, F4 rank 9."
  - `showNotationPref() → boolean`

- [ ] **Step 1: Get the font.**
  - Download `redist/otf/Bravura.otf` and the licence file from
    `https://github.com/steinbergmedia/bravura`, to a fresh scratch
    folder.
  - Run `pip install fonttools brotli`.
  - Run `pyftsubset Bravura.otf --unicodes=U+E050,U+E062,U+E0A2,U+E260-E264 --flavor=woff2 --output-file=public/fonts/bravura-notation.woff2`.
    Those glyphs are the G clef, F clef, whole note, flat, natural, sharp,
    double sharp and double flat.
  - Copy the OFL text to `public/fonts/OFL-bravura.txt`.
  - Add a `THIRD-PARTY-NOTICES.md` row: Bravura, Steinberg Media
    Technologies GmbH, `public/fonts/OFL-bravura.txt`.
  - If the download fails, draw the clefs and accidentals as original SVG
    paths in `staff-view.js`, and say so in the PR for David.

- [ ] **Step 2: Write the failing tests**
  - `tests/core.test.mjs`: `showNotationPref defaults to false and reads
    true` (mirror the `holdDronePref` test).
  - `tests/e2e.test.mjs`. Every test runs under the real headers and
    asserts `problems` is empty, then awaits `document.fonts.ready` before
    measuring.
    - `notation is off by default and remembered`:
      - No `#voicings svg.staff` on load.
      - Click `#show-notation`: `aria-pressed="true"`, and every playable
        voicing row has one `svg.staff[role="img"]`.
      - Reload: it is still on.
    - `a voicing's staff names its notes and ranks`:
      - Type `Dm7`, then turn notation on.
      - The Drop 2 row's svg `aria-label` starts "Bass staff: D2 rank" and
        contains "Treble staff:".
      - The row has as many `.staff-rank` texts as notes plus the bass.
    - `a slash chord keeps its bass on the bass staff`: with `Dm7/G`,
      the Close row's label starts "Bass staff: G2".
    - `scale cards show the mode as a line with ranks`:
      - With notation on, each `.ladder li` has an `svg.staff-line-view`
        outside its button.
      - The first card's label lists seven notes from the chord root, each
        with "rank".
      - It has `.staff-ring` elements, one for each chord tone found in the
        line.
    - `a lead row fits 320 px`:
      - At 320 × 800, with notation on, open "Into a next chord" with `G7`.
      - `document.documentElement.scrollWidth <= 320`.
      - Every `svg.staff`'s bounding width ≤ its row's width.
    - `toggling notation keeps the sound and the focus`:
      - Choose "until Stop" for Stop after, play Close, then click
        `#show-notation`.
      - The transport is still playing, and
        `document.activeElement.id === 'show-notation'`.

- [ ] **Step 3: Run**
  `node --test --test-name-pattern="notation|staff|scale cards show|lead row fits" tests/e2e.test.mjs`.
  Expected: FAIL.

- [ ] **Step 4: Implement `staff-view.js`.**
  - Geometry:
    - staff space 8 px; Bravura `font-size` 32 px (SMuFL: 1 em = 4
      spaces)
    - the treble top line (step 10) at y = 24
    - y(step) = 24 + (10 − step) × 4 for treble; the bass staff starts
      48 px lower
  - Glyphs:
    - the G clef's baseline sits on the G4 line (step 4)
    - the F clef's on the F3 line (step −4)
    - noteheads' baseline at the note's y
  - Placement:
    - accidental columns 10 px apart to the left
    - side 1 noteheads 11 px right
  - Ranks: small `<text class="staff-rank">` to the right of each
    notehead (chord), or under the bass staff (line).
  - Build only with `document.createElementNS`; set `role="img"` and
    `aria-label`, and mark every child `aria-hidden="true"`.
  - Use `viewBox` with `width="100%"`, so it shrinks on small screens.

- [ ] **Step 5: Wire it in.**
  - The switch: `<button class="btn" id="show-notation" type="button" aria-pressed="false">Show notation</button>`
    in the Voicings card header. Pressing it writes `lce.showNotation`
    and re-renders Voicings, Lead and the ladder. It doesn't stop or
    restart sound.
  - Voicings: a row's chord is `[36 + pc(bass), ...v.midis]`, spelled
    with `spellerFor`. Ranks are `rankFrom(centre, m % 12)` per note, and
    the symbol is `chordName(chord)`.
  - Lead: the "from" and "to" chords each get their own bass and speller,
    with symbols `chordName(chord)` and `chordName(next)`.
  - Ladder: `ascendingMidis(modeFrom(row.notes, root).notes, 4)` without
    its closing octave, spelled from `row.notes`. Ranks come from the
    drone centre, and `chordTones` are the chord's pitch classes. Append
    the line after the button, inside the `li`.

- [ ] **Step 6: Run** `npm test`. Expected: all pass. Take one 320 px and
  one 1280 px screenshot of Practice with notation on, to look at
  (deviceScaleFactor 1), and fix anything that overlaps.

- [ ] **Step 7: Docs.**
  - `SECURITY.md`: one line saying the notation font is self-hosted and
    `lce.showNotation` is stored via prefs.
  - `README.md`: one feature line covering notation and the jazz-style
    names.

- [ ] **Step 8: Commit** — `git commit -m "Grand-staff notation with gravity ranks, behind a Show notation switch"`

---

## After the tasks

- A fresh reviewer (Opus) checks the whole branch against the spec.
  Then run the `design:accessibility-review` and `security-review`
  skills, since this adds new UI. Fix important findings test-first.
- Update `docs/PROGRESS.md`, then push to PR #29 and mark it ready when
  David asks to merge.
