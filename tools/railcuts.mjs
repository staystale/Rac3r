// railcuts.mjs - THE RAIL IMPACT LAYER'S CUTS (?crashlayers; owner 12-06: "maybe we should use our scrape sound, but just a
// section of it"): short sections of the scrape recording the crash scrape loops (tools/sounds/rec/scrape-v8-loop.wav,
// crashtable.ts CRASH_SCRAPE), each at a strong onset: a hard start (no fade in), RAIL_LEN_S long, a quick cosine fade-out,
// peak -3 dBFS. The three strongest onsets, at least RAIL_APART_S apart, become layer-rail-a / -b / -c in tools/sounds/rec/
// (the owner picks one; soundbake.mjs bakes them).   node tools/railcuts.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readWav, wavBytes, SAMPLE_RATE } from './lib/dsp.mjs';

const RAIL_LEN_S = 0.4, RAIL_FADE_S = 0.12, RAIL_APART_S = 1.5, RAIL_LEAD_S = 0.005, STEP_S = 0.005, BEFORE_S = 0.06;
const dir = fileURLToPath(new URL('../tools/sounds/rec/', import.meta.url));
const sig = readWav(readFileSync(dir + 'scrape-v8-loop.wav'));
const step = Math.round(STEP_S * SAMPLE_RATE), env = [];
for (let i = 0; i + step <= sig.length; i += step) {
  let sq = 0;
  for (let k = 0; k < step; k++) sq += sig[i + k] ** 2;
  env.push(10 * Math.log10(sq / step + 1e-12));
}
const before = Math.round(BEFORE_S / STEP_S), ahead = Math.round(RAIL_LEN_S / STEP_S);
// an onset's strength: the next RAIL_LEN_S's mean level over the BEFORE_S before it (dB)
const scored = [];
for (let i = before; i + ahead < env.length; i++) {
  const pre = env.slice(i - before, i).reduce((a, v) => a + v, 0) / before;
  const post = env.slice(i, i + ahead).reduce((a, v) => a + v, 0) / ahead;
  scored.push({ at: i * STEP_S, score: post - pre });
}
scored.sort((one, two) => two.score - one.score);
const picked = [];
for (const cand of scored) if (picked.every((p) => Math.abs(p.at - cand.at) >= RAIL_APART_S)) picked.push(cand);
for (const [index, cand] of picked.slice(0, 3).entries()) {
  const from = Math.max(0, Math.round((cand.at - RAIL_LEAD_S) * SAMPLE_RATE));
  const out = Float64Array.from(sig.subarray(from, from + Math.round(RAIL_LEN_S * SAMPLE_RATE)));
  const fade = Math.round(RAIL_FADE_S * SAMPLE_RATE);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / fade);
  let top = 1e-9;
  for (const v of out) top = Math.max(top, Math.abs(v));
  const gain = 10 ** (-3 / 20) / top;
  const name = 'layer-rail-' + 'abc'[index] + '.wav';
  writeFileSync(dir + name, wavBytes(out.map((v) => v * gain)));
  console.log(name, 'onset at', cand.at.toFixed(2), 's, +', cand.score.toFixed(1), 'dB over the 60 ms before');
}
