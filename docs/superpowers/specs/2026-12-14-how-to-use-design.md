# How to use the scales: short design

Approved by David on 2026-12-14 ("yes, run with it").

## Why

The app explains *what* the Lydian Chromatic Concept is, but not *what to
do with it*. Practice shows a Lydian tonic, seven scales, "ingoing →
outgoing" and ranks, with no starting path, and the Learn page has almost
no playing situations. David: "In a lot of ways it looks extremely
confusing to most users." Success: a player who has never met Russell can
open the app, know what to press first, and find a scale to try for the
situation they are in (a vamp, a ii–V–I, a dominant, a minor chord,
comping, writing, ear training).

## What players see

1. **"How to use it" on Learn,** above the six concept stops: one card
   per playing situation. Each card has:
   - **When:** the situation, in a player's words.
   - **How:** two to four plain steps.
   - **Hear it ▶︎:** a one-press example (the same player the Learn stops
     use).
   - **Try it in Practice:** loads the card's chord into Practice and
     goes there.
   - **Sources:** the ids it rests on, like every Learn stop.
   Situations: a single chord or vamp; a ii–V–I heard as one sound; a
   dominant chord's colours; a minor chord; comping and voicings;
   writing or reharmonising; ear training with the drone.
2. **"Start here" on Practice,** under the intro: three numbered steps
   (1 Pick a chord · 2 Hear its home with the drone · 3 Press a scale's
   ▶︎). Each step names the control it means.
3. **Plain meanings for the jargon** in Practice ("Lydian tonic",
   "ingoing → outgoing", ranks): each gets a small "What's this?" button
   that opens the glossary's own one-line meaning in place, and closes
   again.
4. **Three outdated Learn sentences fixed:** "left to right", "both names
   side by side", and the promised "Form & Gravity lab".

## Rules

- Every theory claim cites two independent sources in
  `docs/theory-sources.md`, preferring textbooks and university pages;
  where Russell and common jazz teaching differ (for example, the scale
  for a minor 7 or a dominant), the card says both, by name.
- Situation steps that are practice advice, not theory, are marked as
  ideas, as the Learn stops already do.
- Original wording only; never Russell's text, charts or diagrams.
- Which scales hold a chord comes from the app's own computed data, not
  hand-written lists.
- Accessibility as everywhere: 5:1 text, 44 px targets, keyboard and
  screen-reader names, reduced motion; sound only after a press.
- CSP unchanged; no new dependencies; everything in JS modules.

## Approaches

- **Chosen: situation cards on Learn, plus a short "Start here" in
  Practice.** Keeps one place to learn, one place to play, and links
  them both ways.
- A fifth "How to" tab: rejected; the nav already wraps on phones and it
  would split learning across two tabs.
- A guided tour overlay: rejected; it hides the page, is hard to make
  accessible, and is gone once dismissed.

## Left to the builder

Card order and exact wording (David's voice: playful, inviting), which
example chords each card uses, and where each "What's this?" sits.
Also update the bookmark (`docs/PROGRESS.md`) to record #35 as merged.
