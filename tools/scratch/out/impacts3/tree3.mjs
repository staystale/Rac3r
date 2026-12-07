// tree3.mjs: impact-treeleaves-4 at full length, 3 dB quieter, with a slow fade starting at 30 / 40 / 50 % and near silent by 88 % (owner 12-07)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { rms, peak } from './util.mjs';
mkdirSync('../imp3', { recursive: true });
const b = readFileSync('../imp/impact-treeleaves-4.wav'), n = (b.length - 44) >> 1, x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(44 + 2 * i) / 32768;
for (const start of [0.3, 0.4, 0.5]) {
  const y = x.map((v, i) => { const u = i / n; const f = u < start ? 1 : u >= 0.88 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * (u - start) / (0.88 - start)); return v * 0.708 * f * (u > 0.88 ? 0 : 1); });
  writeFileSync(`../imp3/impact-treeleaves-4-fade${Math.round(start * 100)}.wav`, wav16(y)); console.log(start, (n / 22050).toFixed(2) + 's', 'rms', (20 * Math.log10(rms(y))).toFixed(1), 'pk', (20 * Math.log10(peak(y))).toFixed(1));
}
