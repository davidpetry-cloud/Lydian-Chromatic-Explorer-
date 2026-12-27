// The Gravity view: the twelve tones from the Lydian tonic, numbered 1–12 by
// the order of tonal gravity and drawn four ways: round the circle of fifths,
// on a spiral of fifths, in a well and up a hill. Every tone carries the
// staff's weight ball. Clicking or pressing Enter on a tone plays it over a
// tonic drone and explains where it sits.
import { noteName, spokenName, pc, parseNote, degreeLabel, asciiName, DEGREE_SEMITONES } from '../theory/notes.js';
import { GRAVITY_DEGREES, gravityOrder, gravitySpiral } from '../theory/gravity.js';
import { spiralPoint, dotRadius, routePath, spiralFrame } from './spiral-geometry.js';
import { PRINCIPAL_SCALES, scaleById, scalePcs } from '../theory/scales.js';
import { describeLimit, gravityLayoutPref, writePref } from '../prefs.js';
import { INSTRUMENTS, BASS_FALLBACK_WORDS, droneMidis } from '../audio/instruments.js';
import { mountWaves } from './waves.js';
import { INSIDE } from '../theory/reading.js';
import { drawWeight, ballRadius } from './gravity-mark.js';
import { wellPoint, wellRoll, wellNet, wellEdge, WELL_BOX, WELL_R, HIT_R, hillPoint, HILL_BOX, HILL_R } from './well-geometry.js';

const SVG = 'http://www.w3.org/2000/svg';
const ROOTS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const CENTER = 200;
const RADIUS = 146;
const LABEL_RADIUS = 191;
const LABEL_APART = 11; // each ball and its number sit side by side along the circle, this far either way
const NODE_R = 34; // 44 px across even on a 320 px phone
const MARK = NODE_R + 3; // a dashed ring just outside the dot; neighbours' rings never touch

const HINTS = {
  circle: 'Each tone is placed round the circle of fifths and numbered by its distance from the tonic, 1 to 12. Tab to the circle, use the arrow keys to walk the order, and press Enter to hear a tone against the tonic.',
  spiral: 'The same twelve tones on a spiral of fifths: each fifth up turns a quarter turn and climbs a step, so tones a major third apart sit one above another. Ranks 1 to 7 climb without a gap; rank 8 skips a step. The two faint dashed circles are spellings the order never uses. The order past rank 7 is inferred, not quoted from Russell. Turn the spiral with the buttons. Tab to the spiral, use the arrow keys to walk the order, and press Enter to hear a tone against the tonic.',
  well: 'The same order as a well, with home at the bottom: the further out and higher up a tone sits, the further it is from home. Tones past the dashed ring are outside the Lydian scale. Left and right only keep the tones apart. This shows the order, not a measured pull, and the order past rank 7 is inferred, not quoted from Russell. Tab to the well, use the arrow keys to walk the order, and press Enter to hear a tone against the tonic.',
  hill: 'The same order as one climb from home, at the foot, to the furthest tone at the top. Tones above the dashed line are outside the Lydian scale. This shows the order, not a measured pull, and the order past rank 7 is inferred, not quoted from Russell. Tab to the hill, use the arrow keys to walk the order, and press Enter to hear a tone against the tonic.',
};

// Original wording: where each rank sits relative to the tonic.
const MEANING = [
  'the Lydian tonic itself: home',
  'the perfect fifth, the strongest pull toward home',
  'the second, two fifths out',
  'the sixth, three fifths out',
  'the major third, four fifths out',
  'the major seventh, five fifths out',
  'the raised fourth, the last tone of the Lydian scale',
  'the raised fifth, the first step beyond Lydian (Lydian Augmented adds it)',
  'the minor third (Lydian Diminished adds it)',
  'the minor seventh (Lydian Flat Seventh adds it)',
  'the perfect fourth (Auxiliary Diminished adds it)',
  'the flat second, the furthest tone from home (Auxiliary Diminished Blues adds it)',
];

const el = (name, attrs = {}) => {
  const node = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

export function mountGravity({ app, announce }) {
  const svg = document.getElementById('gravity-circle');
  const tonicSelect = document.getElementById('gravity-tonic');
  const overlay = document.getElementById('gravity-overlay');
  const note = document.getElementById('gravity-note');
  const nextChoice = document.getElementById('gravity-next-choice');
  const tbody = document.querySelector('#gravity-table tbody');
  let tonic = parseNote('C');
  let focusRank = 1;
  let nodes = [];
  let layout = gravityLayoutPref();
  let turn = 0;
  let walk = ''; // what the step buttons follow: '' is the gravity order, 'scale' the shown scale
  const waves = mountWaves();
  const hint = document.getElementById('gravity-hint');
  const turnRow = document.getElementById('gravity-turn');
  const layoutButtons = { circle: document.getElementById('gravity-layout-circle'), spiral: document.getElementById('gravity-layout-spiral'), well: document.getElementById('gravity-layout-well'), hill: document.getElementById('gravity-layout-hill') };

  // The key: the ball for each of the twelve ranks.
  const key = document.getElementById('gravity-key');
  for (let rank = 1; rank <= 12; rank++) {
    const x = 17 + (rank - 1) * 33.3;
    drawWeight(key, rank, x, 11, 1.5);
    const n = el('text', { class: 'grank', x, y: 36, 'text-anchor': 'middle' });
    n.textContent = String(rank);
    key.append(n);
  }

  for (const r of ROOTS) tonicSelect.add(new Option(noteName(parseNote(r)), r));
  overlay.add(new Option('None', ''));
  for (const s of PRINCIPAL_SCALES) overlay.add(new Option(s.name, s.id));

  function setFocus(rank, move = true) {
    focusRank = ((rank - 1 + 12) % 12) + 1;
    for (const o of nextChoice.options) if (o.value === '' || o.value === 'scale') o.textContent = orderWords(o.value);
    for (const n of nodes) n.g.setAttribute('tabindex', n.rank === focusRank ? '0' : '-1');
    if (move) nodes[focusRank - 1].g.focus();
  }

  const semitones = (rank) => DEGREE_SEMITONES[GRAVITY_DEGREES[rank - 1]] % 12;
  // The shown scale's tones as ranks, in the scale's own rising order.
  const scaleRanks = () => (overlay.value ? scaleById(overlay.value).degrees.map((d) => GRAVITY_DEGREES.indexOf(d) + 1) : []);

  // The tone one step on (by 1) or back (by -1). Gravity order goes round the
  // twelve ranks. Scale order goes round the scale; from a tone outside it,
  // the walk joins at the nearest scale tone in that direction.
  function neighbor(by, mode) {
    if (mode !== 'scale') return ((focusRank - 1 + by + 12) % 12) + 1;
    const here = semitones(focusRank);
    const ranks = scaleRanks();
    if (by > 0) return ranks.find((r) => semitones(r) > here) ?? ranks[0];
    return ranks.findLast((r) => semitones(r) < here) ?? ranks.at(-1);
  }
  const orderWords = (mode) => `In ${mode === 'scale' ? 'scale' : 'gravity'} order: ${noteName(gravityOrder(tonic)[neighbor(1, mode) - 1])}`;

  // The "Next tone to play" menu: the orders first, then all twelve tones,
  // with the shown scale's own tones ahead of the rest.
  function fillNextChoice(order) {
    const kept = nextChoice.value;
    const orderOption = (mode) => new Option(orderWords(mode), mode);
    const option = (rank) => new Option(`${noteName(order[rank - 1])} (degree ${degreeLabel(GRAVITY_DEGREES[rank - 1])}, rank ${rank})`, String(rank));
    const group = (label, ranks) => {
      const g = document.createElement('optgroup');
      g.label = label;
      g.append(...ranks.map(option));
      return g;
    };
    const ranks = order.map((_, i) => i + 1);
    const scale = overlay.value ? scaleById(overlay.value) : null;
    const inside = scaleRanks();
    nextChoice.replaceChildren(...(scale
      ? [orderOption('scale'), orderOption(''), group(`In ${scale.name}`, inside), group('Outside it', ranks.filter((r) => !inside.includes(r)))]
      : [orderOption(''), ...ranks.map(option)]));
    // A single tone still waiting survives a redraw; otherwise the menu shows the order in use.
    nextChoice.value = Number(kept) ? kept : walk;
  }

  // A tone the player chose, by tap, arrow key or button: the waves below follow it.
  function pick(rank, move) {
    setFocus(rank, move);
    waves.show(tonic, focusRank);
  }

  // `up` is how far above the tonic to play it, for a scale walk that rises like a scale.
  async function sound(rank, up = null) {
    const n = nodes[rank - 1];
    const place = up === null ? 0 : scaleRanks().indexOf(rank) + 1;
    const text = `${noteName(n.note)}: rank ${rank} of 12, ${MEANING[rank - 1]}.${place ? ` Tone ${place} of ${scaleRanks().length} in ${scaleById(overlay.value).name}.` : ''}`;
    note.textContent = text;
    // Wait for the piano first, so "Loading the piano" can't drown out the tone's description.
    let outcome = 'ready';
    const ready = app.engine.resume().then(() => app.engine.ensure(app.droneSound)).then((r) => { outcome = r; });
    const ok = await app.transport.whenReady(ready);
    // If the upright bass couldn't load, the drone is a held organ, and says so.
    const droneSound = outcome === 'fallback' ? 'organ' : app.droneSound;
    const words = outcome === 'fallback' ? BASS_FALLBACK_WORDS : INSTRUMENTS[droneSound].name.toLowerCase();
    const label = `Drone on ${noteName(tonic)}, the Lydian tonic, ${words}`;
    announce(outcome === 'fallback' ? `${text} ${label}.` : text);
    if (!ok) return;
    if (app.transport.current()?.label !== label) {
      app.transport.play({ kind: 'drone', owner: 'gravity', steps: [droneMidis(droneSound, pc(tonic))], bpm: 80, loop: true, label, droneSound });
    }
    app.transport.poke();
    app.transport.renew(); // exploring keeps the drone going; it fades only once you stop
    const midi = up === null ? 60 + pc(n.note) : 60 + pc(tonic) + up;
    app.engine.note(midi, app.engine.now() + 0.02, 1.2, { gain: 0.25 });
    if (layout === 'well') roll(rank);
    n.g.classList.add('is-sounding');
    setTimeout(() => n.g.classList.remove('is-sounding'), 600);
  }

  // In the well, a played tone's ball rolls home. Off under reduced motion.
  function roll(rank) {
    svg.querySelector('.groll')?.remove();
    if (rank === 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ball = el('circle', { class: 'groll', r: ballRadius(rank) * 1.6, 'aria-hidden': 'true' });
    svg.append(ball);
    const frames = wellRoll(rank).map((p) => ({ transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)` }));
    ball.animate(frames, { duration: 900, easing: 'ease-in' }).onfinish = () => ball.remove();
  }

  // The circle: each tone round the circle of fifths, its ball and rank just outside it.
  function labelAt(angle) {
    const at = (by) => ({ x: CENTER + LABEL_RADIUS * Math.cos(angle) - by * Math.sin(angle), y: CENTER + LABEL_RADIUS * Math.sin(angle) + by * Math.cos(angle) });
    // The ball always comes first: to the left of its number, or above it.
    const [ball, number] = [at(-LABEL_APART), at(LABEL_APART)].sort((a, b) => (a.x + a.y * 0.9) - (b.x + b.y * 0.9));
    return { lx: number.x, ly: number.y, bx: ball.x, by: ball.y, bk: 1.3 };
  }

  function circleNodes(order) {
    svg.setAttribute('viewBox', '0 -4 400 408');
    const placed = order.map((n, i) => {
      const fifths = (((pc(n) - pc(tonic)) * 7) % 12 + 12) % 12; // steps round the circle of fifths
      const angle = (fifths / 12) * 2 * Math.PI - Math.PI / 2;
      return {
        note: n, rank: i + 1, r: NODE_R,
        x: CENTER + RADIUS * Math.cos(angle), y: CENTER + RADIUS * Math.sin(angle),
        ...labelAt(angle),
      };
    });
    // Each step bows toward the centre, so a line never runs through a tone it skips.
    const d = placed.map((n, i) => {
      if (i === 0) return `M${n.x.toFixed(1)} ${n.y.toFixed(1)}`;
      const p = placed[i - 1];
      const cx = CENTER + ((p.x + n.x) / 2 - CENTER) * 0.45;
      const cy = CENTER + ((p.y + n.y) / 2 - CENTER) * 0.45;
      return `Q${cx.toFixed(1)} ${cy.toFixed(1)} ${n.x.toFixed(1)} ${n.y.toFixed(1)}`;
    }).join(' ');
    svg.append(el('path', { class: 'gpath', d, pathLength: 2400, 'aria-hidden': 'true' }));
    svg.append(el('circle', { class: 'gcenter', cx: CENTER, cy: CENTER, r: 4, 'aria-hidden': 'true' }));
    return placed;
  }

  // Where a ball sits on the edge of its tone: upper right, or upper left on
  // the hill; far enough `out` that the largest text size never touches it.
  const ballOn = (p, r, side, out = 0.9) => ({ bx: p.x + side * r * out, by: p.y - r * out });
  const box = (b) => svg.setAttribute('viewBox', [b.x, b.y, b.w, b.h].join(' '));

  // The well: home at the bottom, each tone further out and higher by its rank.
  function wellNodes(order) {
    box(WELL_BOX);
    for (const d of wellNet()) svg.append(el('path', { class: 'gnet', d, 'aria-hidden': 'true' }));
    svg.append(el('path', { class: 'gedge', d: wellEdge(INSIDE), 'aria-hidden': 'true' }));
    return order.map((n, i) => {
      const p = wellPoint(i + 1);
      return { note: n, rank: i + 1, x: p.x, y: p.y, r: WELL_R, hit: HIT_R, lx: p.x, ly: p.y + 12, ny: p.y - 6, ...ballOn(p, WELL_R, 1), bk: 1.25 };
    });
  }

  // The hill: one straight climb, home at the foot.
  function hillNodes(order) {
    box(HILL_BOX);
    const at = order.map((_, i) => hillPoint(i + 1));
    const [foot, top] = [at[0], at.at(-1)];
    const base = HILL_BOX.y + HILL_BOX.h - 4;
    const y = (at[INSIDE - 1].y + at[INSIDE].y) / 2;
    svg.append(
      el('path', { class: 'gravity-area', d: `M${foot.x} ${foot.y}L${top.x} ${top.y}V${base}H${foot.x}Z`, 'aria-hidden': 'true' }),
      el('path', { class: 'gravity-curve', d: `M${foot.x} ${foot.y}L${top.x} ${top.y}`, 'aria-hidden': 'true' }),
      el('path', { class: 'gedge', d: `M0 ${y}H${HILL_BOX.w}`, 'aria-hidden': 'true' }),
    );
    for (const [words, dy] of [['Outside Lydian', -10], ['Inside Lydian', 24]]) {
      const t = el('text', { class: 'gside', x: 2, y: y + dy, 'aria-hidden': 'true' });
      t.textContent = words;
      svg.append(t);
    }
    return order.map((n, i) => ({ note: n, rank: i + 1, ...at[i], r: HILL_R, lx: at[i].x, ly: at[i].y + 12, ny: at[i].y - 6, ...ballOn(at[i], HILL_R, -1), bk: 1.25 }));
  }

  // The spiral: one fifth up is a quarter turn and a step higher (Chew's Spiral Array).
  function spiralNodes() {
    const { tones, ghosts } = gravitySpiral(tonic);
    const at = (fifths) => {
      const p = spiralPoint(fifths, turn);
      // The rank sits inside the dot, under the name, so labels never collide.
      const r = dotRadius(p.scale);
      return { ...p, r, lx: p.x, ly: p.y + 15, ny: p.y - 8, ...ballOn(p, r, 1, 0.98), bk: 1.35 };
    };
    const placed = tones.map((t) => ({ note: t.note, rank: t.rank, ...at(t.fifths) }));
    const faint = ghosts.map((g) => ({ note: g.note, ...at(g.fifths) }));
    const all = [...placed, ...faint];
    // One box for every turn, so turning never resizes the figure or moves the buttons.
    const box = spiralFrame(tones.map((t) => t.fifths), ghosts.map((g) => g.fifths));
    svg.setAttribute('viewBox', [box.x, box.y, box.w, box.h].map((v) => v.toFixed(1)).join(' '));
    // The helix itself, split where it passes behind: the back runs dashed and under everything.
    const span = tones.map((t) => t.fifths).concat(ghosts.map((g) => g.fifths));
    const runs = [];
    for (let f = Math.min(...span) - 0.6; f <= Math.max(...span) + 0.6; f += 0.1) {
      const p = spiralPoint(f, turn);
      const back = p.depth < 0;
      if (!runs.length || runs.at(-1).back !== back) runs.push({ back, pts: runs.length ? [runs.at(-1).pts.at(-1)] : [] });
      runs.at(-1).pts.push(p);
    }
    const spine = (run) => el('path', {
      class: `gspine${run.back ? ' is-back' : ''}`, 'aria-hidden': 'true',
      d: run.pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '),
    });
    for (const run of runs.filter((r) => r.back)) svg.append(spine(run));
    // Each step bows just enough to clear the tones it doesn't join.
    const d = [`M${placed[0].x.toFixed(1)} ${placed[0].y.toFixed(1)}`, ...routePath(placed, all).map((s) =>
      `Q${s.cx.toFixed(1)} ${s.cy.toFixed(1)} ${s.x.toFixed(1)} ${s.y.toFixed(1)}`)].join(' ');
    svg.append(el('path', { class: 'gpath', d, pathLength: 2400, 'aria-hidden': 'true' }));
    for (const run of runs.filter((r) => !r.back)) svg.append(spine(run));
    // Spellings the order never uses (A♭ and C♯ from C): faint, and silent to screen readers.
    for (const g of faint) {
      const ghost = el('g', { class: 'gghost', 'aria-hidden': 'true' });
      const name = el('text', { x: g.x, y: g.y + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle' });
      name.textContent = noteName(g.note);
      ghost.append(el('circle', { cx: g.x, cy: g.y, r: g.r }), name);
      svg.append(ghost);
    }
    return placed;
  }

  function render() {
    const order = gravityOrder(tonic);
    const inScale = overlay.value ? scalePcs(tonic, overlay.value) : null;
    svg.replaceChildren();
    svg.dataset.layout = layout;
    // The dots stay in rank order in the page, so a screen reader meets them 1 to 12 whatever the drawing.
    nodes = { circle: circleNodes, spiral: spiralNodes, well: wellNodes, hill: hillNodes }[layout](order);
    for (const n of nodes) {
      const member = inScale?.has(pc(n.note));
      const g = el('g', {
        class: `gnode${n.rank === 1 ? ' is-tonic' : ''}${n.rank <= 7 ? ' is-lydian' : ''}${member ? ' is-member' : ''}`,
        role: 'button', tabindex: '-1', 'data-rank': n.rank,
        'aria-label': `${spokenName(n.note)}, rank ${n.rank} of 12${member ? ', in the scale' : ''}`,
      });
      g.append(
        el('circle', { class: 'gdot', cx: n.x, cy: n.y, r: n.r }),
        member ? el('circle', { class: 'gmark', cx: n.x, cy: n.y, r: n.r + 3 }) : el('g'),
      );
      const name = el('text', { x: n.x, y: n.ny ?? n.y + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'gname' });
      name.textContent = noteName(n.note);
      const rank = el('text', { x: n.lx, y: n.ly, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'grank' });
      rank.textContent = String(n.rank);
      g.append(name, rank);
      drawWeight(g, n.rank, n.bx, n.by, n.bk);
      if (n.hit) g.append(el('circle', { class: 'ghit', cx: n.x, cy: n.y, r: n.hit }));
      g.addEventListener('click', () => { pick(n.rank, false); sound(n.rank); });
      svg.append(g);
      n.g = g;
    }
    tbody.replaceChildren(...order.map((n, i) => {
      const tr = document.createElement('tr');
      for (const text of [String(i + 1), spokenName(n), degreeLabel(GRAVITY_DEGREES[i])]) {
        const td = document.createElement('td');
        td.textContent = text;
        tr.append(td);
      }
      return tr;
    }));
    fillNextChoice(order);
    setFocus(focusRank, false);
    waves.show(tonic);
  }

  // A tonic spelled outside the twelve picker roots (F♭ from G♭7) gets its own option.
  let spelled = null;
  function setTonic(next) {
    tonic = next;
    nextChoice.value = walk; // a tone chosen in the old key doesn't carry over
    spelled?.remove();
    spelled = null;
    const match = ROOTS.find((r) => r === asciiName(next));
    if (match) {
      tonicSelect.value = match;
    } else {
      spelled = new Option(noteName(next), asciiName(next), true, true);
      tonicSelect.add(spelled);
    }
    render();
  }

  svg.addEventListener('keydown', (e) => {
    const moves = { ArrowRight: focusRank + 1, ArrowDown: focusRank + 1, ArrowLeft: focusRank - 1, ArrowUp: focusRank - 1, Home: 1, End: 12 };
    if (e.key in moves) { e.preventDefault(); pick(moves[e.key]); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(focusRank, false); sound(focusRank); }
  });
  // Big step buttons, so the ladder can be climbed on a phone without aiming at a dot.
  // They follow the gravity order, or the shown scale from its tonic up to the tonic above.
  function step(by) {
    const from = semitones(focusRank);
    pick(neighbor(by, walk), false);
    if (walk !== 'scale') { sound(focusRank); return; }
    const to = semitones(focusRank);
    sound(focusRank, by > 0 && to === 0 && from > 0 ? 12 : to);
  }
  document.getElementById('gravity-prev').addEventListener('click', () => step(-1));
  // A chosen next tone plays once; then the menu goes back to the order in use.
  document.getElementById('gravity-next').addEventListener('click', () => {
    const chosen = Number(nextChoice.value);
    if (!chosen) { step(1); return; }
    nextChoice.value = walk;
    pick(chosen, false);
    sound(focusRank, walk === 'scale' ? semitones(chosen) : null);
  });
  nextChoice.addEventListener('change', () => { if (!Number(nextChoice.value)) walk = nextChoice.value; });
  tonicSelect.addEventListener('change', () => { tonic = parseNote(tonicSelect.value); nextChoice.value = walk; render(); });
  // Showing a scale means the buttons walk it; hiding it goes back to the gravity order.
  overlay.addEventListener('change', () => { walk = overlay.value ? 'scale' : ''; render(); });
  document.getElementById('gravity-stop').addEventListener('click', () => app.transport.stop('user'));
  app.events.addEventListener('tonic', (e) => setTonic(e.detail));
  const status = document.getElementById('gravity-status');
  app.transport.onPlay((p) => { status.textContent = `Playing: ${p.label}`; });
  app.transport.onStop((reason) => {
    status.textContent = reason === 'limit' ? `Faded out after ${describeLimit(app.transport.limit())}.` : 'Silent.';
  });

  function showLayout(next) {
    layout = next;
    for (const [id, b] of Object.entries(layoutButtons)) b.setAttribute('aria-pressed', String(id === layout));
    turnRow.hidden = layout !== 'spiral';
    hint.textContent = HINTS[layout];
    svg.classList.remove('is-turning');
  }
  for (const [id, b] of Object.entries(layoutButtons)) {
    b.addEventListener('click', () => { writePref('lce.gravityLayout', id); showLayout(id); render(); });
  }
  // Turning is instant (no animation to sit through) and keeps the tone in focus.
  const spin = (by) => { turn = (turn + by + 12) % 12; svg.classList.add('is-turning'); render(); };
  document.getElementById('gravity-turn-left').addEventListener('click', () => spin(-1));
  document.getElementById('gravity-turn-right').addEventListener('click', () => spin(1));

  // Down to the sine waves and back, without touching the URL or the view.
  function jump(link, target, focusOn) {
    document.getElementById(link).addEventListener('click', (e) => {
      e.preventDefault();
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Measured now: the sticky header grows when its menu wraps.
      const header = document.querySelector('.app-header').offsetHeight;
      const top = document.getElementById(target).getBoundingClientRect().top + scrollY - header - 16;
      scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
      focusOn().focus({ preventScroll: true });
    });
  }
  jump('to-waves', 'waves', () => document.getElementById('h-waves'));
  jump('waves-back', 'gravity-root', () => nodes[focusRank - 1].g);

  showLayout(layout);
  render();
  return { setTonic };
}
