// spillmix.mjs - THE TANKER SPILL, AS THE GAME WILL PLAY IT (owner picks 12-08: A glug-4, B gush-5):
// one "in game" file of 8 s built with the game's own laws (src/audioliquid.ts LIQUID.glug /
// tankGush, game/liquidsounds.ts): the tank splits and the GUSH (-10 dB under the glug at full
// flow, fading out linearly over its 4 s) comes in with the GLUG loop (level and playback rate
// follow the flow and the litres: 1.2 x flow share x (0.35 + 0.65 x filled), rate 0.8 .. 1, the
// gain following in 0.1 s), the tank emptying at a constant rate over 5.5 s, then the glug fading
// out in 0.17 s time constant. Both at the trailer's distance (x 0.75 at 10 m). One WAV, peak -3 dBFS
// (the whole scaled together, the balance kept); the page (index.html) is the standard template.
//   node tools/spillmix.mjs [outdir]   (default C:/Users/Admin/Desktop/G/rac3r/_listen/spill-b/)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { readWav, rms, wavBytes } from './lib/dsp.mjs';

const RATE = 22050, SECONDS = 8, EMPTY_AT_S = 5.5, PEAK_DB = -3;
const OUT = process.argv[2] || 'C:/Users/Admin/Desktop/G/rac3r/_listen/spill-b/';
mkdirSync(OUT, { recursive: true });
const SRC = 'C:/Users/Admin/Desktop/G/rac3r/_listen/spill-sfx/';
// the game's numbers (src/audioliquid.ts, game/liquidsounds.ts)
const GLUG = 1.2, GUSH = 0.09, NEAR = 0.75, EMPTY_LEVEL = 0.35, EMPTY_RATE = 0.8;
const IN_TC = 0.3 / 3, OUT_TC = 0.5 / 3;
const db = (gain) => 10 ** (gain / 20);

// the glug as baked: the last 0.4 s crossfaded into the first (tools/lib/tyreliquidfx.mjs)
const raw = readWav(readFileSync(SRC + 'spill-glug-4.wav'));
const seam = Math.round(0.4 * RATE), len = raw.length - seam;
const glug = new Float64Array(len);
for (let i = 0; i < len; i++) glug[i] = raw[i];
for (let i = 0; i < seam; i++) {
  const unit = i / seam;
  glug[i] = raw[i] * Math.sin(unit * Math.PI / 2) + raw[len + i] * Math.cos(unit * Math.PI / 2);
}
const gush = readWav(readFileSync(SRC + 'spill-gush-5.wav'));

const out = new Float64Array(SECONDS * RATE), glugOut = new Float64Array(out.length);
let phase = 0, level = 0, rate = 1;
for (let i = 0; i < out.length; i++) {
  const t = i / RATE;
  const filled = Math.max(0, 1 - t / EMPTY_AT_S);
  const on = filled > 0;
  const targetLevel = on ? GLUG * (EMPTY_LEVEL + (1 - EMPTY_LEVEL) * filled) * NEAR : 0;
  const targetRate = EMPTY_RATE + (1 - EMPTY_RATE) * filled;
  level += (targetLevel - level) * (1 - Math.exp(-1 / RATE / (on ? IN_TC : OUT_TC)));
  rate += (targetRate - rate) * (1 - Math.exp(-1 / RATE / IN_TC));
  const base = Math.floor(phase), frac = phase - base;
  const sample = glug[base % len] * (1 - frac) + glug[(base + 1) % len] * frac;
  glugOut[i] = sample * level;
  phase = (phase + rate) % len;
  const gushGain = i < gush.length ? GUSH * NEAR * Math.max(0, 1 - t / (gush.length / RATE)) : 0;
  out[i] = glugOut[i] + (i < gush.length ? gush[i] * gushGain : 0);
}
let top = 0;
for (const v of out) top = Math.max(top, Math.abs(v));
const scale = db(PEAK_DB) / top;
const done = out.map((v) => v * scale);
const fade = Math.round(0.03 * RATE);
for (let i = 0; i < fade; i++) { done[i] *= i / fade; done[done.length - 1 - i] *= i / fade; }
writeFileSync(OUT + 'ingame.wav', wavBytes(done));
const at = (from, to) => {
  let sum = 0;
  for (let i = Math.round(from * RATE); i < Math.round(to * RATE); i++) sum += done[i] * done[i];
  return (10 * Math.log10(sum / ((to - from) * RATE) + 1e-12)).toFixed(1);
};
console.log('ingame', (done.length / RATE).toFixed(1), 's, peak -3 dBFS; RMS dBFS by second:',
  Array.from({ length: SECONDS }, (_, s) => at(s, s + 1)).join(' '), 'scale', (20 * Math.log10(scale)).toFixed(1), 'dB');

const CARDS = [{ code: 'G', title: 'IN GAME: a tanker spill as it will sound wired',
  what: 'About 8 s: the tank splits (the gush, quiet and fading out over 4 s), the glug loop runs as '
    + 'the litres go (quieter and slower as the tank empties), then silence. Heard from the trailer '
    + '10 m behind you; the milk tanker uses the same sound.',
  ask: 'Is the balance right? (gush level, glug thinning, the end)',
  options: [['split, gush, glug, empty', [['ingame.wav', 'Play']]]] }];
let html = readFileSync(SRC + 'index.html', 'utf8');
const from = html.indexOf('const CARDS = ['), to = html.indexOf('];\n', from) + 2;
html = html.slice(0, from) + 'const CARDS = ' + JSON.stringify(CARDS, null, 1) + ';\n' + html.slice(to);
html = html.replace('<title>RAC3R sounds to test</title>', '<title>RAC3R tanker spill sound to test</title>')
  .replace('<h1>Sounds to test</h1>', '<h1>Tanker spill: the picks wired</h1>');
writeFileSync(OUT + 'index.html', html);
writeFileSync(OUT + 'LIST.txt', `TANKER SPILL, AS IN GAME (worker/g2-spillsfx, tools/spillmix.mjs), 22050 Hz mono, CC0 1.0 sources:
glug (A, the loop) <- Gallon Bottle Pouring into Sink 170504_1506.wav by megashroom, https://freesound.org/people/megashroom/sounds/391489/
gush (B) <- WATRFlow_ Fire Hydrant Flushing to street MS RAW by jdr3productions, https://freesound.org/people/jdr3productions/sounds/637125/
Milk: no milk-specific recording; fuel and milk use the same two sounds, no pitch or filter change.
ingame.wav = the game's own gains and curves (see the header of tools/spillmix.mjs).
`);
console.log('page written to', OUT + 'index.html');
