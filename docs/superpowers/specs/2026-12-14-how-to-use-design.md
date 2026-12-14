# Learning the Lydian Chromatic Concept: design

Approved by David on 2026-12-14 ("yes, run with it"), then widened the
same day: "you will be done with this when we have completely explained
this concept, its theory, its purpose, practical exercises, inventive ways
of using it to create tension and release, and proper voice leading."

## The finish line (David's words, as a checklist)

The Learn page is complete when it explains, with sources and sound:
1. **The concept:** what the Lydian Chromatic Concept is, in plain words.
2. **Its theory:** tonal gravity, the Lydian scale as home, the order of
   the twelve tones, the seven principal scales, vertical and horizontal.
3. **Its purpose:** why a player would use it, and what it changes
   compared with ordinary chord-scale teaching.
4. **Practical exercises:** step-by-step drills a player can do in the app.
5. **Tension and release:** inventive ways to build and resolve tension
   with it (scale choice, gravity distance, pedal points, harmonic rhythm,
   horizontal lines over moving chords).
6. **Proper voice leading:** the classical rules (common tones, stepwise
   motion, tendency tones, doubling, parallels to avoid) and how the app's
   voicings and "Into a next chord" put them to work.

## How Learn is organised

A short contents list at the top, then six chapters in that order. Each
chapter is made of the existing "stop" pieces (paragraphs, a playable
example, ideas, Try it, sources); new chapters add:
- **Situation cards** (chapter 3): When / How / Hear it / Try it in
  Practice (below).
- **Exercise cards** (chapter 4): a goal, numbered steps, what to listen
  for, and a Try it button that loads the chord in Practice.
- **Rule lists** (chapter 6): each voice-leading rule in one line with a
  playable before-and-after example.
The six existing stops move into the chapters they belong to (home and
away, ingoing and outgoing, vertical, horizontal → theory; voice leading
and the bass → voice leading; two views → purpose).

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

1. **"How to use it" on Learn** (chapter 3): one card per playing
   situation. Each card has:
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

## Notation (David, 2026-12-14)

"We also need to use a grand staff (treble and bass clef) to convey this
voice leading." Every voice-leading example, and every Learn example that
plays a progression, shows its chords on a grand staff (the app's own
notation, split by pitch as in Voicings), each chord in order, so a
player can see each voice move as they hear it. The staves have the same
text alternatives as the Voicings staves.

## Calls made after the builder check

- **#35 is merged** (Practice layout, live 2026-12-14); this builds on
  `main`.
- **Delivery:** one plan, three pull requests, each with its own reviews
  and David's yes: (A) concept, theory, purpose, How to use it, Start here
  and plain meanings; (B) exercises and tension and release; (C) voice
  leading on the grand staff.
- **Thin sources:** the project rule stands. A claim ships only with two
  independent sources; where sources differ the text says so by name;
  a claim with one source is left out and listed in
  `docs/theory-sources.md` under "Sources differ, or not enough found".
- **Rule examples** may use hand-written voicings (the no-hand-written
  rule covers scales, not voicings), drawn on the grand staff, so a
  before-and-after can show a fault such as parallel fifths.
- **Horizontal material** plays and draws whole progressions inside
  Learn; "Try it in Practice" still loads one chord. The "Form & Gravity
  lab" sentence is reworded to point at these chapters; the lab stays an
  idea, not a promise.

## Voice leading: two traditions (David, 2026-12-14)

"Teach both side by side." Research found that classical part writing
avoids parallel fifths and octaves; impressionist planing uses parallels
on purpose; jazz voice leading centres on guide tones (3rds and 7ths)
moving by step and doesn't rule parallels out; Russell's concept sets no
part-writing rules that we found. Chapter 6 shows jazz and classical
rules side by side, with planing as its own deliberate effect, and the
app's "Smooth" and "Same shape" say which of these they follow.

## Who it's for (my call)

Players who can read chord symbols like Dm7 or G7 but have never met
Russell: the Practice page assumes no more. Theory words are explained
the first time they appear and in the glossary.

## Left to the builder

Card order and exact wording (David's voice: playful, inviting), which
example chords each card uses, and where each "What's this?" sits.
Also update the bookmark (`docs/PROGRESS.md`) to record #35 as merged.
