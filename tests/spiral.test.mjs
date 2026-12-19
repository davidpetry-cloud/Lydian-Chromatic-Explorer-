import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spiralAngle, spiralPoint, fitBox, dotRadius, routePath, spiralFrame } from '../public/js/views/spiral-geometry.js';

test('spiral: a quarter turn per fifth, so four fifths make one full turn', () => {
  for (const turn of [0, 1, 5]) {
    for (const k of [-5, 0, 3]) assert.ok(Math.abs(spiralAngle(k + 4, turn) - spiralAngle(k, turn) - 2 * Math.PI) < 1e-9);
  }
});

test('spiral: more fifths up draws higher on the page', () => {
  assert.ok(spiralPoint(4, 0).y < spiralPoint(0, 0).y);
  assert.ok(spiralPoint(-4, 0).y > spiralPoint(0, 0).y);
});

test('spiral: half a turn swaps front and back; front dots draw larger', () => {
  const front = spiralPoint(0, 0);
  const back = spiralPoint(0, 6);
  assert.ok(Math.abs(front.depth + back.depth) < 1e-9);
  assert.ok(front.depth > 0 && front.scale > 1);
  assert.ok(back.depth < 0 && back.scale < 1);
});

test('spiral: the fitted box holds every point with its margin', () => {
  const pts = [-5, -1, 0, 3, 8].map((k) => spiralPoint(k, 2));
  const box = fitBox(pts, 30);
  for (const p of pts) {
    assert.ok(p.x - 30 >= box.x - 1e-9 && p.x + 30 <= box.x + box.w + 1e-9);
    assert.ok(p.y - 30 >= box.y - 1e-9 && p.y + 30 <= box.y + box.h + 1e-9);
  }
});

test('spiral: no two dots (ghosts included) touch at any of the twelve turns', async () => {
  const { gravitySpiral } = await import('../public/js/theory/gravity.js');
  const { parseNote } = await import('../public/js/theory/notes.js');
  const { tones, ghosts } = gravitySpiral(parseNote('C'));
  const all = [...tones, ...ghosts].map((t) => t.fifths);
  for (let turn = 0; turn < 12; turn++) {
    const dots = all.map((f) => { const p = spiralPoint(f, turn); return { ...p, r: dotRadius(p.scale) }; });
    for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
      const gap = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y) - dots[i].r - dots[j].r;
      assert.ok(gap >= 4, `turn ${turn}: fifths ${all[i]} and ${all[j]} are ${gap.toFixed(1)} apart`);
    }
  }
});

// Review fixes (2026-12-19): the path must not pass under tones it doesn't visit,
// and the drawing box must not change size as the spiral turns.
const C_SPIRAL = async () => {
  const { gravitySpiral } = await import('../public/js/theory/gravity.js');
  const { parseNote } = await import('../public/js/theory/notes.js');
  return gravitySpiral(parseNote('C'));
};
const dotAt = (f, turn) => { const p = spiralPoint(f, turn); return { ...p, r: dotRadius(p.scale) }; };
const onCurve = (a, s, t) => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * s.cx + t ** 2 * s.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * s.cy + t ** 2 * s.y,
});

test('spiral: each step of the gravity path clears every tone it does not join, at every turn', async () => {
  const { tones, ghosts } = await C_SPIRAL();
  for (let turn = 0; turn < 12; turn++) {
    const pts = tones.map((t) => dotAt(t.fifths, turn));
    const all = [...pts, ...ghosts.map((g) => dotAt(g.fifths, turn))];
    const steps = routePath(pts, all);
    assert.equal(steps.length, pts.length - 1);
    steps.forEach((s, i) => {
      for (const [k, o] of all.entries()) {
        if (k === i || k === i + 1) continue;
        for (let t = 0; t <= 1; t += 0.02) {
          const q = onCurve(pts[i], s, t);
          const gap = Math.hypot(q.x - o.x, q.y - o.y) - o.r;
          assert.ok(gap >= 3, `turn ${turn}: step ${i + 1}→${i + 2} passes ${gap.toFixed(1)} from dot ${k + 1}`);
        }
      }
    });
  }
});

test('spiral: one drawing box holds every dot and path at all twelve turns', async () => {
  const { tones, ghosts } = await C_SPIRAL();
  const box = spiralFrame(tones.map((t) => t.fifths), ghosts.map((g) => g.fifths));
  const inside = (x, y) => x >= box.x - 1e-6 && x <= box.x + box.w + 1e-6 && y >= box.y - 1e-6 && y <= box.y + box.h + 1e-6;
  for (let turn = 0; turn < 12; turn++) {
    const pts = tones.map((t) => dotAt(t.fifths, turn));
    const all = [...pts, ...ghosts.map((g) => dotAt(g.fifths, turn))];
    for (const d of all) assert.ok(inside(d.x - d.r, d.y - d.r) && inside(d.x + d.r, d.y + d.r), `turn ${turn}: a dot leaves the box`);
    routePath(pts, all).forEach((s, i) => {
      for (let t = 0; t <= 1; t += 0.05) { const q = onCurve(pts[i], s, t); assert.ok(inside(q.x, q.y), `turn ${turn}: step ${i + 1} leaves the box`); }
    });
  }
});
