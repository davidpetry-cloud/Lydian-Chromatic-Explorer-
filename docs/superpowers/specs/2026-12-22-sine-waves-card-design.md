# Gravity: a Sine waves card below the figure (design)

**2026-12-26:** David asked for the card without audio. Everything below about playing sound no longer applies.

David, 2026-12-22. Short design, from the clickable mockup he tried. He
picked its place: its own card below the Circle | Spiral figure.
Status: approved by David, 2026-12-22.

## Intent

See and hear one tone against the Lydian tonic as two plain waves, while its
place in the gravity order stays on screen above. It is a listening aid. It
does not claim that sound explains gravity: Russell's order counts fifths.

## Approaches

- **A. Own card below the figure (chosen).** Follows the tone picked above.
- B. A third layout button beside Circle and Spiral. Hides the order while
  the waves show.

## What the player sees and does

A full-width card, "Sine waves", after the figure, Explore and This tone.

1. **Two waves.** The tonic's wave (dashed) above the tone's (solid), over 20
   thousandths of a second, each labelled in place. In pure tuning, dotted
   lines mark where the peaks meet. A caption says the same in words.
2. **Their sum**, over a tenth of a second, with a caption.
3. **Play together**, **One, then both**, and **Stop**. A Piano | Pure tuning
   switch.
4. **From beats to two notes.** Four picture buttons: the tonic with a second
   tone 2, 8, 30 and 130 times a second higher. Each picture is one second
   of loudness.

The card follows the tonic menu and the picked tone: a tap, the arrow keys,
or Previous / Next. Before any pick it shows rank 2, the fifth.

## Left out, and why

- **The mockup's chart of all twelve as rough or smooth.** Its cutoffs (20, 50
  and 100 a second) have no source that has been read. It can come back when
  Plomp and Levelt's full paper, Roederer or Sethares has been.
- The mockup's four number tiles: the captions already say it.
- Waves and figures, the mockup's other view: not part of this.

## Claims and sources (APA 7)

| Claim | Sources |
| --- | --- |
| Beats a second = the difference between the two frequencies | Moebs et al. (2016), section 17.6; Wolfe (n.d.) |
| Very close simple tones sound rough; far enough apart, they don't | Plomp & Levelt (1965), abstract only; "Critical Band" (n.d.), Wikipedia, as a secondary source |
| Peaks meet after a whole number of tonic waves in pure tuning | Arithmetic from each ratio, computed and unit-tested |

- Moebs, W., Ling, S. J., & Sanny, J. (2016). *University physics volume 1*.
  OpenStax. https://openstax.org/books/university-physics-volume-1/pages/17-6-beats
- Plomp, R., & Levelt, W. J. M. (1965). Tonal consonance and critical
  bandwidth. *The Journal of the Acoustical Society of America, 38*(4),
  548–560. https://doi.org/10.1121/1.1909741
- Wolfe, J. (n.d.). *The musician’s uncertainty principle and Heisenberg’s
  uncertainty principle*. University of New South Wales.
  https://newt.phys.unsw.edu.au/jw/uncertainty.html

The app says which source was read only as an abstract. "Pure" means stacked
fifths of 3:2; the card says other pure tunings exist.

## Calls made here (Claude's, for David to overrule)

- Piano tuning is the default, because the rest of the app sounds that way.
  The caption points to Pure for seeing the peaks meet.
- The tone always sits in the octave above the tonic.
- Sine tones become an instrument the engine knows, not a drone choice, so
  Stop, Esc, hiding the tab and starting another sound all stop them.
- The tuning choice isn't saved.
- Added while building: a link from This tone down to the card and one back,
  for the easy-navigation rule. They move focus and leave the address alone.

## Accessibility (WCAG 2.2 AA)

- Every drawing has its caption as its text alternative. The lines differ by
  dash and label as well as colour, at 3:1 or more.
- Buttons are at least 44 px. Labels keep their size on a phone. No sideways
  page scroll at 320 px.
- Nothing moves or flashes, so there is nothing to switch off for reduced
  motion. Picking a tone never moves keyboard focus into the card.

## Security

- No new network requests, storage, device access or third-party code.
- Drawn with SVG elements and `textContent`: no inline script or style. The
  strict policy in `public/_headers` stays as it is.
- Sound starts only on a press and stops by itself within five seconds.

## Tests

- Unit: ratios, where peaks meet, beat rate, wave paths, sources in APA form.
- Browser, under the real headers: follows the tone and the tonic; each sound
  stops by itself and on Stop; focus stays put; 44 px; 320 px; no policy
  violations.
- Accessibility and security reviews before merge.
