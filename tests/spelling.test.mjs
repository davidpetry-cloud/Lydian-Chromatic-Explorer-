// The app is written in American English (David, 2026-12-22): practicing, center, color.
// Only words people read are checked. Source titles keep the spelling they were published with.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const BRITISH = /\b(practis\w*|licence\w*|colour\w*|favourit\w*|centre[ds]?|centring|behaviour\w*|neighbour\w*|travell(ing|ed|er)\w*|grey\w*|analys(e|ed|ing)|(harmon|organ|recogn|emphas|memor|real|visual|summar)is(e[ds]?|ing))\b/i;
const root = new URL('../public/', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

test('the pages are written in American English', () => {
  for (const page of ['index.html', 'accessibility.html']) {
    const words = read(page).replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ');
    const labels = [...read(page).matchAll(/(?:aria-label|title|content|placeholder|alt)="([^"]*)"/g)].map((m) => m[1]).join(' ');
    assert.doesNotMatch(words, BRITISH, page);
    assert.doesNotMatch(labels, BRITISH, `${page}: labels`);
  }
});

test('the lessons, exercises and glossary are written in American English', async () => {
  for (const file of readdirSync(new URL('js/data/', root)).filter((f) => f !== 'sources.js')) {
    const text = JSON.stringify(await import(new URL(`js/data/${file}`, root)));
    assert.doesNotMatch(text, BRITISH, file);
  }
});
