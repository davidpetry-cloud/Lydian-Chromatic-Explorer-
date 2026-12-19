# Gravity: a spiral of fifths beside the circle (design)

David, 2026-12-19. Short design: chosen from four mockups (spiral, waves,
gravity well, ladder); he picked the spiral, placed as option A below.

## Intent

A second way to see the order of tonal gravity: the twelve tones on a 3D
spiral that rises one fifth per step. It shows at a glance that ranks 1 to 7
climb one fifth at a time, and that ranks 8 to 12 leave that line: the ♯5
jumps two fifths up, then ♭3, ♭7, 4 and ♭2 sit below the tonic.

## Approaches

- **A. Circle / Spiral switch (chosen).** Two buttons above the figure; the
  circle stays the default and the choice is remembered. Nothing familiar
  goes away.
- B. Replace the circle. Loses the familiar view and its tests.
- C. Spiral below the circle. Long on phones; two figures compete.

## What the player sees and does

- A "Circle | Spiral" pair of toggle buttons (`aria-pressed`) at the top of
  the figure card. The choice is saved as `lce.gravityLayout` through
  `prefs.js`; the app works without storage.
- Spiral: each tone sits on a helix, a quarter turn and one step up per
  fifth from the tonic (fifths below the tonic go down). Four quarter turns
  bring a tone back above one a major third lower. Tones are spelled for
  the chosen tonic by their place on the line of fifths, never hand-written.
- The gravity path joins the twelve in rank order, as on the circle. The
  two spellings in the span that are not in the order (♭6 and ♯1: A♭ and C♯
  from C) appear as faint dashed "ghost" dots, hidden from screen readers.
- Turn left / Turn right buttons rotate the spiral a twelfth of a turn.
  No dragging (WCAG 2.5.7). Turning is instant, so there is no motion.
- Everything else is shared with the circle: Tab into the figure, arrow
  keys and Home/End walk the order, Enter/Space or a click plays the tone
  over the drone, Previous/Next tone buttons, "This tone", the scale
  overlay ring, the hidden table.
- The hint under the controls describes whichever figure is showing. In
  spiral mode it says the order past rank 7 is inferred from the principal
  scales (as `docs/theory-sources.md` already says).

## Constraints

- WCAG 2.2 AA and the six UX rules in `CLAUDE.md`: 3:1 for dot edges, focus
  rings and ghosts in both themes; reflow at 320 px; targets at least 24 px
  (the Previous/Next buttons are the 44 px equivalent); focus visible.
- Strict CSP: code in `public/js/`, styles in `app.css`, no inline styles.
- Theory: positions come from the line of fifths, computed in
  `public/js/theory/`. The spiral's shape (fifths a quarter turn apart,
  major thirds stacked vertically) is credited to Chew's Spiral Array, with
  two sources in `docs/theory-sources.md`.

## Left to the builder

- Projection details (radius, rise, tilt, perspective) and fitting the
  viewBox to the drawn points.
- Exact wording, within the claims above.

## Not in scope

The waves, gravity-well and ladder mockups stay as mockups.
