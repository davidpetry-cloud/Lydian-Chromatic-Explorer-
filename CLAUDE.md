# Instructions for working on the Lydian Chromatic Explorer

A static practice app (plain HTML, CSS and JavaScript modules, no build
step) served from `public/` on Cloudflare Workers
(https://lydian-chromatic-explorer.davidpetry.workers.dev/). Design:
`docs/superpowers/specs/2026-11-21-lydian-chromatic-explorer-design.md`.

- Run `npm test` before every commit: unit tests (`node --test`) plus
  Playwright tests that run the app under the real security headers.
- Look: use the tokens in `public/css/tokens.css` (copied from David
  Petry's site). Style in `public/css/app.css`; no inline styles.
- Easy navigation is a strong rule (David, 2026-12-14): the menu stays
  on screen while scrolling; every view ends with Back to top and links
  to the other views; long pages have a contents list, and each part
  ends with a way back to it. Targets at least 44 px.
- Licensing (see `LICENSE`): code is PolyForm Noncommercial 1.0.0 with a
  `Required Notice` line to keep intact; the wording is all rights
  reserved. Record new third-party code or assets in
  `THIRD-PARTY-NOTICES.md`.
- Never copy text, charts or diagrams from Russell's book. Explain in
  original words and cite it.

## Theory accuracy

- Cite a source for every music-theory claim, and where sources disagree,
  say so rather than guessing.
- Prefer textbooks, university and academic sources (open textbooks,
  course pages, journals, teaching handouts by named teachers) and read
  the page itself where the network allows. Use Wikipedia only when
  nothing better is found, and say so in `docs/theory-sources.md`
  (David, 2026-11-24).
- Google Scholar: don't try to reach it. David searches it himself and
  uploads papers as PDFs; read those and cite them by page. Keep the
  PDFs out of the repository (they're usually copyrighted). This holds
  until David says otherwise (David, 2026-12-14).
- Scales and the gravity order are computed from intervals in
  `public/js/theory/`; never hand-write note lists.
- Any change to theory data needs a source per row in
  `docs/theory-sources.md`. A chord quality ships only when two
  independent sources agree (`status: 'verified'`); where sources differ,
  say so in the app rather than guessing.

## Security by default

- `public/_headers` sets a strict policy: `script-src 'self'`,
  `style-src 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`, and
  a Permissions-Policy that turns off devices. Keep it that strict.
- No inline `<script>`, `on…=` attributes, `<style>` blocks or `style=""`.
  Scripts go in `public/js/`; wire events with `addEventListener`.
- The only network requests are the app's own recordings
  (`public/audio/piano/` on the first press, `public/audio/bass/` when the
  bass is chosen), fetched through `public/js/audio/samples.js`. Never fetch from another site; data lives in JS modules.
  `localStorage` only via
  `public/js/prefs.js`, and the app must work without it.
- Sound starts only after a user press, shows its state on screen and in
  text, and stops on its own: loops and drones fade out at the bar line of
  "Stop after" (default 2 bars), and everything stops after 20 minutes idle
  or when the tab is hidden. Stop cancels a press still waiting for the piano.
- MIDI (`public/js/input/midi-input.js`): connects only after the Connect
  button is pressed, asks for notes only (no SysEx), shows a clear
  "Listening" state, stops after 20 quiet minutes, and refuses inside
  another site's frame. `_headers` allows `midi=(self)` and nothing wider.
- Before merging a new screen, run the accessibility-review and
  security-review skills and fix what they find. See `SECURITY.md`.

## Hosting

- This app is hosted on Cloudflare Workers (free), not Netlify: David's
  Netlify site is on the Free plan, where each production deploy costs
  15 of 300 monthly credits. Never add Netlify config here.

## Security

This follows David's Security Standard (step 1: documentation only). **Project type: Static web app on Cloudflare Workers.**

The principle: layered security, stronger than most people think necessary, and invisible to users: no extra steps unless they truly protect someone. Integrity is the point: what people receive must be exactly what was sent (order a TV, get a TV, not an inflatable unicorn pool toy).

This section adds to the "Security by default" section above and never replaces or loosens it. Where the two differ, the stricter rule wins.

### Layer 1: every project

- **Accounts:** passkeys (phishing-resistant) on GitHub and Google; no SMS codes.
- **Repository:** `main` is protected from force-push and deletion (a ruleset); secret scanning and push protection are on; Dependabot is on; private vulnerability reporting is on. David changes these settings; Claude can't, so flag it if one looks off.
- **Process:** every change goes on a branch with a draft pull request. Nothing merges without David's clear yes. Tools and sessions get least-privilege access. Never commit secrets or personal data.
- **Integrity:** what people receive must be exactly what was sent. Pin dependencies with lockfiles, verify downloads against checksums, add no unreviewed third-party code, and keep automated checks so a protection can't silently disappear. No QR codes in printed material; use a short, readable address instead.
- **Privacy:** collect nothing that isn't needed. No tracking or analytics by default. Follow children's-data rules for anything students may use.
- **No sensitive information:** nothing exploitable goes into code, pages, comments, docs, commit messages or pull request text: no personal emails, phone numbers or home addresses; no account names beyond the public GitHub handle; no secrets, tokens or passwords; no internal hostnames, server paths, local file paths or environment details; no software or version banners, debug output or stack traces; no lists of connected services or accounts; no notes about where defences are weak; no `claude.ai/code/session` links. Error messages shown to users stay generic. Commits use the GitHub noreply address. Security notes describe what is protected, not how to get around it.
- **Before building:** list the security layers in the plan.

### Layer 2: websites

- A strict Content-Security-Policy: `default-src 'none'`, then allow only `'self'` for what the page needs; `base-uri 'none'`; `form-action 'none'` unless a form is needed; `upgrade-insecure-requests`.
- No third-party scripts, fonts or trackers. Self-host them.
- HTTPS enforced.
- Referrer policy `no-referrer` or `strict-origin`.
- A `/.well-known/security.txt` file.
- An automated check that every page keeps the policy.

How to report a problem privately: see `SECURITY.md`.
