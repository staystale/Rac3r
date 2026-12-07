// cutimp.mjs: impact / foliage one-shots. spec: name: [src, start s, len s, hp Hz, fade-in s, fade-out s]. Rocks: peak -3 dBFS like the crash layers
// (heavy rocks keep their low end); leaves/bushes: RMS -24.4 dB over the file (the hay-bale poof-5), peak at most -6. 22050 Hz mono 16-bit.
import { writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, rms, peak, setPeak, R } from './util.mjs';
mkdirSync('../imp', { recursive: true });
const SPEC = {
  'rock-heavy-1': ['hr-513694', 0.08, 0.75, 40, 0.002, 0.2], 'rock-heavy-2': ['hr-666673', 0.5, 0.8, 40, 0.002, 0.25], 'rock-heavy-3': ['hr-319222', 0.2, 0.7, 40, 0.002, 0.2], 'rock-heavy-4': ['hr-232137', 0.0, 0.7, 40, 0.002, 0.2],
  'rock-light-1': ['lr-389618', 0.05, 1.0, 150, 0.002, 0.2], 'rock-light-2': ['lr-398698', 0.0, 1.0, 150, 0.002, 0.15], 'rock-light-3': ['lr-414853', 0.0, 0.59, 150, 0.002, 0.1], 'rock-light-4': ['lr-426318', 0.05, 1.5, 150, 0.002, 0.3],
  'bush-1': ['bu-764900', 1.7, 1.6, 250, 0.03, 0.4], 'bush-2': ['bu-59315', 0.8, 1.6, 250, 0.03, 0.4], 'bush-3': ['bu-635053', 2.5, 1.6, 250, 0.03, 0.4], 'bush-4': ['bu-637791', 3.2, 1.6, 250, 0.03, 0.4],
  'treeleaves-1': ['tl-464693', 0.3, 1.4, 250, 0.02, 0.4], 'treeleaves-2': ['tl-840568', 0.4, 1.5, 250, 0.02, 0.4], 'treeleaves-3': ['tl-85570', 0.3, 1.5, 250, 0.03, 0.4], 'treeleaves-4': ['tl-399246', 2.5, 1.5, 250, 0.03, 0.4],
};
const rep = [];
for (const [name, [src, st, len, hp, fi, fo]] of Object.entries(SPEC)) {
  let x = Float64Array.from(f32(src).subarray(Math.round(st * R), Math.round((st + len) * R))); x = hp2(x, hp);
  const a = Math.round(fi * R), b = Math.round(fo * R); for (let i = 0; i < a; i++) x[i] *= i / a; for (let i = 0; i < b && i < x.length; i++) x[x.length - 1 - i] *= i / b;
  let y;
  if (name.startsWith('rock')) y = setPeak(x, -3);
  else { const tg = 10 ** (-24.4 / 20), soft = (k) => x.map((v) => Math.tanh(v * k / 0.5) * 0.5); let lo = 0.01, hi = 500; for (let it = 0; it < 30; it++) { const m = Math.sqrt(lo * hi); if (rms(soft(m)) < tg) lo = m; else hi = m; } y = soft(hi); }
  writeFileSync(`../imp/impact-${name}.wav`, wav16(y));
  rep.push(`${name.padEnd(14)} ${src.padEnd(10)} ${(y.length / R).toFixed(2)}s rms ${(20 * Math.log10(rms(y))).toFixed(1)} pk ${(20 * Math.log10(peak(y))).toFixed(1)}`);
}
console.log(rep.join('\n'));
