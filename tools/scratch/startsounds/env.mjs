// env.mjs - prints the loudness envelope (dB RMS per step) of a WAV from a start time, to find where a start begins.
//   node tools/scratch/startsounds/env.mjs file.wav [stepS] [fromS] [toS]
import { readFileSync } from 'node:fs';
import { readWav } from '../../lib/dsp.mjs';

const [file, step = 0.5, from = 0, to = 20] = process.argv.slice(2), rate = 22050;
const sig = readWav(readFileSync(file)), size = Math.round(step * rate), out = [];
for (let i = Math.round(from * rate); i < Math.min(sig.length, to * rate); i += size) {
  let sum = 0, count = 0;
  for (let j = i; j < Math.min(i + size, sig.length); j++) { sum += sig[j] ** 2; count++; }
  out.push((20 * Math.log10(Math.sqrt(sum / count) + 1e-9)).toFixed(0));
}
console.log(file.split('/').pop(), `from ${from}s step ${step}s:`, out.join(' '));
