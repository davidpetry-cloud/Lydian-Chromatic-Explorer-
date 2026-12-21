# Hip Voicings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new Learn chapter, "Hip voicings": five or six cards of original jazz piano voicings, each heard through gravity (Lydian tonic, ranks, reach) and credited to the pianists and scholars it draws on.

**Architecture:** A small reader computes each hand-written voicing's Lydian tonic from the notes played. The chapter's cards live in their own data file and join `LEARN`; the Learn view learns to render a list of examples per card, each with its computed reading. Sources go into `sources.js` in APA 7 with an in-text key, and into `docs/theory-sources.md`.

**Tech Stack:** Plain JavaScript modules, `node --test`, Playwright under the real headers (`npm test`).

**Spec:** `docs/superpowers/specs/2026-12-20-hip-voicings-design.md`

## Global Constraints

- `CLAUDE.md` in full. Jazz names first; every note spelled by its role in the chord.
- Original words only. Never copy from Russell's book, a transcription or a lesson site. Examples run over generic progressions, never a tune's chord sequence, rhythm or melody.
- Two independent sources per technique, per Lydian claim and per pianist named. A pianist without two sources is not named; a card with no technique sources does not ship.
- APA 7: an in-text citation "(Author, Year, p. N)" where each claim is made, the full reference in `sources.js` and `docs/theory-sources.md`. Use a DOI when one exists, else the publisher's URL.
- Each card says plainly that its examples are original ones written in that manner, not transcriptions.
- No "resolves" or "should": outgoing is a colour you can stay in.
- No inline scripts or styles; tokens from `tokens.css`; CSP unchanged; no new network requests, sounds or audio files.
- Every existing Learn section renders exactly as before.
- UX rules: 5:1 text, 3:1 non-text, reflow at 320 px, focus never hidden, nothing needs dragging, targets ≥ 44 px.
- Google Scholar is out of bounds. Paywalled sources go on a list for David; PDFs stay out of the repo.

## Review Focus

1. A voicing whose notes fit no parent scale of its basic symbol or any plain Lydian: the reader returns `null` and the data test fails, so the app never shows a wrong tonic. (Task 1 test.)
2. Several plain-Lydian tonics fit (fourths on D–7 fit G, C, F, B♭): the basic chord's tonic (F) wins, not the most ingoing (G). (Task 1 test.)
3. The Voice leading chapter's hand-written examples (which also carry `midis`) keep reading from `lydianAnalysis`, not from the notes. (Task 2 e2e test.)
4. A card's wording claims a reach its examples don't compute. (Task 4 test.)
5. A narrow phone (320 px) with three examples per card: staves scroll inside their own box, no sideways page scroll. (Task 2 e2e test.)

---

### Task 1: Read a voicing from its notes

**Files:**
- Create: `public/js/theory/voicing-reading.js`
- Test: `tests/hip.test.mjs`

**Interfaces:**
- Produces: `notesReading(chord, upper) -> { tonic, parentScale, parentNotes, ranks, top } | null`. `chord` is a parsed chord; `upper` is the MIDI notes above the bass. The bass is `36 + pc(chord.bass)`. `ranks` is `[bass, ...upper]` ranked from `tonic` with `rankFrom`; `top` is their maximum.

Rule (spec, "How each example is read"): (1) `a = lydianAnalysis(chord)`; if every played pitch class is in `a.parentNotes`, use `a.tonic` and `a.parentScale`. (2) Otherwise take `lydianTonicsFor(playedPcs)`; use the one with the same pitch class as `a.tonic` if present, else the first, with parent scale `'lydian'`. (3) Otherwise `null`.

- [ ] **Step 1: Write the failing tests** in `tests/hip.test.mjs`. Values computed with the app's code on 2026-12-21:

```js
test('fourths on D–7 read from F, not the most ingoing G', () => {
  const r = notesReading(parseChord('Dm7'), [52, 57, 62, 67]);
  assert.equal(noteName(r.tonic), 'F');
  assert.deepEqual(r.ranks, [4, 6, 5, 4, 3]);
  assert.equal(r.top, 6);
});
test('adding B (the So What shape) reaches rank 7', () => {
  assert.equal(notesReading(parseChord('Dm7'), [52, 57, 62, 67, 71]).top, 7);
});
test('D over C7 read as C7♯11: tonic C, Lydian Flat Seventh, the ♭7 is rank 10', () => {
  const r = notesReading(parseChord('C7#11'), [52, 58, 62, 66, 69]);
  assert.equal(noteName(r.tonic), 'C');
  assert.equal(r.parentScale, 'lydian-flat-seventh');
  assert.deepEqual(r.ranks, [1, 5, 10, 3, 7, 4]);
});
test('the same notes over plain C7 fit no parent, so the reader refuses', () => {
  assert.equal(notesReading(parseChord('C7'), [52, 58, 62, 66, 69]), null);
});
test('an F triad over G (G7sus4) reads from F: ranks 3 · 1 5 2', () => {
  assert.deepEqual(notesReading(parseChord('G7sus4'), [53, 57, 60]).ranks, [3, 1, 5, 2]);
});
```

- [ ] **Step 2: Run** `node --test tests/hip.test.mjs`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement `notesReading`** in `public/js/theory/voicing-reading.js`, importing from `chords.js`, `sus.js`, `scales.js`, `reading.js`, `notes.js`. A header comment states the rule and cites the spec.
- [ ] **Step 4: Run** `node --test tests/hip.test.mjs`. Expected: PASS.
- [ ] **Step 5: Commit** "Theory: read a hand-written voicing's Lydian tonic from its notes".

### Task 2: Learn renders a list of examples, each with its reading

**Files:**
- Modify: `public/js/views/learn.js`, `public/css/app.css`
- Test: `tests/e2e.test.mjs`

**Interfaces:**
- Consumes: `notesReading` (Task 1); `gravityReading(midis, centre, parentNotes, chordNotes).words` (existing).
- Produces, for data authors: a section may carry `examples: [example, …]` in place of `example`. An example may set `readFromNotes: true`; then every chord must have `midis`. Its staff centre is `notesReading(chord, midis).tonic`, and under its staff sits `p.hint.hip-reading`, one line per chord: `"<display>: read from <tonic> (<parent scale name>), ranks <bass> · <upper…>; <words>."` A chord may carry `display` (the jazz label); the chord list shows `display` when present, else `chordName`.

- [ ] **Step 1: Write the failing e2e tests** in `tests/e2e.test.mjs`, against the first hip card, `#learn-fourths` (Task 4's data):
  - the card has 2 to 4 `.learn-example` blocks, each with one `.hip-reading` per chord;
  - the first reading line contains `read from F` and `ranks 4 · 6 5 4 3`;
  - the Voice leading "After: 3rds and 7ths only" staff is unchanged (same ranks/labels as on `main`: compare its `.learn-staff` text before and after, recorded in the test);
  - at 320 px wide, `document.documentElement.scrollWidth <= 320`.
- [ ] **Step 2: Run** them. Expected: FAIL (no such card yet). They pass at the end of Task 4. Ledger this as a ruling: the view's e2e tests turn green with Task 4's data.
- [ ] **Step 3: Implement** in `learn.js`: render `s.examples` in order with the existing `exampleBlock`; `readFromNotes` centre and reading lines; `display` labels; the Try link takes the first chord of `s.example ?? s.examples[0]`. In `app.css`, style `.hip-reading` with existing tokens only. Nothing changes for sections without `examples` or `readFromNotes`.
- [ ] **Step 4: Run** `npm test`. Expected: all existing tests pass; the new e2e tests still fail only on the missing card.
- [ ] **Step 5: Commit** "Learn: several examples per card, each read from its notes".

### Task 3: Sources, read and recorded in APA 7

**Files:**
- Modify: `public/js/data/sources.js`, `docs/theory-sources.md`
- Test: `tests/hip.test.mjs`

**Interfaces:**
- Produces: `s(id, citation, url, kind, cite = null)`. `cite` is the in-text key, `'Pellegrin, 2023'`. New entries' `citation` strings are APA 7. Existing entries are untouched.

- [ ] **Step 1: Read the leads** in the spec ("Leads for sources"), in full where the network allows. Pellegrin (2023) is already read. For each technique and each pianist, record what each source says, with pages, in a new `## Hip voicings` table in `docs/theory-sources.md`: Fact, Value in the app, Sources, What they say (page), Verdict. Wikipedia only if nothing better, and say so. Paywalled or blocked sources go in a "For David to fetch" list in the ledger, not in the doc. Decide per pianist: two sources, or not named (ledger a ruling).
- [ ] **Step 2: Write the failing test:**

```js
test('every hip-voicings source is APA 7 with an in-text key', () => {
  for (const id of HIP_SOURCE_IDS) {
    const src = SOURCES.find((x) => x.id === id);
    assert.ok(src, id);
    assert.match(src.cite, /^[^,()]+, \d{4}$/);
    assert.match(src.citation, /\(\d{4}[a-z]?\)\./); // APA: (Year).
  }
});
```

`HIP_SOURCE_IDS` is exported from `public/js/data/hip.js` (stubbed as an empty list in this task, filled in Task 4).

- [ ] **Step 3: Run** it. Expected: FAIL until the entries exist.
- [ ] **Step 4: Add the entries** to `sources.js` (with `pellegrin-2023` first) and the `cite` argument to `s()`.
- [ ] **Step 5: Run** `node --test tests/hip.test.mjs`. Expected: PASS. **Commit** "Sources: hip voicings, in APA 7".

### Task 4: The chapter

**Files:**
- Create: `public/js/data/hip.js`
- Modify: `public/js/data/learn.js` (add `{ id: 'hip', title: 'Hip voicings' }` after `voice-leading`; append `...HIP` to `LEARN`), `tests/learn.test.mjs` and `tests/e2e.test.mjs` (section and chapter counts: 15 → 15 + cards, six chapters → seven)
- Test: `tests/hip.test.mjs`

**Interfaces:**
- Consumes: `notesReading` (Task 1), `examples`/`readFromNotes`/`display` (Task 2), `cite` (Task 3).
- Produces: `HIP` (sections with `chapter: 'hip'`, `tradition: 'both'`, `examples`, `pianists: [{ name, sources }]`, `reach`, `tieIn`) and `HIP_SOURCE_IDS`.

Cards in the spec's order, ids `fourths`, `so-what`, `sus-triad`, `rootless-ab`, `upper-structure`, `triads-over`, and `jarrett` only if Task 3 found two sources. Each card has: a title (jazz names first), two to four original sentences with in-text citations, a credit line naming its pianists and saying the examples are original, two to four examples (`readFromNotes: true`, hand-written `midis`, `display` labels, generic progressions), `reach` (the card's computed top rank), `tieIn` (one sentence that names `rank ${reach}` and credits Russell's concept), two or more `ideas`, `try: 'practice'`, `sources`. The rootless card links to the Voice leading rule `#vl-rootless` and does not repeat it.

- [ ] **Step 1: Write the failing tests** in `tests/hip.test.mjs`:
  - `hip voicings: 5 or 6 cards in order of reach`: card ids are as above, and `reach` never decreases from one card to the next.
  - `every example chord parses, its bass is the basic chord's bass, and every note lies in the parent scale`: for each chord, `parseChord(symbol)` has no error and `notesReading(chord, midis)` is not `null`.
  - `each card's reach is the largest computed top rank, and its tie-in names it`: `reach === max(top)` over the card's chords; `tieIn` includes `rank ${reach}`.
  - `every in-text citation matches a source the card lists`: every `/\(([^()]+?, \d{4})(?:, pp?\. [\d–]+)?\)/` match in `paragraphs` and `tieIn` equals the `cite` of one of `card.sources`, and each card has at least one.
  - `every pianist named has two independent sources`: `pianists[i].sources` has ≥ 2 distinct ids, all in `card.sources`.
  - `no card claims a voicing resolves or should move`: no `/\b(resolves?|should)\b/i` in the card text.
  - `each card says its examples are original`: credit text matches `/original/i`.
- [ ] **Step 2: Run** `node --test tests/hip.test.mjs`. Expected: FAIL (no cards).
- [ ] **Step 3: Write `hip.js`** and wire it into `learn.js`. Compute each example's ranks with `notesReading` while writing, and fit the wording to the numbers. Update the counts in `learn.test.mjs` and `e2e.test.mjs`.
- [ ] **Step 4: Run** `npm test`. Expected: all pass, including Task 2's e2e tests.
- [ ] **Step 5: Commit** "Learn: Hip voicings, heard through gravity".

### Task 5: Reviews, bookmark, pull request

- [ ] Run the accessibility-review skill on the new chapter (both themes, keyboard, screen reader names, 320 px), and the security-review skill on the branch. Fix what they find, test first.
- [ ] Screenshot the chapter (dark and light, 1280 and 360 px) for David.
- [ ] Update `docs/PROGRESS.md` ("Resume here") and the PR #57 body. Run `npm test`, commit, push. #57 stays a draft until David says yes.
