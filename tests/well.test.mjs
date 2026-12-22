import test from 'node:test';
import assert from 'node:assert/strict';
import { wellPoint, wellRoll, WELL_BOX, HIT_R, hillPoint, HILL_BOX, HILL_R } from '../public/js/views/well-geometry.js';

const RANKS = Array.from({ length: 12 }, (_, i) => i + 1);
const near = (pts) => Math.min(...pts.flatMap((a, i) => pts.slice(0, i).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
const inside = (p, r, b) => p.x - r >= b.x && p.x + r <= b.x + b.w && p.y - r >= b.y && p.y + r <= b.y + b.h;

test('well and hill: further from home is always further out and higher on the page', () => {
  const well = RANKS.map(wellPoint), hill = RANKS.map(hillPoint);
  for (let i = 1; i < 12; i++) {
    assert.ok(well[i].out > well[i - 1].out, `well: rank ${i + 1} is further out`);
    assert.ok(well[i].y < well[i - 1].y, `well: rank ${i + 1} is higher`);
    assert.ok(hill[i].y < hill[i - 1].y && hill[i].x > hill[i - 1].x, `hill: rank ${i + 1} climbs`);
  }
});

test('well and hill: no two targets touch, and every tone is inside its box', () => {
  const well = RANKS.map(wellPoint), hill = RANKS.map(hillPoint);
  assert.ok(near(well) >= HIT_R * 2, `well targets: ${near(well)}`);
  assert.ok(near(hill) >= (HILL_R + 3) * 2, `hill dots with a scale ring: ${near(hill)}`);
  for (const p of well) assert.ok(inside(p, HIT_R, WELL_BOX), JSON.stringify(p));
  for (const p of hill) assert.ok(inside(p, HILL_R + 3, HILL_BOX), JSON.stringify(p));
});

test('well: a ball rolls from its tone down to home', () => {
  const path = wellRoll(9);
  assert.deepEqual([path[0].x, path[0].y], [wellPoint(9).x, wellPoint(9).y]);
  assert.ok(Math.hypot(path.at(-1).x - wellPoint(1).x, path.at(-1).y - wellPoint(1).y) < 0.01);
});
