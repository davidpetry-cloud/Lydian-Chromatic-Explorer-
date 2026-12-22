// The Gravity view's Sine waves card: the picked tone against the Lydian
// tonic as two plain waves, their sum, and four pictures from slow beats to
// two separate tones. Every drawing is hidden from screen readers because
// the caption beside it says the same thing in words.
import { noteName } from '../theory/notes.js';
import { wavePair, freqToMidi } from '../theory/waves.js';
import { wavePath, swellPath } from './wave-geometry.js';
import { describeLimit } from '../prefs.js';

const SVG = 'http://www.w3.org/2000/svg';
const PAIR_SECONDS = 0.02;
const SUM_SECONDS = 0.1;
const EXAMPLE_RANK = 2; // the fifth, until a tone is picked
// These match the viewBoxes in index.html.
const TONIC_LANE = { w: 1000, mid: 50, amp: 40 };
const TONE_LANE = { w: 1000, mid: 150, amp: 40 };
const SUM_LANE = { w: 1000, mid: 50, amp: 44 };
const SWELL_BOX = { w: 200, mid: 30, amp: 26 };

const one = (x) => x.toFixed(1);
const ms = (s) => one(s * 1000);
const whole = (n) => n.toLocaleString('en-US');

export function mountWaves({ app, announce }) {
  const $ = (id) => document.getElementById(`waves-${id}`);
  const pairSvg = $('pair');
  const tuningButtons = { piano: $('piano'), pure: $('pure') };
  let tuning = 'piano';
  let tonic = null;
  let rank = EXAMPLE_RANK;
  let pair = null;

  function pairCaption() {
    if (pair.rank === 1) return 'You picked the tonic itself, so both waves are the same.';
    const a = noteName(pair.tonic);
    const b = noteName(pair.note);
    if (!pair.ratio) return `In piano tuning the peaks of ${a} and ${b} never line up exactly again. In pure tuning they do.`;
    const [n, d] = pair.ratio;
    const start = `${b} waves ${whole(n)} times for every ${whole(d)} of ${a}, so their peaks`;
    return pair.meets < PAIR_SECONDS
      ? `${start} meet every ${ms(pair.meets)} thousandths of a second, at the dotted lines.`
      : `${start} next meet after ${ms(pair.meets)} thousandths of a second, past the end of this drawing.`;
  }

  function render() {
    pair = wavePair(tonic, rank, tuning);
    const a = noteName(pair.tonic);
    const b = noteName(pair.note);
    $('tonic-label').textContent = `${a}, the tonic: ${one(pair.f0)} waves a second`;
    $('tone-label').textContent = `${b}, rank ${rank} of 12: ${one(pair.f1)} waves a second`;
    pairSvg.querySelector('.wave-tonic').setAttribute('d', wavePath([pair.f0], PAIR_SECONDS, TONIC_LANE));
    pairSvg.querySelector('.wave-tone').setAttribute('d', wavePath([pair.f1], PAIR_SECONDS, TONE_LANE));
    pairSvg.querySelectorAll('.wave-meet').forEach((m) => m.remove());
    // Dotted lines only where the drawing really shows peaks meeting again.
    if (pair.ratio && rank !== 1 && pair.meets < PAIR_SECONDS) {
      for (let t = 0; t <= PAIR_SECONDS; t += pair.meets) {
        const line = document.createElementNS(SVG, 'line');
        const x = String((t / PAIR_SECONDS) * TONIC_LANE.w);
        for (const [k, v] of Object.entries({ class: 'wave-meet', x1: x, x2: x, y1: '0', y2: '200' })) line.setAttribute(k, v);
        pairSvg.append(line);
      }
    }
    $('pair-caption').textContent = pairCaption();
    $('sum').querySelector('.wave-sum').setAttribute('d', wavePath([pair.f0, pair.f1], SUM_SECONDS, SUM_LANE));
    $('sum-caption').textContent = rank === 1
      ? 'The same wave twice: the sum keeps its shape and never swells.'
      : `They are ${one(pair.diff)} waves a second apart, so their sum swells ${one(pair.diff)} times a second.`;
  }

  // Steps are counted in seconds: 60 beats a minute.
  async function play(steps, durations, label) {
    const ok = await app.transport.whenReady(app.engine.resume());
    if (!ok) return;
    app.transport.play({ kind: 'example', owner: 'waves', steps, durations, bpm: 60, loop: false, sound: 'sine', label });
    announce(`Playing: ${label}`);
  }

  $('together').addEventListener('click', () => {
    const { midi0, midi1 } = pair;
    play([[midi0, midi1]], [3], `${noteName(pair.tonic)} and ${noteName(pair.note)} as sine waves, ${tuning} tuning`);
  });
  $('one').addEventListener('click', () => {
    const { midi0, midi1 } = pair;
    play([[midi0], [midi1], [midi0, midi1]], [1, 1, 2], `${noteName(pair.tonic)}, then ${noteName(pair.note)}, then both, as sine waves, ${tuning} tuning`);
  });
  $('stop').addEventListener('click', () => app.transport.stop('user'));

  for (const button of document.querySelectorAll('.waves-swell')) {
    const apart = Number(button.dataset.apart);
    button.querySelector('.wave-swell').setAttribute('d', swellPath(apart, 1, SWELL_BOX));
    button.addEventListener('click', () => {
      play([[pair.midi0, freqToMidi(pair.f0 + apart)]], [3], `${noteName(pair.tonic)} and a tone ${apart} waves a second higher, as sine waves`);
    });
  }

  for (const [id, button] of Object.entries(tuningButtons)) {
    button.addEventListener('click', () => {
      tuning = id;
      for (const [other, b] of Object.entries(tuningButtons)) b.setAttribute('aria-pressed', String(other === tuning));
      render();
    });
  }

  const status = $('status');
  app.transport.onPlay((p) => { status.textContent = `Playing: ${p.label}`; });
  app.transport.onStop((reason) => {
    status.textContent = reason === 'limit' ? `Faded out after ${describeLimit(app.transport.limit())}.` : 'Silent.';
  });

  return {
    /** Draws this tonic, and this rank when a tone has been picked (null keeps the last one). */
    show(nextTonic, nextRank = null) {
      tonic = nextTonic;
      rank = nextRank ?? rank;
      render();
    },
  };
}
