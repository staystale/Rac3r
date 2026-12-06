// _g2rimbake.mjs: the CANDIDATE loops for the rim and axle sounds (investigation, not baked into the
// game): from the approved scrape (scrape-v8-loop) and three Mike Koenig recordings (SoundBible, CC BY
// 3.0): a Metal Grinder, Large Chains, a Sharpening Knife. Each is cut to a steady stretch, pitched by
// resampling, filtered, looped with a crossfade and set to one RMS.
//   a1-a3 RIM ROLLING (the game's voice adds a tremolo at the wheel's turning rate)
//   b1-b3 RIM DRAGGING / SLIDING (harsher)
//   c1-c3 STUB AXLE / FRAME (lower, heavier)
// node tools/scratch/_g2rimbake.mjs   -> tools/scratch/out/rimdrag/cand/<id>.wav
import { readFileSync, writeFileSync } from 'node:fs';
import { biquad, biquadCoefs, readWav, wavBytes, SAMPLE_RATE } from '../lib/dsp.mjs';

const REC = new URL('../sounds/rec/', import.meta.url), OUT = new URL('./out/rimdrag/cand/', import.meta.url);
const load = (name) => readWav(readFileSync(new URL(name, REC)));
// pitch by resampling (rate > 1: higher and shorter)
function resample(sig, rate) {
  const out = new Float64Array(Math.floor(sig.length / rate));
  for (let i = 0; i < out.length; i++) {
    const at = i * rate, lo = Math.floor(at), frac = at - lo;
    out[i] = sig[lo] * (1 - frac) + (sig[lo + 1] ?? sig[lo]) * frac;
  }
  return out;
}
const filter = (sig, kind, hz) => biquad(biquad(sig, biquadCoefs(kind, hz, 0.7)), biquadCoefs(kind, hz, 0.7));
// a steady stretch: from..to seconds
const cut = (sig, from, to) => sig.slice(Math.round(from * SAMPLE_RATE), Math.min(sig.length, Math.round(to * SAMPLE_RATE)));
// a loop of whole length with a crossfade of xf seconds at the join
function loopOf(sig, xf = 0.25) {
  const n = Math.round(xf * SAMPLE_RATE), out = new Float64Array(sig.length - n);
  for (let i = 0; i < out.length; i++) {
    out[i] = i < n ? sig[i] * Math.sin(i / n * Math.PI / 2) + sig[sig.length - n + i] * Math.cos(i / n * Math.PI / 2) : sig[i];
  }
  return out;
}
function setRms(sig, db) {
  let e = 0, pk = 0;
  for (const v of sig) { e += v * v; pk = Math.max(pk, Math.abs(v)); }
  const gain = 10 ** (db / 20) / Math.sqrt(e / sig.length);
  const out = sig.map((v) => v * gain);
  let top = 0;
  for (const v of out) top = Math.max(top, Math.abs(v));
  return top > 0.95 ? out.map((v) => v * 0.95 / top) : out;
}
const mix = (one, two, db) => one.map((v, i) => v + (two[i % two.length] || 0) * 10 ** (db / 20));
const scrape = load('scrape-v8-loop.wav');
const grinder = cut(load('rim-grinder-koenig.wav'), 1.5, 8.5);
const chains = cut(load('rim-chains-koenig.wav'), 0.5, 8.5);
const knife = cut(load('rim-knife-koenig.wav'), 1, 9);
const sets = {
  a1: filter(resample(cut(scrape, 0.5, 6), 1.5), 'hp', 300),
  a2: filter(filter(grinder, 'hp', 250), 'lp', 6000),
  a3: filter(resample(knife, 1.2), 'hp', 300),
  b1: filter(resample(cut(scrape, 6, 11.5), 1.15), 'hp', 200),
  b2: resample(grinder, 0.9),
  b3: mix(resample(cut(scrape, 0.5, 6), 0.85), knife, -6),
  c1: filter(resample(cut(scrape, 0.5, 6), 0.65), 'lp', 2500),
  c2: filter(chains, 'lp', 4000),
  c3: filter(resample(grinder, 0.6), 'lp', 3000),
};
for (const [id, sig] of Object.entries(sets)) {
  const loop = setRms(loopOf(sig), -18);
  writeFileSync(new URL(`${id}.wav`, OUT), wavBytes(loop));
  console.log(id, (loop.length / SAMPLE_RATE).toFixed(2) + ' s');
}
