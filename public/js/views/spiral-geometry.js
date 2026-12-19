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

const sampleCurve = (a, cx, cy, b, t) => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * cx + t ** 2 * b.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * cy + t ** 2 * b.y,
});

/**
 * The gravity path, one gentle curve per step: each step bows just far
 * enough to clear every dot it doesn't join, so the line never seems to
 * visit a tone out of order (as the circle's curves already do).
 * Returns, per step, the end point and the curve's control point.
 */
export function routePath(points, obstacles, pad = 5) {
  const bows = [0];
  for (let k = 20; k <= 400; k += 20) bows.push(k, -k);
  return points.slice(1).map((b, i) => {
    const a = points[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
    const others = obstacles.filter((o) => o !== a && o !== b);
    let best = null;
    for (const k of bows) {
      const cx = (a.x + b.x) / 2 + nx * k, cy = (a.y + b.y) / 2 + ny * k;
      let clear = Infinity;
      for (let t = 0; t <= 1.0001; t += 0.02) {
        const q = sampleCurve(a, cx, cy, b, t);
        for (const o of others) clear = Math.min(clear, Math.hypot(q.x - o.x, q.y - o.y) - o.r);
      }
      if (!best || clear > best.clear) best = { x: b.x, y: b.y, cx, cy, clear };
      if (clear >= pad) break;
    }
    return { x: best.x, y: best.y, cx: best.cx, cy: best.cy };
  });
}

const frames = new Map();
/**
 * One viewBox for the spiral that holds its dots, helix and path at all
 * twelve turns, so turning never resizes the figure or moves the buttons
 * below it. The line-of-fifths offsets are the same for every tonic, so
 * the box is worked out once and kept.
 */
export function spiralFrame(rankFifths, ghostFifths) {
  const key = `${rankFifths}|${ghostFifths}`;
  if (frames.has(key)) return frames.get(key);
  const pts = [];
  const all = [...rankFifths, ...ghostFifths];
  for (let turn = 0; turn < 12; turn++) {
    const dot = (f) => { const p = spiralPoint(f, turn); return { ...p, r: dotRadius(p.scale) }; };
    const ranks = rankFifths.map(dot);
    const dots = [...ranks, ...ghostFifths.map(dot)];
    for (const d of dots) pts.push({ x: d.x - d.r, y: d.y - d.r }, { x: d.x + d.r, y: d.y + d.r });
    routePath(ranks, dots).forEach((s, i) => {
      for (let t = 0; t <= 1.0001; t += 0.05) pts.push(sampleCurve(ranks[i], s.cx, s.cy, s, t));
    });
    for (let f = Math.min(...all) - 0.6; f <= Math.max(...all) + 0.6; f += 0.1) pts.push(spiralPoint(f, turn));
  }
  const box = fitBox(pts, 6);
  frames.set(key, box);
  return box;
}
