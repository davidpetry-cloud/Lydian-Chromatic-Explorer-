# Sine waves card Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a card below the Gravity figure that shows and plays the picked tone against the Lydian tonic as two sine waves.

**Architecture:** the numbers are a pure module (`theory/waves.js`), the drawing is a pure module (`views/wave-geometry.js`), and a small view (`views/waves.js`) puts both on the page. The Gravity view calls `waves.show(...)` whenever the tone or tonic changes. Sound goes through the app's engine and transport as a new `sine` instrument.

**Tech Stack:** plain JavaScript modules, SVG, Web Audio, `node --test`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-22-sine-waves-card-design.md`

## Global Constraints

- No inline script, `style=""` or `<style>`; no new requests, storage or third-party code; `public/_headers` unchanged.
- WCAG 2.2 AA; targets at least 44 px; graphics at least 3:1; no sideways page scroll at 320 px.
- Sound only on a press, over within five seconds, and stopped by Stop, Esc, a hidden tab or another sound.
- Theory claims carry an APA 7 in-text citation; frequencies and ratios are computed, never typed in.

## Review Focus

- Rank 1 (a tone against itself): says the two are the same wave; no "swells 0 times", no division by zero.
- A tonic spelled outside the picker (F♭ from G♭7): draws and plays without error.
- Pure ratios with big numbers (6561:4096): no claim that peaks meet inside the drawing.
- Stop pressed while the piano is still loading: nothing sounds afterwards.
- Tone or tonic changed while the card is playing: the drawing changes, the sound still ends by itself.

---

### Task 1: The numbers and the drawing

**Files:** Create `public/js/theory/waves.js`, `public/js/views/wave-geometry.js`, `tests/waves.test.mjs`

**Interfaces, produces:**
- `pureRatio(fifths: int) -> [num, den]`, folded into one octave (1 ≤ num/den < 2)
- `freqToMidi(hz) -> number` (fractional)
- `wavePair(tonic: Note, rank: 1..12, tuning: 'piano'|'pure') -> { tonic, note, rank, f0, f1, midi0, midi1, diff, ratio: [n,d]|null, meets: seconds|null }`
- `wavePath(freqs: number[], seconds, { w, mid, amp }) -> string`, the average of the cosines, so it never leaves `mid ± amp`
- `swellPath(diff, seconds, { w, mid, amp }) -> string`, a closed outline of the loudness

- [ ] Tests: the twelve ratios for C (1:1, 3:2, 9:8, 27:16, 81:64, 243:128, 729:512, 6561:4096, 32:27, 16:9, 4:3, 256:243); C and G at 261.63 and 392.00 Hz in piano tuning; peaks of a pure fifth meet every two tonic waves; rank 1 differs by 0; F♭ works; paths stay in their box. See them fail, implement, see them pass, commit.

### Task 2: A sine voice

**Files:** Modify `public/js/audio/synths.js`, `engine.js`, `instruments.js`, `transport.js`; Test `tests/instruments.test.mjs`, `tests/e2e.test.mjs`

**Interfaces, produces:** instrument id `sine`, not in `DRONE_SOUNDS`; a pattern may carry `sound: 'sine'`, which plays its steps on that instrument.

- [ ] Tests: rendered offline, a sine note at MIDI 69 crosses zero upward 440 times a second and is silent after it ends; two sines 8 Hz apart dip 8 times a second; `sine` is not a drone choice. Fail, implement, pass, commit.

### Task 3: The card

**Files:** Create `public/js/views/waves.js`; Modify `public/index.html`, `public/css/app.css`, `public/js/views/gravity.js`; Test `tests/e2e.test.mjs`

**Interfaces, produces:** `mountWaves({ app, announce }) -> { show(tonic: Note, rank: 1..12) }`

- [ ] Tests (browser): follows a click, an arrow key, Next tone and the tonic menu; shows rank 2 before any pick; focus stays put; Pure draws dotted lines and Piano doesn't; each button plays, says so and stops by itself; Stop and Stop-while-loading silence it; the five Review Focus cases; 44 px, 320 px, 3:1 in both themes; no policy violations. Fail, implement, pass, commit.

### Task 4: Sources and reviews

**Files:** Modify `public/js/data/sources.js`, `docs/theory-sources.md`, `docs/PROGRESS.md`; Test `tests/waves.test.mjs`

- [ ] Test: every in-text citation in the card matches a source's `cite` key. Fail, implement, pass.
- [ ] Accessibility review, security review, one fresh reviewer over the whole branch, full suite, draft pull request updated.
