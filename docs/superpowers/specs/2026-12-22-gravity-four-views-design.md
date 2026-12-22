# The Gravity view: weight balls, a well and a hill

**Why:** Practice draws gravity as weight balls and a curve. The Gravity view
still used plain numbers, so the one page about gravity didn't teach the
picture. David chose all four mock-ups: "build A, B, C, and D" (2026-12-22).

**Approaches:** balls on the Circle and Spiral only (smallest); those plus the
well (recommended); all four (chosen).

**What it does**
- The switch reads Circle, Spiral, Well, Hill. The choice is remembered under
  the setting it already used; anything unknown falls back to Circle.
- Every tone keeps its number and gains the staff's weight ball: heaviest at
  home, hollow past rank 7. A key under the figure shows all twelve.
- **Well:** home at the bottom. Distance out and height both follow the rank,
  and further from home is always higher on the page. A dashed ring marks where
  the Lydian scale ends. Playing a tone rolls its ball home.
- **Hill:** one straight climb, rank 1 to 12, with a dashed line in the same place.
- The page says the pictures show the order, not a measured pull, and that the
  order past rank 7 is inferred.

**Access:** the same twelve buttons, names, arrow keys and list in every
drawing. On a 320 px phone, tones are at least 44 px across on the circle and
in the well, and at least 24 px on the spiral and the hill (WCAG 2.5.8), where
Previous tone and Next tone are the 44 px way to the same thing. The rolling
ball is off under reduced motion. The key's drawing is hidden from screen
readers; its sentence is not.

**Security:** no new requests, storage or third-party code; SVG is built
element by element; the security headers are unchanged.

**Files:** `views/gravity-mark.js` (the shared ball), `views/well-geometry.js`
(pure maths for the well and the hill), `views/gravity.js`, `prefs.js`,
`index.html`, `app.css`.
