// Where each tone sits on the Gravity spiral: a helix that turns a quarter
// turn and rises one step per fifth (after Chew's Spiral Array; see
// docs/theory-sources.md), seen from a little to the side and drawn with a
// gentle perspective. Pure maths, no DOM, so it can be tested in Node.

// These values were tuned by checking every pair of dots at all twelve turns:
// none touch, and the furthest dot still draws 24 px across on a 320 px phone.
export const RADIUS = 200; // the helix's radius, in SVG units
const RISE = 36; // height gained per fifth
const TILT = 0.65; // how far the view is tipped, in radians
const OFFSET = Math.PI / 12; // a slight starting turn, so no tone hides straight behind another
const DISTANCE = 640; // the viewer's distance: smaller means stronger perspective

/** The helix angle for a tone `fifths` from the tonic, turned by `turn` twelfths of a full turn. */
export const spiralAngle = (fifths, turn = 0) => fifths * (Math.PI / 2) + turn * (Math.PI / 6) + OFFSET;

/**
 * The tone's place on the page: x and y (y grows downward, so more fifths up
 * draws higher), depth (positive toward the viewer) and scale (above 1 in
 * front, below 1 behind) for sizing its dot.
 */
export function spiralPoint(fifths, turn = 0) {
  const a = spiralAngle(fifths, turn);
  const x = RADIUS * Math.sin(a);
  const z = RADIUS * Math.cos(a);
  const y = -fifths * RISE;
  const yView = y * Math.cos(TILT) - z * Math.sin(TILT);
  const depth = y * Math.sin(TILT) + z * Math.cos(TILT);
  const scale = DISTANCE / (DISTANCE - depth);
  return { x: x * scale, y: yView * scale, depth, scale };
}

/** The smallest box holding every point with `margin` round it: an SVG viewBox. */
export function fitBox(points, margin) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs) - margin;
  const y = Math.min(...ys) - margin;
  return { x, y, w: Math.max(...xs) + margin - x, h: Math.max(...ys) + margin - y };
}

const DOT = 30; // a dot's radius before perspective
/** A dot's radius for its perspective scale: nearer draws bigger, but only gently, so the furthest stays easy to press. */
export const dotRadius = (scale) => DOT * (0.75 + 0.25 * scale);
