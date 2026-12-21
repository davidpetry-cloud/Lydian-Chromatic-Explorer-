// The Learn tab: renders the chapters and sections in data/learn.js, with a
// contents list at the top. Each example is voiced with nearest-voice leading
// and played through the shared transport, with the chord that's sounding
// marked in the list (aria-current plus a ring).
import { LEARN, CHAPTERS } from '../data/learn.js';
import { HOWTO } from '../data/howto.js';
import { EXERCISES } from '../data/exercises.js';
import { VOICE_RULES } from '../data/voicelead.js';
import { pc, noteName } from '../theory/notes.js';
import { SOURCES } from '../data/sources.js';
import { parseChord, chordName, chordNotes, lydianAnalysis } from '../theory/chords.js';
import { notesReading } from '../theory/voicing-reading.js';
import { gravityReading } from '../theory/reading.js';
import { scaleById } from '../theory/scales.js';
import { voiceProgression } from '../theory/voicing.js';
import { spellerFor } from '../theory/spelling.js';
import { drawStaff, staffChord } from './staff-view.js';
import { learnNotationOn, setLearnNotation, onLearnNotationChange } from './notation-state.js';

const TRADITION = { russell: 'Russell’s idea', classical: 'Classical voice leading', both: 'Both views' };
const VIEW_NAMES = { practice: 'Practice', gravity: 'Gravity' };

const make = (tag, { cls, text, attrs } = {}) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  for (const [k, v] of Object.entries(attrs ?? {})) node.setAttribute(k, v);
  return node;
};

// Smooth scrolling unless the person asked for less motion.
const smoothScroll = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

// A staff box is a Tab stop (so keyboard users can scroll it) only while its
// notation is wider than the box; otherwise Tab skips it.
function syncScrollStop(box) {
  if (box.scrollWidth > box.clientWidth + 1) box.setAttribute('tabindex', '0');
  else box.removeAttribute('tabindex');
}
const scrollStops = new ResizeObserver((entries) => { for (const e of entries) syncScrollStop(e.target); });

export function mountLearn({ app, announce }) {
  const root = document.getElementById('learn-root');
  let active = null; // { id, items, now, label, play }
  const staffBoxes = [];

  function clearActive() {
    if (!active) return;
    active.items.forEach((li) => li.removeAttribute('aria-current'));
    active.now.textContent = 'Silent.';
    active.play.setAttribute('aria-pressed', 'false');
    active = null;
  }

  const redraws = new WeakMap(); // example element → redraw its staff

  // One example: its chords, a grand staff (voiced as it plays), and Play and
  // Stop. Used by the sections and by the How to use it cards. Each note is
  // numbered by its place in its chord, unless the example asks for gravity
  // ranks. withBass says whether the bass note plays (a rootless switch).
  function exampleBlock({ key, example, heading, always = false, withBass = () => true }) {
    const count = example.count === 'rank' ? 'rank' : 'member';
    // Examples without their own tempo (the voice-leading rules) play at an unhurried 72.
    const bpm = example.bpm ?? 72;
    const ex = make('div', { cls: 'learn-example' });
    ex.append(make(heading, { text: `Listen: ${example.label}` }));
    if (example.description) ex.append(make('p', { cls: 'hint', text: example.description }));
    const list = make('ol', { cls: 'learn-chords', attrs: { 'aria-label': 'Chords in this example' } });
    // A chord may carry a jazz display name (Hip voicings); the staff and
    // playback use its basic symbol.
    const chords = example.chords.map(({ symbol, beats, midis, display }) => {
      const chord = parseChord(symbol);
      const name = display ?? chordName(chord);
      list.append(make('li', { text: `${name} · ${beats} beats` }));
      return { chord, beats, midis, name };
    });
    // readFromNotes: each hand-written voicing is read from the notes played
    // (theory/voicing-reading.js); every other example reads from its chord.
    const readings = example.readFromNotes ? chords.map((c) => notesReading(c.chord, c.midis)) : null;
    const items = [...list.children];
    const row = make('div', { cls: 'control-row' });
    // The ▶ and ■ symbols are decoration; screen readers hear just the words.
    const button = (cls, symbol, words) => {
      const b = make('button', { cls, attrs: { type: 'button' } });
      b.append(make('span', { text: symbol, attrs: { 'aria-hidden': 'true' } }), document.createTextNode(` ${words}`));
      return b;
    };
    const play = button('btn btn-primary learn-play', '▶\uFE0E', 'Play example');
    play.setAttribute('aria-pressed', 'false');
    const stop = button('btn learn-stop', '■\uFE0E', 'Stop');
    stop.setAttribute('aria-keyshortcuts', 'Escape'); // Esc stops all sound anywhere in the app
    const now = make('p', { cls: 'now-playing learn-now', text: 'Silent.', attrs: { 'aria-hidden': 'true' } });
    row.append(play, stop);
    // Every chord of the example on one grand staff, voiced as it plays.
    // Voice-leading examples always show it; the rest follow Show notation.
    // Hand-written voicings (the voice-leading rules) play exactly as written.
    const voiced = chords.every((c) => c.midis)
      ? chords.map((c) => ({ bass: 36 + pc(c.chord.bass), upper: c.midis }))
      : voiceProgression(chords.map((c) => c.chord));
    const drawn = () => drawStaff({ chords: chords.map(({ chord }, i) => {
      const centre = readings?.[i]?.tonic ?? lydianAnalysis(chord).tonic ?? chord.root;
      return staffChord(chord, centre, voiced[i].upper, spellerFor(chord, centre), { count, bass: withBass() });
    }) });
    const staffBox = make('div', { cls: 'learn-staff', attrs: {
      role: 'group',
      'aria-label': `Notation for ${example.label}.${example.fault ? ` ${example.fault}` : ''} Scrolls sideways when it is wider than the page.`,
    } });
    staffBox.append(drawn());
    redraws.set(ex, () => { staffBox.replaceChildren(drawn()); syncScrollStop(staffBox); });
    if (always) staffBox.dataset.always = 'true';
    staffBoxes.push(staffBox);
    scrollStops.observe(staffBox);
    ex.append(list, staffBox);
    if (count === 'rank') {
      ex.append(make('p', { cls: 'hint staff-numbers', text: 'The numbers on this staff are gravity ranks, not chord tones: 1 is home, and the higher the number, the further from home.' }));
    }
    if (readings) {
      const lines = make('ul', { cls: 'hip-reading hint', attrs: { 'aria-label': 'Read from the notes played' } });
      readings.forEach((r, i) => {
        const c = chords[i];
        if (!r) { lines.append(make('li', { text: `${c.name}: no parent scale holds these notes.` })); return; }
        const played = [36 + pc(c.chord.bass), ...c.midis];
        const words = gravityReading(played, r.tonic, r.parentNotes, chordNotes(c.chord)).words;
        lines.append(make('li', { text: `${c.name}: read from ${noteName(r.tonic)} (${scaleById(r.parentScale).name}), ranks ${r.ranks[0]} · ${r.ranks.slice(1).join(' ')}; ${words}.` }));
      });
      ex.append(lines);
    }
    if (example.fault) {
      const fault = make('p', { cls: 'vl-fault' });
      fault.append(make('strong', { text: 'At fault:' }), document.createTextNode(` ${example.fault}`));
      ex.append(fault);
    }
    ex.append(row, now);

    play.addEventListener('click', async () => {
      // A second press stops it, like Practice's Play toggles.
      if (active?.play === play) { app.transport.stop('user'); return; }
      if (!(await app.transport.whenReady(app.engine.resume()))) return;
      const label = `${example.label}: ${chords.map((c) => c.name).join(', ')}`;
      // Mark this example active before playing: the first step fires at once.
      clearActive();
      active = { id: key, items, now, label, play };
      play.setAttribute('aria-pressed', 'true');
      app.transport.play({
        kind: 'progression', owner: 'learn', loop: false, bpm, label,
        steps: voiced.map((v) => (withBass() ? [v.bass, ...v.upper] : [...v.upper])),
        durations: chords.map((c) => c.beats),
      });
      if (!items[0].hasAttribute('aria-current')) now.textContent = `Playing: ${label}`;
      announce(`Playing ${label}`);
    });
    stop.addEventListener('click', () => app.transport.stop('user'));
    return ex;
  }

  const sourceRefs = (ids) => ids.map((id) => `[${SOURCES.findIndex((x) => x.id === id) + 1}]`).join(' ');

  // Contents: one link per chapter that has sections. The links move focus to
  // the chapter heading rather than changing the address, which picks the view.
  const hasContent = (id) => LEARN.some((s) => s.chapter === id) || (id === 'exercises' && EXERCISES.length > 0);
  const chapters = CHAPTERS.filter((c) => hasContent(c.id));
  const nav = make('nav', { cls: 'learn-contents', attrs: { 'aria-label': 'Chapters', id: 'learn-contents', tabindex: '-1' } });
  const contents = make('ol');
  const wraps = new Map();
  for (const c of chapters) {
    const link = make('a', { text: c.title, attrs: { href: `#learn-${c.id}` } });
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById(`learn-ch-${c.id}`).focus();
    });
    const li = make('li');
    li.append(link);
    contents.append(li);
    const wrap = make('section', { cls: 'learn-chapter', attrs: { id: `learn-${c.id}`, 'aria-labelledby': `learn-ch-${c.id}` } });
    wrap.append(make('h2', { text: c.title, attrs: { id: `learn-ch-${c.id}`, tabindex: '-1' } }));
    wraps.set(c.id, wrap);
  }
  nav.append(contents);
  root.append(nav, ...wraps.values());

  for (const s of LEARN) {
    const card = make('section', { cls: 'card learn-section', attrs: { id: `learn-${s.id}`, 'aria-labelledby': `learn-h-${s.id}` } });
    card.append(make('h3', { text: s.title, attrs: { id: `learn-h-${s.id}` } }));
    card.append(make('p', { cls: `learn-tradition is-${s.tradition}`, text: TRADITION[s.tradition] }));
    for (const p of s.paragraphs) card.append(make('p', { text: p }));
    // Hip voicings: who the card credits, and (after the examples) its tie-in.
    if (s.credit) card.append(make('p', { cls: 'learn-credit hint', text: s.credit }));

    if (s.ideas.length) {
      const ul = make('ul', { cls: 'learn-ideas', attrs: { 'aria-label': 'Ideas to try' } });
      for (const idea of s.ideas) {
        const li = make('li');
        li.append(make('strong', { text: 'Idea: ' }), document.createTextNode(idea));
        ul.append(li);
      }
      card.append(ul);
    }

    if (s.example) {
      const vl = s.chapter === 'voice-leading';
      card.append(exampleBlock({ key: s.id, example: s.example, heading: 'h4', always: vl }));
    }
    // Several examples per card (Hip voicings), in order.
    (s.examples ?? []).forEach((example, i) => card.append(exampleBlock({ key: `${s.id}-${i}`, example, heading: 'h4' })));
    if (s.tieIn) {
      const tie = make('p', { cls: 'learn-tiein' });
      tie.append(make('strong', { text: 'In gravity: ' }), document.createTextNode(s.tieIn));
      card.append(tie);
    }

    const foot = make('p', { cls: 'learn-foot hint' });
    if (s.try) {
      const first = s.try === 'practice' ? (s.example ?? s.examples?.[0])?.chords?.[0]?.symbol : null;
      const chord = first ? parseChord(first) : null;
      const link = make('a', { text: chord ? `Try ${chordName(chord)} in Practice` : `Try it in ${VIEW_NAMES[s.try]}`, attrs: { href: `#${s.try}` } });
      if (chord) link.addEventListener('click', () => app.practice.setChord(chord, 'learn'));
      foot.append(link, document.createTextNode(' · '));
    }
    foot.append(document.createTextNode(`Sources: ${sourceRefs(s.sources)} (see Reference)`));
    card.append(foot);
    wraps.get(s.chapter).append(card);
  }

  // How to use it: one card per playing situation, in the "Why use it"
  // chapter. Each Try button loads the card's chord into Practice.
  const howto = make('section', { cls: 'card learn-howto', attrs: { id: 'learn-howto', 'aria-labelledby': 'learn-h-howto' } });
  howto.append(make('h3', { text: 'How to use it', attrs: { id: 'learn-h-howto' } }));
  howto.append(make('p', { text: 'Pick the situation you’re in. Steps marked Idea are practice suggestions, not rules; the rest rest on the sources listed.' }));
  const grid = make('div', { cls: 'howto-grid' });
  for (const c of HOWTO) {
    const card = make('article', { cls: 'howto-card', attrs: { id: `howto-${c.id}`, 'aria-labelledby': `howto-h-${c.id}` } });
    card.append(make('h4', { text: c.title, attrs: { id: `howto-h-${c.id}` } }));
    const when = make('p', { cls: 'howto-when' });
    when.append(make('strong', { text: 'When: ' }), document.createTextNode(c.when));
    card.append(when);
    const steps = make('ol', { cls: 'howto-how', attrs: { 'aria-label': 'How' } });
    c.how.forEach((step, i) => {
      const li = make('li');
      if (c.ideas[i]) li.append(make('span', { cls: 'howto-idea', text: 'Idea' }), document.createTextNode(' '));
      li.append(document.createTextNode(step));
      steps.append(li);
    });
    card.append(steps);
    if (c.differ) {
      const differ = make('p', { cls: 'howto-differ' });
      differ.append(make('strong', { text: 'Two views: ' }), document.createTextNode(c.differ));
      card.append(differ);
    }
    if (c.example) card.append(exampleBlock({ key: `howto-${c.id}`, example: c.example, heading: 'h5' }));
    const tryButton = make('button', { cls: 'btn howto-try', text: `Try ${chordName(parseChord(c.tryChord))} in Practice`, attrs: { type: 'button' } });
    tryButton.addEventListener('click', () => {
      app.practice.setChord(parseChord(c.tryChord), 'learn');
      location.hash = '#practice';
    });
    card.append(tryButton, make('p', { cls: 'learn-foot hint', text: `Sources: ${sourceRefs(c.sources)} (see Reference)` }));
    grid.append(card);
  }
  howto.append(grid);
  wraps.get('purpose').append(howto);

  // Exercises: drills to do in the app. Each Try loads its chord into
  // Practice, or opens the view the drill happens in.
  if (wraps.has('exercises')) {
    const intro = make('p', { cls: 'learn-intro', text: 'Drills to do in the app, a few minutes each. They are practice ideas, not rules; the sources back the theory each one practises.' });
    wraps.get('exercises').append(intro);
    for (const x of EXERCISES) {
      const card = make('article', { cls: 'card exercise', attrs: { id: `ex-${x.id}`, 'aria-labelledby': `ex-h-${x.id}` } });
      card.append(make('h3', { text: x.title, attrs: { id: `ex-h-${x.id}` } }));
      const goal = make('p', { cls: 'exercise-goal' });
      goal.append(make('strong', { text: 'Goal:' }), document.createTextNode(` ${x.goal}`));
      const steps = make('ol', { cls: 'exercise-steps', attrs: { 'aria-label': 'Steps' } });
      for (const step of x.steps) steps.append(make('li', { text: step }));
      const listen = make('p', { cls: 'exercise-listen' });
      listen.append(make('strong', { text: 'Listen for:' }), document.createTextNode(` ${x.listen}`));
      card.append(goal, steps, listen);
      if (x.example) card.append(exampleBlock({ key: `ex-${x.id}`, example: x.example, heading: 'h4' }));
      const label = x.tryChord ? `Try ${chordName(parseChord(x.tryChord))} in Practice` : `Open ${VIEW_NAMES[x.tryView]}`;
      const tryButton = make('button', { cls: 'btn exercise-try', text: label, attrs: { type: 'button' } });
      tryButton.addEventListener('click', () => {
        if (x.tryChord) app.practice.setChord(parseChord(x.tryChord), 'learn');
        location.hash = `#${x.tryChord ? 'practice' : x.tryView}`;
      });
      card.append(tryButton, make('p', { cls: 'learn-foot hint', text: `Sources: ${sourceRefs(x.sources)} (see Reference)` }));
      wraps.get('exercises').append(card);
    }
  }

  // Voice-leading rules: both traditions first, then jazz and classical side
  // by side, then planing. Each rule's before and after play as written.
  if (wraps.has('voice-leading')) {
    const box = make('section', { cls: 'card learn-rules', attrs: { id: 'learn-rules', 'aria-labelledby': 'learn-h-rules' } });
    box.append(make('h3', { text: 'Rules, side by side', attrs: { id: 'learn-h-rules' } }));
    box.append(make('p', { text: 'Jazz and classical teaching share a starting point and then part ways. Each rule plays a before and an after; the staff always shows, and a before names the voices at fault.' }));
    const group = (title, tradition, cls) => {
      const g = make('div', { cls: `vl-group ${cls}` });
      g.append(make('h4', { text: title }));
      for (const r of VOICE_RULES.filter((x) => x.tradition === tradition)) {
        const a = make('article', { cls: 'vl-rule', attrs: { id: `vl-${r.id}`, 'aria-labelledby': `vl-h-${r.id}` } });
        a.append(make('h5', { text: r.rule, attrs: { id: `vl-h-${r.id}`, tabindex: '-1' } }), make('p', { text: r.why }));
        // Rootless rules play without the root until the player adds it.
        let rootOn = !r.rootSwitch;
        const withBass = () => rootOn;
        const blocks = [];
        if (r.rootSwitch) {
          const sw = make('button', { cls: 'btn vl-root-toggle', text: 'Play the root in the bass', attrs: { type: 'button', 'aria-pressed': 'false' } });
          sw.addEventListener('click', () => {
            rootOn = !rootOn;
            sw.setAttribute('aria-pressed', String(rootOn));
            if (blocks.some((b) => b.contains(active?.play))) app.transport.stop('user');
            for (const b of blocks) redraws.get(b)();
            announce(rootOn ? 'Root on: the bass plays each chord’s root.' : 'Rootless: the bass is left out.');
          });
          const swRow = make('div', { cls: 'control-row' });
          swRow.append(sw);
          a.append(swRow);
        }
        const block = (k, ex) => { const b = exampleBlock({ key: `vl-${r.id}-${k}`, example: ex, heading: 'h6', always: true, withBass }); blocks.push(b); return b; };
        if (r.before) a.append(block('before', r.before));
        a.append(block('after', r.after));
        r.also.forEach((ex, i) => a.append(block(`also-${i}`, ex)));
        a.append(make('p', { cls: 'learn-foot hint', text: `Sources: ${sourceRefs(r.sources)} (see Reference)` }));
        g.append(a);
      }
      return g;
    };
    const cols = make('div', { cls: 'vl-cols' });
    cols.append(group('Jazz', 'jazz', 'vl-col-jazz'), group('Classical', 'classical', 'vl-col-classical'));
    box.append(group('Both traditions', 'both', 'vl-both'), cols, group('Planing', 'planing', 'vl-planing'));
    wraps.get('voice-leading').append(box);
  }

  // Easy navigation (David, 2026-12-14): every chapter ends with a way back
  // to the chapter list, which takes focus there without changing the address.
  for (const wrap of wraps.values()) {
    const back = make('a', { cls: 'to-contents', attrs: { href: '#learn-contents' } });
    back.append(make('span', { text: '↑ ', attrs: { 'aria-hidden': 'true' } }), document.createTextNode('Back to contents'));
    back.addEventListener('click', (e) => {
      e.preventDefault();
      nav.scrollIntoView({ block: 'start', behavior: smoothScroll() });
      nav.focus({ preventScroll: true });
    });
    wrap.append(back);
  }

  // Learn's own Show notation switch: on unless the player turned it off.
  const toggle = document.getElementById('learn-notation');
  const showStaves = () => {
    toggle.setAttribute('aria-pressed', String(learnNotationOn()));
    for (const b of staffBoxes) b.hidden = !(b.dataset.always || learnNotationOn());
  };
  toggle.addEventListener('click', () => setLearnNotation(!learnNotationOn()));
  onLearnNotationChange(showStaves);
  showStaves();

  app.transport.onStep(({ index, at }) => {
    if (!active || app.transport.current()?.label !== active.label) return;
    const run = active;
    setTimeout(() => {
      if (active !== run) return;
      run.items.forEach((li, i) => (i === index ? li.setAttribute('aria-current', 'true') : li.removeAttribute('aria-current')));
      run.now.textContent = `Playing: ${run.items[index].textContent}`;
    }, Math.max(0, (at - app.engine.now()) * 1000));
  });
  app.transport.onPlay((p) => { if (active && p.label !== active.label) clearActive(); });
  app.transport.onStop(clearActive);
}
