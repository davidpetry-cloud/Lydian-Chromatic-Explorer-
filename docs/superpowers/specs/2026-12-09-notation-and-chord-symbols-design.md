# Grand-staff notation and standard chord symbols: design

Asked for by David on 2026-12-09. This design has two parts that ship
together: the voicings shown on a grand staff, and one standard way of
writing chord symbols across the app.

## Intent and why

- **Notation:** "the voicings of the drop 2 and other voicings should have
  the ability to be read using a grand staff (treble and bass clefs)."
  Pianists and arrangers read voicings as notation. A staff shows at a
  glance what drop 2, a spread or a cluster does to the spacing, which the
  note names alone don't.
- **Chord symbols:** "create nomenclature that is standard for chord
  changes such as C7, G7#9". Today the app echoes whatever was typed, so
  one chord can appear as "G7#9" in one place and "G7♯9" in another. David
  chose the **Berklee / jazz-symbol style** "if possible; if not, lead
  sheet / Real Book".

## Decided by David (2026-12-09)

1. **Show only.** The staff displays notes; players don't write on it (no
   staff editor yet).
2. **Split by pitch.** Middle C (C4) and above go on the treble staff;
   below middle C goes on the bass staff. The chord's octave-2 bass note
   is always on the bass staff.
3. **Behind a "Show notation" switch.** Off by default and remembered,
   like the other settings.
4. **The jazz-symbol style** for chord symbols, where two sources agree;
   otherwise the lead-sheet style for that chord, saying so.
5. **Our own notation code,** not a library (David: "should I just design
   a staff creator for this app?").

## Tonal gravity, vertically and horizontally (David, 2026-12-09)

David: "the idea is to have the user have the ability to see the tonal
gravity harmonically (vertically) and also from a linear point of view
(horizontal)." So the staff carries gravity, not just pitches:

- **Vertical (harmonic):** each voicing's stacked chord shows every note's
  gravity rank beside its notehead, on the right, so you read the chord's
  ingoing and outgoing tones from bottom to top. This is the row's existing
  "ranks 1 · 2 · 10 · 9" made visible note by note.
- **Horizontal (linear):** each scale card on Practice gets a one-line
  grand staff of its mode, starting from the chord's root, as a row of
  whole notes with each note's gravity rank under it.
  - The chord's own tones are marked (a filled ring around the notehead
    and "chord tone" in the accessible name), so you see where the
    harmony sits inside the line.
  - It is the same notes as the card's "From D: D E F G A B C" text, the
    same spelling, and behind the same "Show notation" switch.
- **Ranks are numbers, never colour alone.** A gentle tint (darker for
  ingoing, lighter for outgoing, from the app's tokens) may sit behind
  the numbers, but the number always carries the meaning.
- **Screen readers** hear each note with its rank, e.g. "D, rank 1; A,
  rank 2; C, rank 10; F, rank 9".
- **Layout direction (for the later layout redesign):** vertical (the
  voicings) and horizontal (the scale lines) become the two halves of
  Practice, both close to the keyboard. This design doesn't move cards
  yet.

## What the player sees

```
 Voicings of D–7 … [ ] Show notation          ← the switch, in the card header

 Drop 2                         [▶ Play]
 ┌ 𝄞 ═══════o═══  ┐            D A C F over D
 │ 𝄢 ══o══o═════  │            ranks 1·2·10·9 …
 └ (bass D2)      ┘
```

- With the switch on, each voicing row and each "Into a next chord" row
  shows a small grand staff beside its note names.
  - Each voicing is one stacked chord of whole notes.
  - Each lead row shows two chords side by side, the current and the next,
    so every voice's move can be followed by eye.
  - The note names stay as text beside the staff.
- **Spelling:** notes are spelled exactly as the row's text spells them
  (the chord's own spelling, the parent scale's for extra notes).
- **Placement:**
  - Accidentals sit to the left, offset into columns so they never
    collide.
  - Seconds (a cluster's neighbouring notes) put their noteheads on
    opposite sides of the stem line, the standard engraving rule.
  - Ledger lines are drawn as needed.
- **Above the staff:** the chord symbol in the new standard style.
- **Accessibility:**
  - Each staff is an image with a text name listing its notes, low to high,
    by staff, e.g. "Bass staff: D2, D3, A3. Treble staff: C4, F4."
  - The visible note names remain, so nothing depends on reading
    notation.
  - Contrast and colours use the app's tokens, in both light and dark
    themes.
- **Small screens:** the staff sits above the note names and fits a
  320 px screen without sideways scrolling.

## Chord symbols (nomenclature)

- **One display spelling per chord type,** used everywhere a chord is
  named: card headings, the staff, Reference, the loop, lead and Now
  playing labels, MIDI results and announcements.
- **Typing doesn't change.** Every spelling the app accepts today still
  parses (`G7#9`, `Gmaj7`, `Gm7b5`, `Gø`, `Gdim7`…). Only the displayed
  name is standardised.
- **Proposed jazz-symbol spellings** (C as the example; each needs two
  agreeing sources in `docs/theory-sources.md`):

| Type | Shown as | First sources found |
|---|---|---|
| major 7 / 9 / 13, maj7♯11, maj7♯5 | CΔ7, CΔ9, CΔ13, CΔ7(♯11), CΔ7(♯5) | Hutchinson §31.1 ("maj" or Δ); jazz charts |
| minor 7 / 9 / 11 / 13, m6, m(maj7), minor | C–7, C–9, C–11, C–13, C–6, C–(Δ7), C– | Hutchinson §31.1 ("m" or –); Berklee Book of Jazz Harmony (–7) |
| half-diminished | Cø7 | Hutchinson §31.1 (ø7 = m7(♭5)); OMT handout (ø) |
| diminished 7, diminished | C°7, C° | OMT handout (°7); Berklee Book of Jazz Harmony (°7) |
| augmented, 7♯5 | C+, C+7 | Hutchinson §31.1 (+, C+7) |
| altered tones | C7(♭9), C7(♯9), C7(♯11) | Hutchinson §31.1 (parentheses) |
| unchanged | C, C7, C9, C13, C6, C6/9, Cadd9, C7alt, Csus4, Csus2, C7sus4, C7sus2, slash chords | the same in both styles |
| David's Lydian chords | Clyd, Clyd7, ClydΔ7 | David's names, kept |

- **Fallback:** a row that can't reach two agreeing sources uses the
  lead-sheet spelling (Cmaj7, Cm7, Cm7(♭5), Cdim7), and the sources doc
  says so.
- **Accidentals** in symbols always use ♯ and ♭, never # and b.

## The notation component (how)

- A pure layout module, `public/js/theory/staff.js` (or `notation/`):
  - **Input:** notes (spelled Notes with an octave) and an optional chord
    symbol.
  - **Output:** positions (staff, step, accidental column, notehead side,
    ledger lines).
  - It has no DOM, so it can be unit-tested.
- A view module that draws that layout as SVG with `createElementNS`.
  There is no `innerHTML`, no inline styles (classes styled in `app.css`)
  and no inline script.
- **Symbols:** clefs, noteheads and accidentals come from **Bravura**
  (SMuFL), the standard free notation font (SIL Open Font License).
  - It is self-hosted in `public/fonts/`, which `font-src 'self'` already
    allows.
  - A subset holding only the glyphs needed keeps it small.
  - It is recorded in `THIRD-PARTY-NOTICES.md`.
  - *My call:* if the subset can't be made cleanly, a hand-drawn clef in
    SVG paths is the fallback.
- **Pitch → staff step** is computed from the spelled note (letter +
  octave), never hand-written.

## Approaches considered

- **Our own SVG renderer + Bravura** (chosen). It is small, fits the
  strict security policy, uses the app's tokens and grows with the app
  (leads, then scale runs, then a future score writer).
- **A notation library (VexFlow, abcjs):** capable, but much larger for a
  single chord, and it adds third-party code to keep pinned and patched.
- **The Play Sheet Music connector:** useful for previewing during design,
  but it isn't part of the app.

## Non-goals

- Writing notes on the staff (the staff editor) — later.
- Rhythm, bars, key signatures, and animated playback on the staff —
  later, built on this component. (Scale lines are now in scope, as
  whole notes with ranks.)
- Changing how chords are typed or recognised.

## Anti-goals

- A notation picture that a screen-reader user can't get the notes from.
- A symbol style that no source supports.
- Third-party code, or any request off the site.

## Constraints

- All of `CLAUDE.md` applies:
  - strict CSP; no inline code or styles; tokens only
  - `localStorage` only via `prefs.js`
  - a source per theory row; textbooks first
  - WCAG 2.2 AA; 320 px reflow
- `npm test` before each commit. The accessibility-review and
  security-review skills run before merging, since this adds new UI.

## Settled after the builder check (my calls, for David to check)

1. **Where the standard name lives:** a new display name, not a changed
   `chord.symbol`.
   - `chordName(chord)` (and `chord.display`) gives "C–7".
   - `chord.symbol` stays the typed form, so the chord field never changes
     what you typed, change detection is untouched, and the existing tests
     stay a regression net.
   - Everything shown to people uses the display name.
2. **Displayed names can be typed back:** the parser also accepts every
   displayed form (en dash –, Δ, ø, °, and the parenthesised alterations
   such as 7(♯9) and Δ7(♯11)), so copying a name from the app into the
   field works.
3. **Sources and fallback:**
   - Each symbol row gets two agreeing sources in `docs/theory-sources.md`
     before it ships in jazz style.
   - A row without them uses the lead-sheet spelling, and the Reference
     table's note for that chord type says "shown in lead-sheet style:
     sources differ", so the app says so, as CLAUDE.md asks.
   - 7alt stays "C7alt". The Lydian major 7 follows the style as
     "ClydΔ7"; Clyd and Clyd7 are unchanged.
4. **Screen readers:** a second formatter, `spokenChord(chord)`, gives
   "C minor 7", "C major 7, sharp 11", "C half-diminished 7" and so on.
   - It is used for every accessible name, the staff images and the live
     announcements, because Δ, –, ø and ° are read unreliably.
   - Visible text uses the symbols. The app's fonts are checked for Δ, ø
     and °; if one is missing, the system font fallback is acceptable.
5. **Spelling the staff:**
   - The spelling that voicings.js and lead.js each do today moves into one
     shared helper. It returns spelled notes with octaves for a list of MIDI
     numbers, and both the row text and the staff use it, so they can't
     disagree.
   - A spelled note's octave follows its letter (B♯3 sounds as MIDI 60;
     C♭5 as MIDI 71).
6. **On the staff:**
   - The octave-2 bass is drawn as its own whole note on the bass staff,
     even when a voicing note has the same letter in another octave.
   - Lead rows draw each chord with its own bass.
   - Ledger lines handle C2 to G5. There are no 8va signs for now.
7. **One switch:** "Show notation" in the Voicings card header controls
   every staff, voicings and leads alike, saved as `lce.showNotation` via
   `prefs.js`.
   - Only Voicings and Into a next chord get staves; other views just use
     the standard names.
   - Turning it on or off makes no announcement; the switch's pressed state
     says it. With the switch off, the layout is as today.
8. **Bravura:**
   - It is fetched only through allowed channels: the package registry, or
     Steinberg's public repository.
   - It is subset by hand to the glyphs needed: G and F clefs, the whole
     notehead, and the sharp, flat, natural, double-sharp and double-flat
     signs. The subset is committed with its OFL licence text and a
     THIRD-PARTY-NOTICES entry.
   - The glyphs are drawn as SVG `<text>` from that font, and the tests
     wait for the font to load.
   - If no licensed copy can be obtained that way, the symbols are drawn as
     original SVG paths instead, and I'll tell David.
9. **Size:**
   - Lead rows put the two chords side by side and fit 320 px without any
     scrolling, inside the staff or on the page.
   - The staff image has `role="img"` and a text name, and the note names
     stay visible.
   - Playing state stays on the row (as now); the staff doesn't animate.
10. **Tests and docs:**
    - The existing symbol tests stay as typed-form checks. A table-driven
      test covers every chord type's display and spoken names.
    - The Reference table shows the display name in its example column;
      the type labels are unchanged.
    - No `_headers` change. `SECURITY.md` gains a line about the
      self-hosted notation font.

## Left to the builder

- Exact staff size, spacing and where the switch sits in the card header.
- The Bravura subset method.
- Test details: layout unit tests for ledger lines, seconds, accidental
  columns and the split at middle C, plus e2e tests for the switch, the
  text names and 320 px.
