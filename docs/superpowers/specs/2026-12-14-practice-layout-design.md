# Practice layout: short design

Approved by David on 2026-12-14 ("yes, run with it").

## Why

Practice should be easier to use, above all for picking and hearing the
modes. Tonal gravity should be visible two ways: vertically (voicings on the
grand staff) and horizontally (scale lines), side by side near the
keyboard. Today the keyboard sits at the very bottom, a mode is picked in
one place and played from another, the mode name is each card's last and
smallest line, all twelve controls share one tall card, and a phone page
runs about 6,900 px.

## What the player sees (top to bottom)

```
┌ Chord [Dm7 ▾]   →  Lydian tonic: F   (C Lydian…)        ┐
├ ▶ Play  ⟳ Chord loop  ◯ Drone  ■ Stop   88 bpm  ⚙ Sound ┤
├ ░░ keyboard (lights as it plays) ░░░░░░░░░░░░░░░░░░░░░ ┤
├ HORIZONTAL: Scales  ingoing → outgoing │ VERTICAL: Voicings ┤
│ ▶ D Dorian      D E F G A B C  ~staff~ │ ▶ Close   𝄞 stack  │
│ ▶ D Aeolian …                          │ ▶ Drop 2  …        │
└───────────────────────────────────────┴───────────────────┘
```

1. **Chord strip:** "Your chord" and "Lydian tonic" side by side, as now,
   but the Practice card no longer sits beside them, so the row is even.
2. **Transport row** (a card of its own, "Play"): Play scale, Chord loop,
   Drone, Stop, the tempo number and slider, the "now playing" line, and a
   **Sound** disclosure (native `<details>`, closed by default) holding the
   rest: Direction, Start on, Hold the drone, Drone on (+ Other note),
   Drone sound, Loop voicing, Volume, Stop after (with its hint).
3. **Keyboard,** directly under the transport row.
4. **Two halves:**
   - **Scales (horizontal):** each row leads with the mode from the chord
     root in large type ("D Dorian"), with the Lydian scale it comes from
     under it ("F Lydian", rank 1–7), then the notes, the fit line and,
     when notation is on, its scale line inside the row. Each row has its
     own ▶ button that picks that scale and plays it; pressing the row
     itself still only picks it. Where the chord root isn't in a scale,
     the row leads with the Lydian scale name.
   - **Voicings (vertical):** the Voicings card as now (grand staff,
     Play all, Into a next chord).
   - Wide screens (≥ 1000 px): the halves sit side by side. Narrower: two
     tabs, **Scales | Voicings** (ARIA tab pattern: arrow keys, Home/End;
     Scales first; not remembered). Both panels always exist in the page,
     so nothing playing stops when you switch tabs.

## Rules (unchanged)

- Sound only after a press; Stop and Esc stop everything; the 20-minute
  idle and hidden-tab stops stay.
- Full keyboard use, visible focus, names for every control, text at least
  5:1, targets at least 24 px (aim 44), reduced motion honoured.
- No inline styles or scripts; CSP unchanged; no new dependencies.
- Every existing control keeps its id, so preferences and tests carry over.

## Approaches

- **Rearrange the existing page (picked):** move the existing cards,
  split the controls into a transport row and a Sound disclosure, add the
  per-row Play and the phone tabs. Keeps every control, id and behaviour.
- A new single-panel "player" screen: bigger change, would duplicate
  controls and retest everything; no gain for the goal.
- Collapsible accordions for every card: shorter, but hides the scales
  and voicings that are the point of the page.

## Calls I made (David can change them)

- The row leads with the mode from the chord root ("D Dorian"), since
  that is what players read first; the Lydian scale name sits under it.
- Sound settings start folded away; tempo stays visible.
- The phone tabs start on Scales and aren't remembered between visits.
