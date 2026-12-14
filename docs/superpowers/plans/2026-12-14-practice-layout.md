# Practice Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rearrange Practice into a chord strip, a transport row, the keyboard, and two halves (Scales | Voicings), with each scale row led by its mode name and its own Play button.

**Architecture:** Move the existing markup in `public/index.html` (every id kept), restyle in `public/css/app.css`, render scale rows in `public/js/views/practice.js`, and add one small module, `public/js/views/halves.js`, for the phone tabs. No theory or audio code changes.

**Tech Stack:** HTML, CSS, JavaScript modules; Playwright under `node --test` (`npm test`).

**Spec:** `docs/superpowers/specs/2026-12-14-practice-layout-design.md`

## Global Constraints

- Every existing control keeps its id; no id is duplicated or removed.
- No inline `<script>`, `on…=`, `<style>` or `style=""`; styles in `public/css/app.css` with the tokens in `public/css/tokens.css`; CSP unchanged; no new dependencies.
- Sound only after a press; Stop and Esc stop everything; the idle and hidden-tab stops stay.
- Text at least 5:1; targets at least 24 px (aim 44); visible focus; a name for every control; reduced motion honoured.
- Halves side by side at 1000 px and wider; narrower: tabs "Scales" and "Voicings", Scales first, not remembered.
- The Sound disclosure is a native `<details id="sound-settings">`, closed on load.

## Review Focus

- Changing the chord while the Voicings tab is showing on a phone: the tabs stay on Voicings and both panels re-render (test in Task 3).
- A drone or loop started from one tab keeps playing after switching tabs (test in Task 3).
- A chord whose root isn't in a scale: that row leads with the Lydian scale name, and its Play button still plays it (test in Task 2).
- Resizing from phone to wide width while on the Voicings tab: both halves show and the tab roles are removed (test in Task 3).
- Keyboard-only use of the Sound disclosure: Enter/Space on its summary opens it and focus reaches every control inside (test in Task 1).

---

### Task 1: Chord strip, transport row with Sound settings, keyboard under it

**Files:**
- Modify: `public/index.html` (the `#practice-root` block)
- Modify: `public/css/app.css` (Practice view section)
- Modify: `tests/e2e.test.mjs` (the `open()` helper; new tests)

**Interfaces:**
- Produces: `section.card.transport-card#transport` (`h2#h-transport` "Play") holding, in order, the "Playing: `#selected-scale`" line, a `.control-row` with `#play-scale`, `#chord-loop`, `#drone`, `#stop`, the tempo field (`#bpm-number`, `#bpm`), then `#now-playing`, then `details#sound-settings > summary` "Sound settings" holding `#direction`, `#start-on`, `#hold-tonic`, `#drone-on`, `#drone-other-field`, `#drone-sound`, `#loop-voicing`, `#volume`, `#stop-after` and `#stop-after-hint`. The old `.controls-card` is gone. `section.keyboard-section` follows `#transport` directly; then `div.halves#halves` holding `section.ladder-section` and `section.voicings-card` (Task 3 adds the tabs).
- The `#selected-scale` hint now reads: "Playing: <strong id="selected-scale"></strong>. Pick a scale below, or press its ▶."

- [ ] **Step 1: Make the shared `open()` helper open the Sound settings,** so existing tests that set drone, volume or Stop-after controls keep working: after the `waitForFunction`, `await page.evaluate(() => { const d = document.getElementById('sound-settings'); if (d) d.open = true; });`.
- [ ] **Step 2: Write the failing tests** in `tests/e2e.test.mjs`:
  - `Practice reads chord, tonic, transport, keyboard, then the two halves`: the element children of `#practice-root`, by id or class, are in this order: `.chord-card`, `.result-card`, `#transport`, `.keyboard-section`, `#halves`; `#halves` contains `.ladder-section` then `.voicings-card`.
  - `the transport row keeps the play buttons and tempo in view and folds the rest under Sound settings`: open a fresh page with `browser.newPage()` (not `open()`), wait for `#tonic`; `#sound-settings` has `open === false`; `#play-scale`, `#chord-loop`, `#drone`, `#stop`, `#bpm-number` are visible; `#drone-sound`, `#volume`, `#stop-after` are not visible; each of the ten ids listed in Interfaces is inside `#sound-settings`.
  - `Sound settings open from the keyboard`: on that fresh page, focus `#sound-settings summary`, press Enter; `#sound-settings` is open and `#drone-sound` is visible; Tab moves focus into the disclosure.
  - `every Practice control id appears exactly once`: for `chord-root chord-quality chord-text play-scale direction start-on hold-tonic drone drone-on drone-other drone-sound loop-voicing chord-loop stop bpm-number bpm volume stop-after now-playing selected-scale ladder voicings keyboard`, `document.querySelectorAll('#' + id).length === 1`.
  - `the chord row is even: the chord and tonic cards share a row at 1280 px`: the two cards' `getBoundingClientRect().top` are equal, and `#transport`'s top is below both bottoms.
- [ ] **Step 3: Run** `node --test --test-name-pattern="reads chord, tonic|folds the rest|from the keyboard|exactly once|chord row is even" tests/e2e.test.mjs` — Expected: 5 FAIL.
- [ ] **Step 4: Move the markup** as in Interfaces and **style it:** `.practice-grid` keeps its auto-fit grid for the chord and tonic cards; `#transport`, `.keyboard-section` and `#halves` span `1 / -1`. `details#sound-settings` summary is at least 44 px tall, shows a ▸/▾ marker that rotates only when motion is allowed, and its inner `.control-row`s match the existing ones.
- [ ] **Step 5: Run** the same command — Expected: 5 PASS. Then `npm test` — Expected: all pass (existing tests use `open()`, which now opens Sound settings).
- [ ] **Step 6: Commit** `public/index.html public/css/app.css tests/e2e.test.mjs`: "Practice: transport row with Sound settings, keyboard under it".

### Task 2: Scale rows led by the mode name, each with its own Play

**Files:**
- Modify: `public/js/views/practice.js` (`renderLadder`, `fromRootLine`)
- Modify: `public/css/app.css` (ladder rows)
- Modify: `tests/e2e.test.mjs` (the test around line 1520 that matches "From C: … · C Dorian"; new tests)

**Interfaces:**
- Consumes: `modeFrom(notes, root) -> { notes, name } | null` (`public/js/theory/modes.js`); `selectScale(id)`, `playScale()`, `modeLine(notes, chordTones)` in `practice.js`.
- Produces: each `#ladder > li.ladder-row` holds, in order, `button.ladder-card` (picks only, as now), `button.ladder-play#ladder-play-<i>`, then the staff line when notation is on. Inside `.ladder-card` the first text span is `span.ladder-mode` (`<root> <mode name>`, e.g. "C Dorian"), or, when `modeFrom` gives no name or null, the Lydian scale label (`<tonic> <scale name>`). `fromRootLine` no longer appends " · <root> <mode>".
- `button.ladder-play` has visible text "▶" (`aria-hidden`) and the accessible name `Play <lead text>` (e.g. "Play C Dorian").

- [ ] **Step 1: Write the failing tests:**
  - Update the test that asserts `/From C: C D E♭ F G A B♭ · C Dorian/`: it now asserts `first.locator('.ladder-mode')` has text "C Dorian" and the card text matches `/From C: C D E♭ F G A B♭(?! ·)/`.
  - `each scale row leads with its mode name and has its own Play`: enter `Cm7`; the first `.ladder-row` has `.ladder-mode` as the first span in `.ladder-card`, with text "C Dorian"; `#ladder-play-0` has accessible name "Play C Dorian"; every row has exactly one `button.ladder-play`, each at least 24 px tall.
  - `a row's Play picks that scale and plays it`: click `#ladder-play-1`; `.ladder-card >> nth=1` has `aria-pressed="true"`; `playing(page)` resolves; `#now-playing` contains the second row's Lydian scale name.
  - `when the chord root isn't in a scale, the row leads with the Lydian scale name`: for each of `Cmaj7`, `Cm7`, `G7`, `Bm7b5`, and for every row: if `.ladder-from` contains "isn't in this scale", `.ladder-mode` text equals `.ladder-name` text; otherwise `.ladder-mode` starts with the chord root's name. Every row's Play button name equals "Play " + its `.ladder-mode` text.
  - `the staff line sits inside its row card`: with Show notation on, `#ladder li svg.staff-line-view` is a descendant of `li.ladder-row` and inside the row's bounding box.
- [ ] **Step 2: Run** `node --test --test-name-pattern="leads with its mode name|row's Play|isn't in a scale|inside its row card|C Dorian" tests/e2e.test.mjs` — Expected: FAIL.
- [ ] **Step 3: Implement** in `renderLadder`: add `li.className = 'ladder-row'`; prepend `['span', 'ladder-mode', lead]` to `parts` (shift the `aria-labelledby` to `ladder-mode` + rank + `ladder-name`); append the Play button after the card, wired to `selectScale(row.scale.id); playScale();`. Drop the name suffix from `fromRootLine`. CSS: `li.ladder-row` becomes the card surface (border, radius, padding) laid out as a grid with the Play button top-right; `.ladder-card` inside it loses its own border; `.ladder-mode` uses `var(--fs-xl)` and `var(--white)`; the pressed state moves to `li.ladder-row:has(.ladder-card[aria-pressed="true"])`.
- [ ] **Step 4: Run** the same command — Expected: PASS. Then `npm test` — Expected: all pass.
- [ ] **Step 5: Commit** `public/js/views/practice.js public/css/app.css tests/e2e.test.mjs`: "Practice: scale rows led by the mode name, each with its own Play".

### Task 3: Scales | Voicings tabs on narrow screens

**Files:**
- Create: `public/js/views/halves.js`
- Modify: `public/index.html` (a tablist inside `#halves`, before the two sections)
- Modify: `public/js/main.js` (mount it)
- Modify: `public/css/app.css`
- Test: `tests/e2e.test.mjs`

**Interfaces:**
- Produces: `export function mountHalves(root: HTMLElement, media = matchMedia('(max-width: 999px)')): void` in `halves.js`. Markup: `<div class="halves-tabs" id="halves-tabs" hidden>` with `button#tab-scales` "Scales" and `button#tab-voicings` "Voicings" (`type="button"`). While `media.matches`: the tablist is shown with `role="tablist"` and `aria-label="Practice halves"`, the buttons get `role="tab"`, `aria-selected`, `aria-controls` and roving `tabindex`, the sections get `role="tabpanel"` and `aria-labelledby` their tab, and `#halves[data-tab]` is `scales` or `voicings` (CSS hides the other section with `display: none` only inside `@media (max-width: 999px)`). While wide: the tablist is `hidden` and every role, `aria-*` and `tabindex` it added is removed. It listens to `media`'s `change` event.
- Keys on a tab: ArrowLeft/ArrowRight/Home/End move and select (the selected tab is focused).
- `main.js`: `mountHalves(document.getElementById('halves'))` after `mountPractice`.

- [ ] **Step 1: Write the failing tests** (open with a 390 × 844 viewport for the phone cases):
  - `on a phone, Scales and Voicings are tabs, Scales first`: `#halves-tabs` visible with `role="tablist"`; `#tab-scales` `aria-selected="true"`; `.ladder-section` visible; `.voicings-card` not visible.
  - `tabs switch by click and by arrow keys`: click `#tab-voicings` → `.voicings-card` visible, `.ladder-section` hidden; focus `#tab-voicings`, press ArrowLeft → `#tab-scales` selected and focused; press End → `#tab-voicings` selected.
  - `switching tabs doesn't stop what is playing`: press `#drone`, `playing(page)`; click `#tab-voicings`; `#now-playing` still starts with "Playing"; press `#stop`.
  - `a new chord keeps the chosen tab`: select Voicings, enter `G7`; `#tab-voicings` still selected and `#voicings li` count > 0.
  - `on a wide screen both halves show and there are no tab roles`: 1280 px: `#halves-tabs` hidden; both sections visible side by side (same top); no element in `#halves` has `role="tabpanel"`. Then, on a phone-width page with Voicings selected, `page.setViewportSize({ width: 1280, height: 800 })` → both visible and no `role="tab"` remains.
- [ ] **Step 2: Run** `node --test --test-name-pattern="are tabs|arrow keys|doesn't stop|keeps the chosen tab|no tab roles" tests/e2e.test.mjs` — Expected: 5 FAIL.
- [ ] **Step 3: Implement** `halves.js`, the markup and the CSS (`#halves` is a two-column grid at 1000 px and wider, `align-items: start`; one column below; tab buttons at least 44 px tall, the selected one marked by an underline and weight as well as colour).
- [ ] **Step 4: Run** the same command — Expected: 5 PASS. Then `npm test` — Expected: all pass.
- [ ] **Step 5: Commit** `public/js/views/halves.js public/index.html public/js/main.js public/css/app.css tests/e2e.test.mjs`: "Practice: Scales | Voicings tabs on narrow screens".

### Task 4: Reviews, docs and screenshots

**Files:**
- Modify: `README.md` (the Practice description, if it names the old order or "Pick another scale … Play scale")
- Modify: `docs/PROGRESS.md` (Done; next step)

- [ ] **Step 1:** Run the accessibility-review and security-review skills on the branch; fix what they find, test-first for anything behavioural.
- [ ] **Step 2:** Screenshot Practice at 1280 px and 390 px (Scales and Voicings tabs) in both themes for David.
- [ ] **Step 3:** Update `README.md` and `docs/PROGRESS.md`; run `npm test` — Expected: all pass.
- [ ] **Step 4: Commit** "Practice layout: docs and bookmark", push, and update draft PR #35's description.
