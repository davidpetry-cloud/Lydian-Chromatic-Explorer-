// The Practice view: the chord's Lydian tonic and parent scale, the ladder
// of seven principal scales (ingoing → outgoing), the keyboard, and the
// practice controls. Every sound is mirrored on screen and in text.
import { GLOSSARY } from '../data/glossary.js';
import { noteName, spokenName, pc, ascendingMidis, degreeLabel } from '../theory/notes.js';
import { scaleById, scaleNotes } from '../theory/scales.js';
import { modeFrom } from '../theory/modes.js';
import { gravityRank } from '../theory/gravity.js';
import { QUALITIES, chordNotes, chordName, spokenChord, lydianAnalysis } from '../theory/chords.js';
import { mountChordInput } from '../input/chord-input.js';
import { createKeyboard } from './keyboard.js';
import { mountVoicings } from './voicings.js';
import { drawLine } from './staff-view.js';
import { mountScaleStaff } from './scale-staff.js';
import { spellMidi } from '../theory/spelling.js';
import { rankFrom } from '../theory/reading.js';
import { createFlashGate } from './flash-gate.js';
import { writePref, volumePref, dronePref, describeLimit, loopVoicingPref, holdDronePref } from '../prefs.js';
import { notationOn, setNotation, onNotationChange } from './notation-state.js';
import { VOICINGS, voiceAs } from '../theory/voicings.js';
import { resolveDrone } from '../audio/drone.js';
import { INSTRUMENTS, DRONE_SOUNDS, BASS_FALLBACK_WORDS, droneMidis as droneMidisFor } from '../audio/instruments.js';
import { parseNote } from '../theory/notes.js';
import { susReadings, ladderLine } from '../theory/sus-readings.js';

const $ = (id) => document.getElementById(id);
const names = (notes) => notes.map(noteName).join(' ');
const DIRECTION_WORD = { up: 'ascending', down: 'descending', updown: 'up and down' };

function fitLine(row, chordTones) {
  if (row.holdsChord) return 'Holds every chord tone';
  const changes = chordTones
    .filter((n) => row.missing.includes(pc(n)))
    .map((n) => {
      const twin = row.notes.find((s) => s.letter === n.letter);
      return twin ? `${noteName(n)} → ${noteName(twin)}` : `leaves out ${noteName(n)}`;
    });
  return `Changes: ${changes.join(', ')}`;
}

export function mountPractice({ app, announce, initialText }) {
  const state = { chord: null, analysis: null, scaleId: null, bpm: 88 }; // 88 bpm by default (David, 2026-12-04)
  const keyboard = createKeyboard($('keyboard'), { onKey: playKey });
  const scaleStaff = mountScaleStaff();
  const ladder = $('ladder');

  const DRONE_WORDS = { bass: 'the bass note', tonic: 'the Lydian tonic', root: 'the chord root', other: 'your chosen note' };
  const droneChoice = () => ({ mode: $('drone-on').value, note: $('drone-other').value });
  const droneNote = () => resolveDrone(droneChoice(), state.chord, state.analysis.tonic);
  const droneMidis = () => droneMidisFor(app.droneSound, pc(droneNote()));
  const droneSoundWord = () => INSTRUMENTS[app.droneSound].name.toLowerCase();


  // The selected scale read from the chord root, when "Start on: Chord root" is chosen and the root is in it.
  function fromRoot() {
    if ($('start-on').value !== 'root') return null;
    return modeFrom(scaleNotes(state.analysis.tonic, state.scaleId), state.chord.root);
  }

  function scaleSteps() {
    const rooted = fromRoot();
    const up = ascendingMidis(rooted ? rooted.notes : scaleNotes(state.analysis.tonic, state.scaleId), 3); // octave 3: on the keyboard (C3–B4)
    const dir = $('direction').value;
    const seq = dir === 'down' ? [...up].reverse() : dir === 'updown' ? [...up, ...up.slice(1, -1).reverse()] : up;
    return seq.map((m) => [m]);
  }

  function scaleLabel() {
    return `${noteName(state.analysis.tonic)} ${scaleById(state.scaleId).name}`;
  }

  const BUTTON_FOR = { scale: 'play-scale', drone: 'drone', chordLoop: 'chord-loop' };
  const SILENT = 'Silent. Press a play button to start.';

  // Pressed buttons and the "now playing" line always mirror what the
  // transport is actually playing, whichever view started it.
  function showPlaying(pattern) {
    const active = pattern ? BUTTON_FOR[pattern.kind] : null;
    for (const b of Object.values(BUTTON_FOR)) $(b).setAttribute('aria-pressed', String(b === active));
    $('now-playing').textContent = pattern ? `Playing: ${pattern.label}` : SILENT;
  }

  // A chord change while playing is announced together with what plays next,
  // so one message can't overwrite the other.
  let pendingChordMessage = null;

  // The upright bass couldn't load: the drone plays a held organ instead, and says so.
  function organInstead(pattern) {
    const midis = droneMidisFor('organ', pc(droneNote()));
    const words = `, ${INSTRUMENTS.bass.name.toLowerCase()}`;
    return {
      ...pattern,
      droneSound: 'organ',
      // A lead carries a drone per chord: each becomes the organ's root and fifth.
      ...(pattern.stepDrones ? { stepDrones: pattern.stepDrones.map((d) => (d?.length ? droneMidisFor('organ', d[0] % 12) : d)) }
        : pattern.kind === 'drone' ? { steps: [midis] } : { drone: midis }),
      label: pattern.label.endsWith(words) ? `${pattern.label.slice(0, -words.length)}, ${BASS_FALLBACK_WORDS}` : `${pattern.label}; drone: ${BASS_FALLBACK_WORDS}`,
    };
  }

  async function start(pattern) {
    let outcome = 'ready';
    const ready = app.engine.resume()
      .then(() => app.engine.ensure(pattern.droneSound ?? 'piano'))
      .then((r) => { outcome = r; });
    if (!(await app.transport.whenReady(ready))) return;
    if (outcome === 'fallback') pattern = organInstead(pattern);
    app.engine.setVolume(Number($('volume').value) / 100);
    app.transport.play({ ...pattern, owner: 'practice' });
    announce(pendingChordMessage ? `${pendingChordMessage} Playing ${pattern.label}.` : pattern.label);
    pendingChordMessage = null;
  }

  function scaleRunLabel(bpm) {
    const rooted = fromRoot();
    const root = noteName(state.chord.root);
    const from = rooted ? ` from ${root}${rooted.name ? ` (${root} ${rooted.name})` : ''}` : '';
    return `${scaleLabel()}${from}, ${DIRECTION_WORD[$('direction').value]}, ${bpm} bpm`;
  }
  // Chord loop plays the voicing picked beside it (Close by default, David);
  // one that doesn't fit the chord plays Close and says so.
  const LOOP_VOICINGS = VOICINGS.filter((v) => v.status === 'verified');
  function loopVoicing() {
    const v = LOOP_VOICINGS.find((x) => x.id === $('loop-voicing').value) ?? LOOP_VOICINGS[0];
    const centre = droneNote();
    const midis = voiceAs(v.id, state.chord, { centre });
    if (midis) return { midis, words: v.name };
    return { midis: voiceAs('close', state.chord, { centre }), words: `Close (${v.name} doesn’t fit ${chordName(state.chord)})` };
  }
  function markLoopVoicings() {
    for (const o of $('loop-voicing').options) {
      const v = LOOP_VOICINGS.find((x) => x.id === o.value);
      const fits = voiceAs(v.id, state.chord, { centre: droneNote() });
      o.textContent = v.id === 'close' ? 'Close (default)' : fits ? v.name : `${v.name} (not for ${chordName(state.chord)})`;
    }
  }
  const chordLoopLabel = (bpm) => `${chordName(state.chord)} chord loop, ${loopVoicing().words}, ${bpm} bpm`;

  function playScale() {
    const bpm = state.bpm;
    const label = scaleRunLabel(bpm);
    const held = $('hold-tonic').checked;
    start({ kind: 'scale', steps: scaleSteps(), bpm, loop: true, label, drone: held ? droneMidis() : null, droneSound: held ? app.droneSound : undefined });
  }

  function playDrone() {
    const label = `Drone on ${noteName(droneNote())}, ${DRONE_WORDS[droneChoice().mode]}, ${droneSoundWord()}`;
    start({ kind: 'drone', steps: [droneMidis()], bpm: state.bpm, loop: true, label, droneSound: app.droneSound });
  }

  function playChordLoop() {
    // The bass note sounds lowest (octave 2), the picked voicing above it.
    const tones = [36 + pc(state.chord.bass), ...loopVoicing().midis];
    const label = chordLoopLabel(state.bpm);
    // Struck once a bar and held, like a pianist comping on the downbeat.
    start({ kind: 'chordLoop', steps: [tones], durations: [4], bpm: state.bpm, loop: true, label });
  }

  // Practice only follows its own playback; a Learn example or a Gravity
  // drone keeps playing when the chord changes here.
  const ours = () => app.transport.current()?.owner === 'practice';

  function restartIfPlaying() {
    const current = app.transport.current();
    if (!current || current.owner !== 'practice') return;
    if (current.kind === 'scale') playScale();
    else if (current.kind === 'drone') playDrone();
    else if (current.kind === 'voicing' || current.kind === 'voicings' || current.kind === 'lead') voicings.chordChanged();
    else playChordLoop();
  }

  async function playKey(midi) {
    if (!(await app.transport.whenReady(app.engine.resume(), 'key'))) return;
    app.transport.poke();
    app.engine.note(midi, app.engine.now() + 0.01, 0.6);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { keyboard.flash(midi, 600); scaleStaff.lightNotes([midi], 600); }
  }

  // "From C: C D E♭ F G A B♭": the same notes, read from the chord root.
  function fromRootLine(notes) {
    const root = noteName(state.chord.root);
    const m = modeFrom(notes, state.chord.root);
    if (!m) return `From ${root}: ${root} isn't in this scale`;
    return `From ${root}: ${names(m.notes)}`;
  }

  // What a row leads with: the familiar mode from the chord root ("C Dorian"),
  // or the Lydian scale's own name when the root isn't in it or the mode has no name.
  function rowLead(row) {
    const m = modeFrom(row.notes, state.chord.root);
    return m && m.name ? `${noteName(state.chord.root)} ${m.name}` : `${noteName(state.analysis.tonic)} ${row.scale.name}`;
  }

  // The horizontal view: the mode from the chord root as a line of whole
  // notes, each rank (from the drone note) under it, the chord tones ringed.
  function modeLine(notes, chordTones) {
    const m = modeFrom(notes, state.chord.root);
    if (!m) return [];
    const centre = droneNote();
    const spelled = ascendingMidis(m.notes, 4).slice(0, -1).map((midi) => spellMidi(midi, notes));
    return [drawLine({ notes: spelled, ranks: spelled.map((n) => rankFrom(centre, n.midi % 12)), chordTones: new Set(chordTones.map(pc)) })];
  }

  function renderLadder(chordTones) {
    ladder.replaceChildren();
    state.analysis.ladder.forEach((row, i) => {
      const li = document.createElement('li');
      li.className = 'ladder-row';
      const lead = rowLead(row);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ladder-card';
      btn.dataset.scale = row.scale.id;
      btn.setAttribute('aria-pressed', String(row.scale.id === state.scaleId));
      const parts = [
        ['span', 'ladder-mode', lead],
        ['span', 'ladder-rank', String(i + 1)],
        ['span', 'ladder-name', `${noteName(state.analysis.tonic)} ${row.scale.name}`],
        ['span', 'ladder-notes mono', names(row.notes)],
        ['span', 'ladder-degrees mono', row.scale.degrees.map(degreeLabel).join(' ')],
        ['span', `ladder-fit ${row.holdsChord ? 'fit-holds' : 'fit-changes'}`, `${row.holdsChord ? '●' : '◐'} ${fitLine(row, chordTones)}`],
        ['span', 'ladder-from', fromRootLine(row.notes)],
      ];
      const ids = parts.map((_, k) => `ladder-${i}-${k}`);
      parts.forEach(([tag, cls, text], k) => {
        const s = document.createElement(tag);
        s.className = cls;
        s.id = ids[k];
        s.textContent = text;
        btn.append(s);
      });
      const scaleName = parts[2][2];
      // Said once: when the mode is the scale itself, the lead already names it.
      if (lead === scaleName) btn.querySelector('.ladder-name').classList.add('is-repeat');
      btn.setAttribute('aria-labelledby', lead === scaleName ? `${ids[1]} ${ids[0]}` : `${ids[1]} ${ids[0]} ${ids[2]}`);
      btn.setAttribute('aria-describedby', `${ids[5]} ${ids[3]} ${ids[6]}`);
      // Picking a card only selects it. Sound starts from Play scale; if a scale
      // is already sounding, it switches to the new one.
      btn.addEventListener('click', () => {
        selectScale(row.scale.id);
        if (app.transport.current()?.kind === 'scale') playScale();
      });
      // Each row plays its own scale: one press picks it and starts it.
      const play = document.createElement('button');
      play.type = 'button';
      play.className = 'ladder-play';
      play.id = `ladder-play-${i}`;
      play.setAttribute('aria-label', `Play ${lead}`);
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '▶\uFE0E';
      play.append(icon);
      play.addEventListener('click', () => { selectScale(row.scale.id); playScale(); });
      li.append(btn, play);
      if (notationOn()) li.append(...modeLine(row.notes, chordTones));
      ladder.append(li);
    });
  }

  // The chosen scale on the grand staff, starting where "Start on" says.
  function showScaleStaff() {
    const { tonic } = state.analysis;
    const { root } = state.chord;
    const notes = scaleNotes(tonic, state.scaleId);
    const rooted = fromRoot();
    const name = !rooted ? scaleLabel() : rooted.name ? `${noteName(root)} ${rooted.name}` : pc(root) === pc(tonic) ? scaleLabel() : `${scaleLabel()} from ${noteName(root)}`;
    // Started on the tonic: name the familiar mode from the chord root too.
    const fromChord = !rooted && pc(root) !== pc(tonic) ? modeFrom(notes, root) : null;
    scaleStaff.show({ rootMode: fromChord?.name ? `${noteName(root)} ${fromChord.name}` : null, notes: rooted?.notes ?? notes, name, chordNotes: chordNotes(state.chord), centre: droneNote(), missing: $('start-on').value === 'root' && !rooted ? root : null, tonic });
  }

  function selectScale(id) {
    state.scaleId = id;
    for (const b of ladder.querySelectorAll('.ladder-card')) b.setAttribute('aria-pressed', String(b.dataset.scale === id));
    $('selected-scale').textContent = scaleLabel();
    const notes = scaleNotes(state.analysis.tonic, id);
    keyboard.update({
      lit: new Set(notes.map(pc)),
      ringed: new Set(chordNotes(state.chord).map(pc)),
      names: new Map([...chordNotes(state.chord), ...notes].map((n) => [pc(n), n])),
    });
    showScaleStaff();
  }

  function renderGravity() {
    const tonic = state.analysis.tonic;
    const depth = Math.max(...state.analysis.parentNotes.map((n) => gravityRank(tonic, pc(n))));
    const strip = $('gravity-strip');
    strip.replaceChildren(...Array.from({ length: 12 }, (_, i) => {
      const dot = document.createElement('span');
      dot.className = `gdot${i < depth ? ' is-on' : ''}`;
      return dot;
    }));
    $('gravity-text').textContent = `Uses ${depth} of 12 tones, counted outward from ${noteName(tonic)}.`;
  }

  // A sus chord has no single parent scale: list its Lydian tonics, each a
  // "Hear from" button that sets the drone (David: a lasting drone setting).
  function renderSus(chord, tones) {
    const a = state.analysis;
    $('sus-panel').hidden = !a.noSingleParent;
    $('sus-tonics').replaceChildren();
    if (!a.noSingleParent) return;
    // A chord with named homes (Clyd7) lists them; a sus chord lists every Lydian tonic.
    const readings = a.homes ? [] : susReadings(chord);
    $('sus-readings').textContent = a.homes
      ? `${chordName(chord)} (${names(tones)}) has two homes.`
      : `${chordName(chord)} (${names(tones)}) has no single parent scale.${readings.length ? ` Also read as: ${readings.join(' · ')}.` : ''}`;
    $('sus-tonics-label').textContent = a.homes
      ? 'Its homes. Pick one to hear the chord from it (this sets the drone):'
      : 'Lydian tonics that hold it, from ingoing to outgoing. Pick one to hear the chord from it (this sets the drone):';
    for (const [i, t] of a.tonics.entries()) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.textContent = a.homes ? `Hear from ${noteName(t)} (${scaleById(a.homes[i].scale).name})` : `Hear from ${noteName(t)}`;
      b.setAttribute('aria-pressed', String(pc(t) === pc(a.tonic)));
      b.addEventListener('click', () => {
        const option = [...$('drone-other').options].find((o) => pc(parseNote(o.value)) === pc(t));
        $('drone-on').value = 'other';
        $('drone-other').value = option.value;
        droneChanged();
        $('sus-tonics').querySelectorAll('button')[a.tonics.indexOf(t)]?.focus({ preventScroll: true });
      });
      $('sus-tonics').append(b);
    }
    $('sus-ladder').textContent = a.homes ? '' : ladderLine(a.tonics);
    $('sus-ladder').hidden = Boolean(a.homes);
  }

  let firstChord = true;
  function onChord({ chord }) {
    state.chord = chord;
    // A sus chord has no single parent: the drone note picks the tonic heard
    // ("Drone on: Lydian tonic" means its most ingoing one).
    state.analysis = lydianAnalysis(chord, { centre: resolveDrone(droneChoice(), chord, lydianAnalysis(chord).tonic) });
    const tones = chordNotes(chord);
    $('tonic').textContent = noteName(state.analysis.tonic);
    $('tonic-spoken').textContent = spokenName(state.analysis.tonic);
    $('chord-name').textContent = `for ${chordName(chord)} (${QUALITIES[chord.quality].label}: ${names(tones)})`;
    $('parent-name').textContent = `${noteName(state.analysis.tonic)} ${scaleById(state.analysis.parentScale).name}`;
    $('parent-notes').textContent = names(state.analysis.parentNotes);
    // Say so when the bass sits outside the parent scale (a pedal like D/C):
    // the app doesn't guess a different analysis for it.
    const inParent = state.analysis.parentNotes.some((n) => pc(n) === pc(chord.bass));
    $('bass-note').textContent = inParent ? ''
      : `The bass ${noteName(chord.bass)} isn't in ${$('parent-name').textContent}: it sounds as a pedal under this chord. Sources don't settle how Russell analyses that, so the parent shown is the chord's own.`;
    renderSus(chord, tones);
    markLoopVoicings();
    renderGravity();
    state.scaleId = state.analysis.parentScale;
    renderLadder(tones);
    selectScale(state.scaleId);
    voicings.refresh();
    app.events.dispatchEvent(new CustomEvent('tonic', { detail: state.analysis.tonic }));
    const message = `${spokenChord(chord)}: Lydian tonic ${spokenName(state.analysis.tonic)}, parent scale ${$('parent-name').textContent}.`;
    // Only Practice's own sound restarts with the chord; while another view plays, announce now.
    if (!firstChord && ours()) { pendingChordMessage = message; restartIfPlaying(); }
    else if (!firstChord) announce(message);
    firstChord = false;
  }

  const gate = createFlashGate();
  const pending = new Set();
  app.transport.onStep(({ midis, at }) => {
    if (!ours()) return;
    const delay = Math.max(0, (at - app.engine.now()) * 1000);
    const id = setTimeout(() => {
      pending.delete(id);
      if (!midis.length) return;
      const now = app.transport.current();
      if (now?.kind === 'scale') scaleStaff.lightStep(midis[0], Math.min(...now.steps.flat()));
      else scaleStaff.lightNotes(midis);
      if (!gate()) return;
      midis.forEach((m) => keyboard.flash(m));
      const card = ladder.querySelector(`[data-scale="${state.scaleId}"]`);
      if (card && app.transport.current()?.kind === 'scale') {
        card.classList.remove('is-pulse');
        void card.offsetWidth;
        card.classList.add('is-pulse');
      }
    }, delay);
    pending.add(id);
  });
  app.transport.onPlay(showPlaying);
  app.transport.onStop((reason) => {
    pending.forEach(clearTimeout);
    pending.clear();
    keyboard.clearFlashes();
    scaleStaff.clear();
    showPlaying(null);
    if (reason === 'limit') $('now-playing').textContent = `Faded out after ${describeLimit(app.transport.limit())}. Press play to go again.`;
  });

  $('play-scale').addEventListener('click', playScale);
  $('drone').addEventListener('click', playDrone);
  $('chord-loop').addEventListener('click', playChordLoop);
  $('stop').addEventListener('click', () => app.transport.stop('user'));
  $('direction').addEventListener('change', () => { if (app.transport.current()?.kind === 'scale') playScale(); });
  $('hold-tonic').addEventListener('change', () => {
    const kind = ours() ? app.transport.current().kind : null;
    if (kind === 'scale') playScale();
    else if (kind === 'voicing' || kind === 'voicings' || kind === 'lead') voicings.chordChanged();
  });
  for (const r of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) $('drone-other').add(new Option(noteName(parseNote(r)), r));
  const savedDrone = dronePref();
  $('drone-on').value = savedDrone.mode;
  $('drone-other').value = savedDrone.note;
  $('drone-other-field').hidden = savedDrone.mode !== 'other';
  function droneChanged() {
    $('drone-other-field').hidden = $('drone-on').value !== 'other';
    writePref('lce.drone', droneChoice());
    // For a sus chord the drone picks the parent: analyse it again, which also
    // redraws the card and restarts whatever plays.
    if (state.analysis.noSingleParent) { onChord({ chord: state.chord }); return; }
    // The scale cards' notation counts ranks from the drone note too.
    if (notationOn()) renderLadder(chordNotes(state.chord));
    showScaleStaff();
    voicings.refresh();
    const kind = ours() ? app.transport.current().kind : null;
    if (kind === 'drone') playDrone();
    else if (kind === 'scale' && $('hold-tonic').checked) playScale();
    // A lead's next chord may be a sus chord whose parent the drone picks: it follows even without the held drone.
    else if (kind === 'lead' || ((kind === 'voicing' || kind === 'voicings') && $('hold-tonic').checked)) voicings.chordChanged();
  }
  $('drone-on').addEventListener('change', droneChanged);
  for (const id of DRONE_SOUNDS) $('drone-sound').add(new Option(INSTRUMENTS[id].name, id));
  $('drone-sound').value = app.droneSound;
  $('drone-sound').addEventListener('change', () => {
    if (!DRONE_SOUNDS.includes($('drone-sound').value)) return;
    app.droneSound = $('drone-sound').value;
    writePref('lce.droneSound', app.droneSound);
    const kind = ours() ? app.transport.current().kind : null;
    if (kind === 'drone') playDrone();
    else if (kind === 'scale' && $('hold-tonic').checked) playScale();
    else if ((kind === 'voicing' || kind === 'voicings' || kind === 'lead') && $('hold-tonic').checked) voicings.chordChanged();
  });
  $('drone-other').addEventListener('change', droneChanged);
  $('start-on').addEventListener('change', () => { showScaleStaff(); if (app.transport.current()?.kind === 'scale') playScale(); });

  // Tempo: slide it, or type it (David). Typing applies on Enter or leaving the
  // box, kept within 40–200; an empty or unreadable entry goes back to the tempo.
  function setTempo(bpm) {
    state.bpm = bpm;
    $('bpm').value = String(bpm);
    $('bpm-number').value = String(bpm);
    if (ours()) app.transport.setBpm(state.bpm);
    app.transport.poke();
    // Keep the "now playing" line true without re-announcing every slider step.
    const kind = app.transport.current()?.kind;
    if (kind === 'scale') $('now-playing').textContent = `Playing: ${scaleRunLabel(state.bpm)}`;
    if (kind === 'chordLoop') $('now-playing').textContent = `Playing: ${chordLoopLabel(state.bpm)}`;
  }
  $('bpm').addEventListener('input', () => setTempo(Number($('bpm').value)));
  $('bpm-number').addEventListener('change', () => {
    const typed = Number.parseFloat($('bpm-number').value);
    setTempo(Number.isFinite(typed) ? Math.min(200, Math.max(40, Math.round(typed))) : state.bpm);
  });
  $('bpm-number').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('bpm-number').dispatchEvent(new Event('change')); });
  $('volume').value = String(volumePref());
  $('volume-out').textContent = $('volume').value;
  $('volume').addEventListener('input', () => {
    const v = Number($('volume').value);
    $('volume-out').textContent = String(v);
    app.engine.setVolume(v / 100);
    writePref('lce.volume', v);
    app.transport.poke();
  });
  document.getElementById('view-practice').addEventListener('pointerdown', () => app.transport.poke());
  document.getElementById('view-practice').addEventListener('keydown', () => app.transport.poke());

  // The Voicings card: same chord, many voicings; the drone note is its centre.
  const voicings = mountVoicings({
    app,
    getChord: () => state.chord,
    getCentre: () => droneNote(),
    getBpm: () => state.bpm,
    start,
    droneFor: () => ($('hold-tonic').checked ? { drone: droneMidis(), droneSound: app.droneSound } : {}),
    // Each chord's own centre and drone notes, for leading into a next chord.
    getCentreFor: (chord) => resolveDrone(droneChoice(), chord, lydianAnalysis(chord).tonic),
    stepDroneFor: (chord) => ($('hold-tonic').checked
      ? droneMidisFor(app.droneSound, pc(resolveDrone(droneChoice(), chord, lydianAnalysis(chord).tonic)))
      : null),
  });

  // "What's this?": each button opens the glossary's plain meaning in place.
  // Static markup, so it stays open while the chord changes.
  for (const button of document.querySelectorAll('#view-practice button.whats-this')) {
    const entry = GLOSSARY.find((g) => g.id === button.dataset.term);
    const panel = $(button.getAttribute('aria-controls'));
    panel.append(document.createTextNode(`${entry.body} `), Object.assign(document.createElement('a'), { href: '#reference', textContent: 'More in Reference' }));
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    });
  }

  // "Show notation" (off until turned on, remembered): staves in Voicings,
  // Into a next chord and the scale cards. It redraws; sound carries on.
  const showNotation = () => {
    $('show-notation').setAttribute('aria-pressed', String(notationOn()));
    $('ladder-numbers').hidden = !notationOn();
  };
  showNotation();
  $('show-notation').addEventListener('click', () => setNotation(!notationOn()));
  onNotationChange(() => {
    showNotation();
    renderLadder(chordNotes(state.chord));
    voicings.refresh();
  });

  // "Hold the drone underneath" is off until the player ticks it; their choice is remembered.
  $('hold-tonic').checked = holdDronePref();
  $('hold-tonic').addEventListener('change', () => writePref('lce.holdDrone', $('hold-tonic').checked));
  for (const v of LOOP_VOICINGS) $('loop-voicing').add(new Option(v.name, v.id));
  $('loop-voicing').value = loopVoicingPref(LOOP_VOICINGS.map((v) => v.id));
  $('loop-voicing').addEventListener('change', () => {
    writePref('lce.loopVoicing', $('loop-voicing').value);
    if (ours() && app.transport.current().kind === 'chordLoop') playChordLoop();
  });

  const chordInput = mountChordInput({
    rootSelect: $('chord-root'),
    qualitySelect: $('chord-quality'),
    text: $('chord-text'),
    error: $('chord-error'),
    initial: initialText,
    onChord,
  });

  return {
    getTonic: () => state.analysis.tonic,
    getChord: () => state.chord,
    setChord: (chord, source) => chordInput.setChord(chord, source),
  };
}
