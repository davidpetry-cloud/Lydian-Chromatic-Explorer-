# Contributing to the Lydian Chromatic Explorer

Thank you for wanting to help. This is a small, careful project: a practice
app for George Russell's Lydian Chromatic Concept, built so that everyone can
use it. Here is how to help and the house rules that keep it trustworthy.

## Ways to help

- **Report a problem**, including anything hard to use with a keyboard, a
  screen reader, zoom or a phone. Open an issue and say what you were trying
  to do, which page, and what got in the way. Issues are public, so keep
  personal details out of them.
- **Suggest a clearer explanation.** If a sentence confused you, it will
  confuse others. Tell me where and what you expected.
- **Add or check a music-theory source.** Every theory claim needs a source
  (see the house rules below).
- **Try it with assistive technology** and tell me what you find. I would
  especially like to hear from people who use a screen reader or the
  keyboard alone.
- **Send a code fix** as a pull request.

## Before you open a pull request

1. For anything bigger than a typo, open an issue first so we can agree on
   the idea before you spend time on it.
2. Work on a branch (or a fork) and keep each pull request to one change.
3. Run `npm test` and make sure it passes. It runs unit tests and browser
   tests under the real security headers.
4. Open the pull request as a draft. David reviews every change before it
   goes live.

## House rules

- **Security.** Pages run under a strict policy (see `SECURITY.md`): no inline
  scripts, no `on…=` attributes, no `<style>` blocks or `style=""`, no
  third-party scripts, fonts or trackers. Scripts go in `public/js/` and
  events are wired with `addEventListener`. The only network requests are the
  app's own recordings. Never put secrets or personal data in code, issues or
  pull requests.
- **Accessibility.** WCAG 2.2 AA is the standard: text contrast of at least
  5:1, full keyboard use with visible focus, a name for every control,
  nothing conveyed by colour alone, touch targets of at least 44 px, reduced
  motion respected, and sound only after a press. See the accessibility
  statement in the app.
- **Music theory.** Cite a source for every claim, and where sources differ,
  say so. Prefer textbooks and university sources. A chord quality ships only
  when two independent sources agree. Name chords by function and half-step
  gravity, the way a jazz player would; give a classical name (augmented
  sixth, for example) only as a cross-reference, with two sources. Scales are
  computed from intervals in `public/js/theory/`, never hand-written. Never
  copy text, charts or diagrams from Russell's book: explain in your own words
  and cite it.
- **Look.** Use the design tokens in `public/css/tokens.css` and style in
  `public/css/app.css`.
- **Third-party code or assets.** None goes in unreviewed. Open an issue first;
  anything accepted is recorded in `THIRD-PARTY-NOTICES.md`.

## Licence

The code is under PolyForm Noncommercial 1.0.0, with a Required Notice line to
keep intact. The app's wording is all rights reserved. Read `LICENSE` before
you contribute. If you want to offer wording or other content, open an issue
first so we can agree how it is credited and licensed.

## Security problems

Please do not report a security problem in a public issue. Use GitHub's
private vulnerability reporting, as described in `SECURITY.md`.

## Questions

Open an issue. A rough question is fine.
