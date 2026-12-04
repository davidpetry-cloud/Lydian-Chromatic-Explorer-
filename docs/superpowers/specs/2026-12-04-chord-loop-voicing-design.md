# Chord loop voicing: short design

Approved by David on 2026-12-04 ("yes, write it up and build it").

## Intent

David: "the chord loop should use the voicing I pick and also offer a
default voicing." Chord loop today always stacks the chord tones from C3 in
root position, which matches none of the Voicings card's sourced voicings.

## Design

- **A Voicing picker** sits beside the Chord loop button. It lists every
  sourced voicing (Close, Drop 2, Drop 3, Drop 2 & 4, Spread, Quartal,
  Cluster, Rootless A, Rootless B).
  - Close reads "Close (default)".
  - A voicing that doesn't fit the current chord is marked "(not for
    Csus4)" but stays selectable. *My call:* this keeps the choice for the
    next chord.
- **The default is Close**, the card's close voicing. The pick is remembered
  through `prefs.js` (`lce.loopVoicing`). A saved value that isn't a
  sourced voicing falls back to Close.
- **What the loop plays:** the bass note in octave 2, then the picked
  voicing of the current chord, computed by `voiceAs` with the drone note as
  centre (so a sus chord follows "Hear from"). It is struck once a bar and
  held, as now.
- **When the pick doesn't fit:** the loop plays Close and says so in its
  label, e.g. "Csus4 chord loop, Close (Rootless A doesn't fit Csus4),
  90 bpm".
- **Changing the picker while the loop plays** restarts it with the new
  voicing. A chord change already restarts it.
- **The card's Play buttons don't change the picker** (no hidden state,
  like Lead from).

## Approaches considered

- **A picker beside Chord loop** (chosen).
- **The card's Play buttons also set the loop's voicing:** quicker, but it
  is easy to change the loop without meaning to.

## Unchanged

Hold the drone, Stop after, idle and hidden-tab stops, keys lighting on the
keyboard (only notes on it light), and the transport.
