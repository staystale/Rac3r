// _hissmeasure.mjs - the four hisses as the game plays them, OFFLINE (scratch): each file read at the context's rate
// (linear interpolation, as the browser plays a 22050 Hz buffer on a 48000 Hz context), times its LIQUID gain, times the
// trim envelope (the blast at full gain, then setTargetAtTime to the trim with HISS_SETTLE_S from HISS_FROM_S), then the
// rms of the hiss window. Reads the constants out of src/audioliquid.ts.
//   node tools/scratch/_hissmeasure.mjs          the table now (trim -10) and with ?hissmatch on; SOLVE=1 prints the offsets
import { readFileSync } from 'node:fs';
import { readWav, rms } from '../lib/dsp.mjs';
export const OUT_RATE = 48000, FILE_RATE = 22050;
const db = (x) => 20 * Math.log10(x);
// name, file, gain, hiss starts s, window start s, length s (loop: whole body)
export const ROWS = [
  { name: 'puncture', file: 'puncture', gain: 1.0, from: 0.3, win: 0.5 },
  { name: 'slowpunct', file: 'slowstart', gain: 0.5, from: 0.28, win: 0.38 },
  { name: 'blowout', file: 'blowout', gain: 0.56, from: 0.38, win: 0.48 },
  { name: 'loop', file: 'slowleak', gain: 0.6, from: 0, win: 0 }];
/**
 * One hiss as played: the file at the output rate, its gain, the blast's level until `from`, then the trim.
 * @param row a ROWS entry
 * @param trimDb the hiss trim, dB
 * @returns {Float64Array} the signal
 */
export function play(row, trimDb) {
  const sig = readWav(readFileSync(`assets/sound/tyreliquid/${row.file}.wav`));
  const n = Math.floor(sig.length * OUT_RATE / FILE_RATE), out = new Float64Array(n), trim = 10 ** (trimDb / 20);
  for (let i = 0; i < n; i++) {
    const p = i * FILE_RATE / OUT_RATE, a = Math.floor(p), v = sig[a] + ((sig[a + 1] ?? 0) - sig[a]) * (p - a), t = i / OUT_RATE;
    const env = row.name === 'loop' ? trim : t < row.from ? 1 : trim + (1 - trim) * Math.exp(-(t - row.from) / 0.05);
    out[i] = v * row.gain * env;
  }
  return out;
}
/**
 * The hiss window's rms of one hiss as played.
 * @param row a ROWS entry
 * @param trimDb the trim, dB
 * @returns {number} dBFS
 */
export const level = (row, trimDb) => db(rms(play(row, trimDb).subarray(Math.round(row.win * OUT_RATE))));
if ((process.argv[1] ?? '').endsWith('_hissmeasure.mjs')) {
  const src = readFileSync('src/audioliquid.ts', 'utf8'), num = (re) => Number(src.match(re)[1]);
  const now = num(/HISS_TRIM_DB = (-?[\d.]+)/), want = Number(process.env.LEVEL ?? num(/HISS_LEVEL_DB = (-?[\d.]+)/));
  const target = level(ROWS[0], want);
  console.log('name       file       window     gain dB   now (trim %d)', now);
  for (const r of ROWS) console.log(r.name.padEnd(10), r.file.padEnd(10), (r.name === 'loop' ? 'whole' : `${r.win}s-end`).padEnd(10), db(r.gain).toFixed(2).padStart(7), level(r, now).toFixed(2).padStart(10));
  console.log('target (puncture at trim %d):', want, target.toFixed(2));
  const m = src.match(/HISS_MATCH_DB[^=]*= \{([^}]*)\}/s)[1];
  const off = Object.fromEntries([...m.matchAll(/(\w+):\s*(-?[\d.]+)/g)].map((x) => [x[1], Number(x[2])]));
  for (const r of ROWS) {
    // solve (bisection) the trim that lands on the target
    let lo = -60, hi = 20;
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (level(r, mid) < target) lo = mid; else hi = mid; }
    const solved = (lo + hi) / 2, trim = want + off[r.name];
    console.log(r.name.padEnd(10), 'solved trim', solved.toFixed(2).padStart(7), 'offset', (solved - want).toFixed(2).padStart(6), '| in source: offset', String(off[r.name]).padStart(6), 'trim', trim.toFixed(2).padStart(7), 'eff', level(r, trim).toFixed(2), 'diff', (level(r, trim) - target).toFixed(2));
  }
}
