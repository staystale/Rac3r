// railcut.mjs - cuts of the scrape recording at strong onsets, the way the rail impact layer was
// made (tools/railcuts.mjs): short sections with a hard start, a quick cosine fade-out, peak -3 dBFS.
import { SAMPLE_RATE } from './dsp.mjs';

const RAIL_LEN_S = 0.4, RAIL_FADE_S = 0.12, RAIL_APART_S = 1.5, RAIL_LEAD_S = 0.005;
const STEP_S = 0.005, BEFORE_S = 0.06;

/**
 * The strongest onsets of a recording, at least RAIL_APART_S apart.
 * @param {Float64Array} sig the recording
 * @returns {{at: number, score: number}[]} strongest first (at in s; score in dB over the 60 ms before)
 */
export function pickOnsets(sig) {
  const step = Math.round(STEP_S * SAMPLE_RATE), env = [];
  for (let i = 0; i + step <= sig.length; i += step) {
    let sq = 0;
    for (let k = 0; k < step; k++) sq += sig[i + k] ** 2;
    env.push(10 * Math.log10(sq / step + 1e-12));
  }
  const before = Math.round(BEFORE_S / STEP_S), ahead = Math.round(RAIL_LEN_S / STEP_S);
  const scored = [];
  for (let i = before; i + ahead < env.length; i++) {
    const pre = env.slice(i - before, i).reduce((a, v) => a + v, 0) / before;
    const post = env.slice(i, i + ahead).reduce((a, v) => a + v, 0) / ahead;
    scored.push({ at: i * STEP_S, score: post - pre });
  }
  scored.sort((one, two) => two.score - one.score);
  const picked = [];
  for (const cand of scored) if (picked.every((p) => Math.abs(p.at - cand.at) >= RAIL_APART_S)) picked.push(cand);
  return picked;
}

/**
 * One cut at an onset: RAIL_LEN_S long, a quick fade-out, peak -3 dBFS.
 * @param {Float64Array} sig the recording
 * @param {number} atS the onset, s
 * @returns {Float64Array} the cut
 */
export function cutAt(sig, atS) {
  const from = Math.max(0, Math.round((atS - RAIL_LEAD_S) * SAMPLE_RATE));
  const out = Float64Array.from(sig.subarray(from, from + Math.round(RAIL_LEN_S * SAMPLE_RATE)));
  const fade = Math.round(RAIL_FADE_S * SAMPLE_RATE);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / fade);
  let top = 1e-9;
  for (const v of out) top = Math.max(top, Math.abs(v));
  return out.map((v) => v * 10 ** (-3 / 20) / top);
}
