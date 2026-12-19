import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spiralAngle, spiralPoint, fitBox } from '../public/js/views/spiral-geometry.js';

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
