// The one gravity mark, used on every staff and in every Gravity drawing: a
// ball in a ring, heaviest at home. Hollow means outside the Lydian scale on
// the centre note (ranks past INSIDE). It shows a note's place in the order,
// not a measured amount of pull.
import { INSIDE } from '../theory/reading.js';

const SVG = 'http://www.w3.org/2000/svg';
export const RING_R = 6.2;
export const ballRadius = (rank) => 5.4 - (rank - 1) * 0.36;

/** Draws the mark for `rank` into `g`, centred on (cx, cy) and `k` times the staff's size. */
export function drawWeight(g, rank, cx, cy, k = 1) {
  const out = rank > INSIDE ? ' is-out' : '';
  const circle = (attrs) => {
    const node = document.createElementNS(SVG, 'circle');
    for (const [name, v] of Object.entries(attrs)) node.setAttribute(name, v);
    g.append(node);
  };
  circle({ class: `gravity-ring${out}`, cx, cy, r: RING_R * k });
  circle({ class: `gravity-dot${out}`, 'data-rank': rank, cx, cy, r: (ballRadius(rank) * k).toFixed(2) });
}
