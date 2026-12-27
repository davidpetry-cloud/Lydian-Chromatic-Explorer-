// Draws sine waves as SVG path data. Pure maths, no DOM, so it can be tested
// in Node. A box is { w, mid, amp }: its width, the middle line and how far
// a wave reaches above and below it.

const PER_WAVE = 40; // points per wave of the fastest tone: smooth at any size shown
const at = (x, y) => `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`;

/** The average of the tones' waves over `seconds`, each starting at its peak. */
export function wavePath(freqs, seconds, { w, mid, amp }) {
  const steps = Math.ceil(Math.max(...freqs) * seconds * PER_WAVE);
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * seconds;
    const v = freqs.reduce((sum, f) => sum + Math.cos(2 * Math.PI * f * t), 0) / freqs.length;
    d += `${i ? 'L' : 'M'}${at((i / steps) * w, mid - amp * v)}`;
  }
  return d;
}

/** The loudness of two equal tones `diff` waves a second apart, as a closed shape about the middle line. */
export function swellPath(diff, seconds, { w, mid, amp }) {
  const steps = Math.max(100, Math.ceil(diff * seconds * PER_WAVE));
  const loud = Array.from({ length: steps + 1 }, (_, i) => Math.abs(Math.cos(Math.PI * diff * (i / steps) * seconds)));
  const top = loud.map((v, i) => at((i / steps) * w, mid - amp * v));
  const bottom = loud.map((v, i) => at((i / steps) * w, mid + amp * v)).reverse();
  return `M${top.concat(bottom).join('L')}Z`;
}

/**
 * One wave for labeling: two and a half cycles of a sine, starting on the
 * middle (still) line after a left margin of `gutter` kept for two labels.
 * `x(cycles)` says where a point in the wave falls, so labels can point at it;
 * `axis` is where the amplitude arrow stands, inside the margin. `mid` is the
 * still line's height, lower when larger letters need room above.
 */
export function oneWaveLayout(width, gutter, mid = 140) {
  const amp = 62;
  const cycles = 2.5;
  const period = (width - gutter) / cycles;
  const x = (c) => gutter + c * period;
  const steps = 300;
  let path = '';
  for (let i = 0; i <= steps; i++) {
    const c = (i / steps) * cycles;
    path += `${i ? 'L' : 'M'}${at(x(c), mid - amp * Math.sin(2 * Math.PI * c))}`;
  }
  return { mid, amp, x, axis: gutter - 14, path };
}
