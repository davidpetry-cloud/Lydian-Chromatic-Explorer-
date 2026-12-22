// Where each tone sits in the Gravity well and on the Gravity hill. Pure
// maths, no DOM, so it can be tested in Node. Both show the order of gravity,
// not a measured pull: distance from home follows the rank and nothing else.

const TILT = 0.7; // how flat the well's rings look: 1 is seen from above, 0 from the side
const DEEP = 290; // the well's depth
const NARROW = 75; // smaller makes a narrower spout
const RIM = 182; // the furthest tone's distance out
// The direction each tone lies in, in radians. It carries no meaning: these
// were found by a search that keeps every 44 px target clear of the others on a
// 320 px phone, and every tone higher on the page than the one before it.
const SPREAD = [0, -0.843, -3.359, 0.313, -3.231, 0.07, -2.356, -0.579, -1.784, -1.065, -2.204, -1.451];

export const WELL_R = 26; // a tone's dot
export const HIT_R = 33.8; // its press area: 44 px across on a 320 px phone
export const WELL_BOX = { x: 0, y: -122, w: 400, h: 450 };

const outFor = (rank) => RIM * ((rank - 1) / 11) ** 0.7;
/** A point on the well's surface, `out` from its centre in direction `angle`. */
export const wellSurface = (out, angle) => ({
  x: 200 + out * Math.cos(angle),
  y: out * TILT * Math.sin(angle) + DEEP / (1 + (out / NARROW) ** 2),
  out,
});
export const wellPoint = (rank) => wellSurface(outFor(rank), SPREAD[rank - 1]);

/** The way a ball rolls from its tone down to home. */
export const wellRoll = (rank, steps = 24) => Array.from({ length: steps + 1 }, (_, i) =>
  wellSurface(outFor(rank) * (1 - i / steps), SPREAD[rank - 1]));

const line = (points) => points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
const ring = (out) => line(Array.from({ length: 73 }, (_, i) => wellSurface(out, (i / 72) * 2 * Math.PI)));
/** The well's wire net: rings and spokes. */
export const wellNet = () => [
  ...Array.from({ length: 10 }, (_, i) => ring((i + 1) * 19)),
  ...Array.from({ length: 24 }, (_, i) => line(Array.from({ length: 26 }, (__, j) => wellSurface(j * 7.6, (i / 24) * 2 * Math.PI)))),
];
/** The ring between the last tone of the Lydian scale and the first one outside it. */
export const wellEdge = (inside) => ring((outFor(inside) + outFor(inside + 1)) / 2);

export const HILL_R = 24;
export const HILL_BOX = { x: 0, y: 0, w: 400, h: 580 };
export const hillPoint = (rank) => ({ x: 40 + (rank - 1) * 29.7, y: 544 - (rank - 1) * 46 });
