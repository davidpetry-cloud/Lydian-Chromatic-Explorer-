# Scale on the staff: design

Approved by David, 2026-12-22 ("Build grand staff").

**Why:** "use notation using a grand staff showing the scales, when the user
changes keys or chords, the notation should be able to transpose the notation."

**What:** a card on Practice, under the Keyboard, always visible.

- The chosen scale, one octave closing on its first note, for both hands:
  right hand on the treble staff, left hand on the bass staff an octave or
  more lower, in the octave that needs the fewest ledger lines.
- It redraws when the chord (picked, typed or played by MIDI), the chosen
  scale, "Start on" or the drone note changes.
- It starts on the chord root or the Lydian tonic ("Start on"). When the
  root isn't in the scale it starts on the tonic and says so.
- Accidentals beside the notes, no key signature: several of the seven
  scales match no standard one. A natural sign cancels an accidental on the
  same line or space (E♭ then E), on the scale cards' staves too.
- Gravity rank under each note, counted from the drone note; chord tones
  ringed, as on the keyboard.
- Added after launch (David, 2026-12-22: "clarify that the numbers are
  gravity ranks not scale degrees, maybe we can show both"): two named rows,
  Degree and Gravity. Degrees compare each note with the major scale on the
  staff's first note (Lydian 1 2 3 ♯4 5 6 7 8). With notation on, the scale
  cards say their numbers are gravity ranks.
- Notes light as they sound (David, 2026-12-22, "Light up played notes"): an
  outlined band behind both hands and their two numbers. A scale run lights by
  place in the scale; a chord or pressed key lights every place it appears.
  The band moves rather than blinks, clears on Stop, and is off under reduced
  motion. On a small phone the staff box, never the page, scrolls to it.
- Gravity is drawn, not numbered (David, 2026-12-22: "I want the gravity badges
  to have different ranking scheme than numbers"; chosen from mock-ups, "Build
  curve and weight"). Under a scale, a curve: home in the valley, further notes
  higher, a dashed line where the Lydian scale ends (rank 7). On the curve and
  beside each chord note, the same mark: a ball in a ring, heaviest at home,
  hollow past rank 7 ("when showing the curve, also show the weight"). Degrees and chord-tone numbers stay numbers. Heights and sizes show
  the order, not a measured pull, and the hint says so. Exact ranks stay in the
  Gravity view, the voicings' reading line and each picture's text name.
  Rejected: letters (note names), Roman numerals (ii–V–I), G1–G12 (octaves).
- Every note in the picture's text name. The columns narrow to fit; below
  that, the staff scrolls inside its own box (WCAG 1.4.10).

**Approaches:** (1) one card for the chosen scale: chosen, David approved;
(2) a grand staff in all seven scale cards: far too long a page; (3) turning
"Show notation" on by default: still one staff per card, treble only.

**Not included:** the Gravity view, key signatures, printing.

**Security layers:** no request, storage, permission or third-party code; SVG
built with createElementNS and text nodes only; the strict policy unchanged.

## Plan

1. `theory/staff.js`: `scaleHands(notes) -> { right, left }` and natural
   signs in `layoutLine`. Tests in `tests/staff.test.mjs`.
2. `views/staff-view.js`: `drawScale(...)`; `views/scale-staff.js`:
   `mountScaleStaff() -> { show(...) }`; wired in `views/practice.js`.
   Tests in `tests/e2e.test.mjs`.
3. Accessibility and security reviews, full suite, draft pull request.
