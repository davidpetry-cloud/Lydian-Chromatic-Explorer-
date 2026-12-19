# Lydian Chromatic Explorer

Pick a chord, meet its Lydian tonic, and hear the scales that sit over it,
from snugly ingoing to gloriously outgoing. Try it:
https://lydian-chromatic-explorer.davidpetry.workers.dev/ It's a practice tool for
improvisers and composers, built on George Russell's *Lydian Chromatic
Concept of Tonal Organization*.

- **Practice:** pick or type a chord (`Cmaj7`, `Dm7`, `G7`, `B♭6`…) to see
  its Lydian tonic and parent scale. One row of buttons above the keyboard
  plays the scale, loops the chord (in the voicing you pick) or holds a
  drone; the rarer settings fold away under **Sound settings**. Below the
  keyboard sit two halves: **Scales**, all seven principal scales from
  ingoing to outgoing, each row led by its mode from your chord's root
  ("D Dorian") with its own ▶; and **Voicings**, the chord stacked different
  ways. On a phone the two halves are tabs. Slide or type the tempo (88 bpm
  to start). Got a MIDI keyboard?
  Press **Connect MIDI keyboard** and just hold the chord (Chrome, Edge or
  Firefox; Safari doesn't support MIDI).
- **Gravity:** the twelve tones placed round the circle of fifths and
  numbered by their pull toward the tonic. Walk them with the arrow keys
  and hear each one against home. A Circle | Spiral switch
  redraws them on a turnable spiral of fifths (the choice is remembered).
- **Learn:** a short course in chapters, with a contents list: what the
  concept is; the theory (home and away, ingoing and outgoing, vertical
  and horizontal); why use it, with eight "How to use it" cards for real
  playing situations (each loads its chord into Practice); and voice
  leading and the bass. Every example plays, and shows its chords on the
  grand staff (Learn's Show notation starts on; switch it off to hide
  the staves). Five exercises give step-by-step
  drills (each opens Practice or Gravity), and six Tension and release
  stops (the scale dial, far and near tones, pedal point, harmonic rhythm,
  one line over moving chords, suspension) each play an example with
  ideas for using it. Voice leading ends the course with seven rules,
  jazz and classical side by side plus planing, each with a before and
  after drawn on the grand staff; a before names the voices at fault.
- **Start here:** three steps at the top of Practice, and "What's this?"
  buttons that open plain meanings of Lydian tonic, ingoing and outgoing,
  and ranks.
- **Reference:** a searchable glossary, the chord table, and the sources.

Type slash chords (`Cmaj7/E`, `Dm7/G`) to choose the bass note; the drone
plays that bass note by default (or the Lydian tonic, the root, or any note).

Sus chords (`Csus4`, `Csus2`, `C7sus4`, `C7sus2`) have no single parent
scale: the app lists every Lydian scale that holds them, from ingoing to
outgoing, and a **Hear from** button picks the one you hear. David's Lydian
chords (`Clyd` = C F♯ G, `Clyd7` = C F♯ B♭, `Clydmaj7` = C F♯ G B) sit at
home in Lydian, and Clyd7 has two homes to hear it from.

The **Voicings** card plays your chord in sourced piano voicings (close,
drop 2, drop 3, drop 2 & 4, spread, quartal, cluster, rootless A and B), each with a Play/Stop
toggle and a tonal-gravity reading counted from your drone note, so the same
chord can be heard from another centre (D-7 over G: G Mixolydian).
Type a **next chord** under the voicings to hear how a voicing moves into it,
smoothly (each voice to its nearest note) or as the same shape (planing,
like D-7 → E♭-7), with each voice's move read by tonal gravity from each
chord's own drone note.

Press **Show notation** to read it all on a grand staff: each voicing as a
stacked chord with its gravity ranks beside the notes (vertical), each
scale card's mode as a line with ranks under the notes and chord tones
ringed (horizontal), and each move into a next chord side by side. Chord
names use the jazz style (D–7, CΔ7, C7(♯9)), and you can type them either
way.

The sound is a recorded grand piano (the Salamander Grand Piano, CC BY 3.0).
The drone has its own sound: synth pad (default), organ, upright bass
(VSCO 2 Community Edition, CC0) or piano. A held drone swells in gently.
Drones, chord loops and scale runs fade out after 2 bars, or whatever you
choose under **Stop after**. While anything plays, a Stop bar stays at the
bottom of the screen, and **Esc** stops all sound.

Every sound is also shown on screen and named in text, everything works
from the keyboard, and the app works on a phone.

## Run it locally

```bash
npm install
npm test
npm run serve
```

`npm run serve` prints a local address (port 8080). There is no build step:
the app is the `public/` folder.

## Live, and how it's hosted

**https://lydian-chromatic-explorer.davidpetry.workers.dev/**

It runs on Cloudflare Workers (free), connected to this repository: every
merge to `main` redeploys it. Cloudflare serves the `public/` folder and
applies `public/_headers`, so the live site has the same strict security
policy the tests check. To set it up again from scratch, go to Cloudflare →
**Workers & Pages** → **Create** → import this repository, with the build
command empty. `wrangler.jsonc` tells Cloudflare to serve `public/` and
enables a preview link for every pull request.

## About the theory

Scales and the order of tonal gravity are computed from intervals in
`public/js/theory/`. Every chord mapping traces to sources listed in
`docs/theory-sources.md`. Chords whose sources disagree are left out
rather than guessed. Explanations are original; the book is: George Russell,
*Lydian Chromatic Concept of Tonal Organization*, 4th ed. (Brookline, MA:
Concept Publishing, 2001).

## Contributing

Want to help? See `CONTRIBUTING.md`: how to report a problem, suggest a change
or add a source, and the house rules.

## Licence

Code: PolyForm Noncommercial 1.0.0. Content: all rights reserved. See
`LICENSE` and `THIRD-PARTY-NOTICES.md`.
