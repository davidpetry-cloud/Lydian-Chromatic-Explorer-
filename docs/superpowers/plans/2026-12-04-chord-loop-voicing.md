# Chord Loop Voicing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Chord loop plays the voicing picked beside it, with Close as the remembered default.

**Architecture:** a `<select id="loop-voicing">` in Practice and `loopVoicingPref(ids)` in `prefs.js`. `playChordLoop` uses `voiceAs(pick, chord, { centre })`, falling back to Close.

**Tech Stack:** ES modules, `node --test`, Playwright e2e (`npm test`).

**Spec:** `docs/superpowers/specs/2026-12-04-chord-loop-voicing-design.md`

## Global Constraints

- CLAUDE.md rules:
  - no inline code or styles
  - storage only via `prefs.js`, and the app works without it
  - wording describes and never prescribes
- Labels follow this form: "Csus4 chord loop, Close (Rootless A doesn't fit Csus4), 90 bpm" and "Cmaj7 chord loop, Drop 2, 90 bpm".

## Review Focus

1. A saved pick that is junk or a pending voicing falls back to Close.
2. A change of BPM while the loop plays keeps the voicing in the label.
3. A sus chord heard from another tonic loops its voicing from that parent.

### Task 1: Loop voicing picker

**Files:**
- Modify: `public/index.html`, `public/js/prefs.js`, `public/js/views/practice.js`
- Test: `tests/core.test.mjs` (pref), `tests/e2e.test.mjs`

- [ ] **Step 1: Failing tests**
  - Unit (`core.test.mjs`): `loopVoicingPref(['close', 'drop2'])` returns:
    - `'close'` when nothing is saved
    - `'drop2'` when that is saved
    - `'close'` for `'banana'`
  - e2e, Cmaj7:
    - `#loop-voicing` reads `close` with the text "Close (default)".
    - Playing Chord loop sounds `steps[0]` = `[36, 59, 60, 64, 67]`, and the label contains "Close".
    - Selecting Drop 2 while it plays: `steps[0]` becomes `[36, ...voiceAs('drop2', Cmaj7)]` and the label contains "Drop 2". After a reload, the select still reads `drop2`.
  - e2e: pick Rootless A, enter Csus4:
    - the option reads "Rootless A (not for Csus4)"
    - the loop label contains "Close (Rootless A doesn't fit Csus4)"
    - `steps[0].slice(1)` equals `voiceAs('close', Csus4, { centre })`
- [ ] **Step 2: Run them and see them fail.**
- [ ] **Step 3: Implement.**
  - Options are built from `VOICINGS` (verified).
  - On a chord change, refresh the "(not for X)" marks.
  - A `change` writes the pref and restarts the loop if it is playing.
  - `chordLoopLabel` names the voicing.
- [ ] **Step 4: Run `npm test`. All pass.**
- [ ] **Step 5: Commit.**

### Finish

- [ ] Fresh review on the most capable model, and fix important findings test-first.
- [ ] The picker is a new control, so check it with accessibility-review and security-review.
- [ ] Push and open a draft PR.
