# Security

## What protects this app

Every page is served with these headers (set in `public/_headers`):

| Header | Value | What it means |
|---|---|---|
| Content-Security-Policy | `default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; …` | Nothing loads unless it's allowed, and then only this app's own script, style, font and audio files. No inline scripts, `onclick=` attributes or inline styles run. The page can fetch from this site only (for the piano recordings), so it can't send data to any other site, and no other site can frame it. |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), midi=(self)` | Device features are off, except MIDI for this site only. |
| Referrer-Policy | `no-referrer` | Following a link out of the app doesn't tell the other site where you came from. |
| Strict-Transport-Security | `max-age=31536000` | Browsers keep to HTTPS for a year, on top of the `.dev` address being HTTPS-only already. |
| X-Content-Type-Options, Cross-Origin-Opener-Policy | `nosniff`, `same-origin` | Standard hardening. |

The app uses no cookies, accounts, analytics or trackers and collects no
personal data. Its only network requests fetch its own recordings from
this site: the piano (`public/audio/piano/`) once, on the first press of a
play button, and the upright bass (`public/audio/bass/`) only if someone
chooses it as the drone sound; the site is static, so there is nothing there that could receive
data. If they fail to load, the built-in electric piano plays instead. It
keeps a few preferences in your browser's `localStorage` (theme, last
chord, volume, drone note, drone sound, "Stop after", the Chord loop
voicing, whether the drone is held underneath, whether notation is
shown, and the Display panel's choices), and works without them. The notation font (a subset of Bravura)
is served from the app itself under `font-src 'self'`; nothing is fetched
from a font service.

**Why `connect-src 'self'` and not `'none'`:** the recordings are decoded
with `fetch()` and `decodeAudioData()`, which `connect-src` governs.
`'self'` allows this site only; every other address stays blocked, and the
attack tests below check that.

MIDI keyboards: the app asks the browser for MIDI only when you press
**Connect MIDI keyboard**, and asks again on each visit (nothing is
remembered). It requests note messages only (`sysex: false`), reads
note-on and note-off and ignores everything else, shows on screen and in
text whether it is listening, stops listening after 20 minutes without a
note, and refuses to start if the page is shown inside another site's frame
(on top of `frame-ancestors 'none'`). Device names are shown as plain text.
Nothing MIDI-related is stored or sent anywhere.

Sound starts only when you press a button, is always shown on screen and
in text, and stops on its own: drones, chord loops and scale runs fade out
at the bar line of the "Stop after" setting (2 bars unless you choose
otherwise), and anything stops after 20 minutes without input or when you
switch tabs. Pressing Stop while the piano or the bass is still loading
cancels the press. While anything plays, a Stop bar stays pinned to the
screen on every view, and the Esc key stops all sound. A held drone fades
in over a second rather than starting at full level, and holding the drone
under scales and voicings is off until you turn it on.

## How it's tested

`npm test` runs on every pull request. It serves the app under these exact
headers and attacks it:

- **The policy itself:** the exact headers, `security.txt` and its expiry
  date are checked, so a protection can't quietly disappear. The check
  fails once `security.txt` expires, as a yearly reminder to renew it.
- **Injected code:** an inline `<script>`, an `onerror=` attribute and an
  `innerHTML` handler are added to the live page. None of them run, and the
  browser logs a policy violation.
- **Outside scripts:** a `<script src>` pointing at another site is refused.
- **Sending data out:** `fetch()` and `navigator.sendBeacon()` to another
  site are blocked, and no request leaves the page. The piano recordings
  are all fetched from the app's own address, and `_headers` must never
  list another site in `connect-src`.
- **Framing:** another site's page that frames the app gets nothing.
- **The page shell:** `public/index.html` must contain no inline scripts,
  styles or `on…=` handlers, and `public/_headers` must keep the policy.
- **Local preview server** (`tests/serve.mjs`, never deployed): it refuses
  malformed or `../` paths and never serves `_headers`.

Code review (November 2026) found no use of `innerHTML`, `eval`,
`new Function` or `document.write` in `public/`. The one network call is
`fetch()` in `public/js/audio/samples.js`, for the app's own recordings, by
relative path. Values read
back from storage are re-checked: an unknown chord falls back to Cmaj7, the
volume is clamped to 0–100, the theme must be `light` or `dark`, "Stop
after" must be 2, 4, 6, 8 or 0 bars (else 8), the drone sound must be
organ, pad, bass or piano (else organ), and each Display panel choice must be
one of its own options (else the standard look).

## Reporting a vulnerability

Spotted something that looks off? Thank you. I'd much rather hear about it quietly first than watch the whole neighborhood find out.

Please use GitHub's private vulnerability reporting: **[report it here](https://github.com/davidpetry-cloud/Lydian-Chromatic-Explorer-/security/advisories/new)**. Only I (and GitHub) can see what you send. No email address, no public issue, no fuss. The app's [`/.well-known/security.txt`](https://lydian-chromatic-explorer.davidpetry.workers.dev/.well-known/security.txt) points to the same place, for tools that look there first.

A good report says what you found, where you found it, and how to make it happen again. Screenshots and rough notes are welcome; it doesn't need to be polished.

### What's in scope

This repository and the app at https://lydian-chromatic-explorer.davidpetry.workers.dev/.

Other people's sites, and the services this project runs on (GitHub, Netlify, Cloudflare, npm and the like), are out of scope here; please report those to their owners.

### What to expect

Reports are welcome, and I'll credit you in the fix if you'd like (or keep you anonymous if you'd rather). Mistakes in the content itself, such as a wrong fact or a typo, aren't security problems: an ordinary issue is the right place for those.
