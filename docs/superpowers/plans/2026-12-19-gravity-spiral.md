# Gravity spiral Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a 3D spiral of fifths to the Gravity view, behind a remembered Circle | Spiral switch.

**Architecture:** Line-of-fifths positions are pure functions in `public/js/theory/`; the 3D projection is a pure module in `public/js/views/spiral-geometry.js`; `gravity.js` keeps one node, focus, keyboard and sound model and only swaps where nodes are drawn.

**Tech Stack:** Plain ES modules, SVG, `node --test`, Playwright under the real `_headers`.

**Spec:** `docs/superpowers/specs/2026-12-19-gravity-spiral-design.md`

## Global Constraints

- No inline `<script>`, `on…=`, `<style>` or `style=""`; styles in `public/css/app.css` with tokens from `tokens.css`.
- `localStorage` only through `public/js/prefs.js`; key `lce.gravityLayout`, values `'circle'` (default) or `'spiral'`.
- Note lists are computed, never hand-written.
- WCAG 2.2 AA plus the six UX rules: 3:1 non-text contrast in both themes, reflow at 320 px, targets ≥ 24 px, no dragging, focus visible.
- `npm test` green before every commit.

## Review Focus

1. A spelled tonic outside the picker (F♭, from G♭7) → spiral renders, no throw, ghosts spelled with at most two accidentals. (Task 1 test.)
2. Storage blocked → the switch still works and the circle is the default. (Task 3 test.)
3. A 320 px screen in both themes → no sideways scroll; every dot ≥ 24 px. (Task 3 test.)
4. The scale overlay ring and the "is-sounding" flash work in spiral mode as on the circle. (Task 3 test.)
5. Turning keeps the focused rank and the keyboard walk. (Task 3 test.)

---

### Task 1: Line of fifths and the spiral's tones

**Files:**
- Modify: `public/js/theory/notes.js`, `public/js/theory/gravity.js`
- Create: `tests/gravity.test.mjs`

**Interfaces:**
- Produces: `lineOfFifths(note) -> number` (C 0, G 1, F −1, F♯ 6, B♭ −2), `noteOnLineOfFifths(index) -> Note|null` (null past two accidentals), `gravitySpiral(tonic) -> { tones: [{ note, rank, fifths }], ghosts: [{ note, fifths }] }` where `fifths` counts from the tonic and ghosts fill the span of `tones` that the order skips.

- [ ] **Step 1: Write the failing tests** in `tests/gravity.test.mjs`: `lineOfFifths` values above plus C♯ 7, D♭ −5; `noteOnLineOfFifths` round-trips every index from −15 to 19 and returns null at −16 and 20; `gravitySpiral(C)` fifths `[0,1,2,3,4,5,6,8,-3,-2,-1,-5]`, ghosts `A♭ −4` and `C♯ 7`; for each of the twelve picker tonics and F♭, every tone's `pc` equals `pc(noteOnLineOfFifths(lineOfFifths(tonic) + fifths))`, there are 2 ghosts, and no throw.
- [ ] **Step 2: Run** `node --test tests/gravity.test.mjs`. Expected: FAIL, functions not exported.
- [ ] **Step 3: Implement** the three functions (letters on the line run F C G D A E B; index `i` → letter `(i+1) mod 7`, accidental `floor((i+1)/7)`).
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** "Theory: line-of-fifths positions for the gravity order".

### Task 2: Spiral geometry

**Files:**
- Create: `public/js/views/spiral-geometry.js`, `tests/spiral.test.mjs`

**Interfaces:**
- Produces: `spiralAngle(fifths, turn) -> radians` (quarter turn per fifth, `turn` in twelfths of a full turn); `spiralPoint(fifths, turn) -> { x, y, depth, scale }` (y grows downward, so more fifths up = smaller y at equal angle; depth > 0 is toward the viewer); `fitBox(points, margin) -> { x, y, w, h }`.

- [ ] **Step 1: Failing tests:** `spiralAngle(k+4, t) - spiralAngle(k, t) === 2π`; `spiralPoint(4,0).y < spiralPoint(0,0).y`; `spiralPoint(0,6).depth === -spiralPoint(0,0).depth` (half turn flips front and back, to 1e-9); front points have `scale > 1`, back `< 1`; `fitBox` contains every point plus the margin.
- [ ] **Step 2: Run** `node --test tests/spiral.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement** with constants radius 130, rise 34 per fifth, tilt 0.42 rad, viewer distance 640.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** "Gravity: spiral geometry".

### Task 3: The Circle | Spiral switch in the Gravity view

**Files:**
- Modify: `public/index.html` (switch + turn buttons in `.gravity-figure`), `public/js/views/gravity.js`, `public/js/prefs.js` (`gravityLayoutPref()`), `public/css/app.css`, `docs/theory-sources.md`, `README.md` if it lists the views' features
- Test: `tests/e2e.test.mjs`, `tests/core.test.mjs` (pref)

**Interfaces:**
- Consumes: Task 1 `gravitySpiral`, Task 2 `spiralPoint`, `fitBox`.
- Produces: buttons `#gravity-layout-circle`, `#gravity-layout-spiral` (`aria-pressed`), `#gravity-turn-left`, `#gravity-turn-right` (hidden in circle mode); `#gravity-circle[data-layout]`; ghost dots `.gghost` (`aria-hidden="true"`).

- [ ] **Step 1: Failing tests:**
  - core: `gravityLayoutPref()` returns `'circle'` for missing, invalid or blocked storage and `'spiral'` when saved.
  - e2e "the spiral shows the order on a helix of fifths": click Spiral → pressed, `data-layout="spiral"`, 12 `.gnode`, 2 `.gghost` with names A♭ and C♯, turn buttons visible, hint matches `/inferred/`; reload keeps spiral.
  - e2e "turning keeps the walk": focus rank 1, ArrowRight → note says rank 2; Turn right → rank-2 dot moved and still focusable; Enter → `#gravity-status` Playing; overlay "Lydian" → 7 `.gmark`.
  - e2e "the spiral fits a phone in both themes": at 320 px, dark and light, no sideways scroll, every `.gnode circle` box ≥ 24 px, ghost stroke vs card background ≥ 3:1, no CSP problems.
  - e2e "a spelled tonic draws": set the tonic from a G♭7 chord in Practice, open Gravity, Spiral → no page errors, 12 nodes.
- [ ] **Step 2: Run** `npm test`. Expected: the new tests FAIL, all others PASS.
- [ ] **Step 3: Implement.** One `render()` picks a layout; spiral mode draws the back half of the helix dashed, then the rank path, then ghosts and nodes sorted back to front, each node keeping its class names, aria-label, roving tabindex and click handler. Hint text per layout. Add two `docs/theory-sources.md` rows: spiral shape (Chew; Meredith 2007) and line-of-fifths positions (Temperley 2000; arithmetic checked with Wolfram).
- [ ] **Step 4: Run** `npm test`. Expected: all PASS.
- [ ] **Step 5: Commit** "Gravity: a spiral of fifths beside the circle".

### Task 4: Reviews and draft PR

- [ ] Accessibility review (keyboard, names, contrast, 320 px, both themes) and security review (CSP, storage, no new network); fix findings test-first.
- [ ] Screenshots desktop and phone, both themes.
- [ ] Push, open a draft PR, subscribe; merge only on David's yes.
