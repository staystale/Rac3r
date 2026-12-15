// check.mjs - sanity numbers for a rotary clip: per 0.5 s window the RMS (dB), the strongest 60-1500 Hz line (should sit
// on the firing rate = rotors x rpm / 60, or a low multiple of it) and the share of energy above 1.5 kHz.
//   node tools/scratch/rotary/check.mjs file.wav
import { readFileSync } from 'node:fs';
import { readWav, fft, rms, SAMPLE_RATE as RATE } from '../../lib/dsp.mjs';
const sig = readWav(readFileSync(process.argv[2])), N = 8192, rows = [];
for (let s = 0; s + N <= sig.length; s += Math.round(0.5 * RATE)) {
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = sig[s + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
  fft(re, im);
  let best = 0, bestK = 0, hi = 0, all = 0;
  for (let k = 1; k < N / 2; k++) { const p = re[k] ** 2 + im[k] ** 2, f = k * RATE / N; all += p; if (f > 1500) hi += p; if (f > 60 && f < 1500 && p > best) { best = p; bestK = k; } }
  rows.push(`${(s / RATE).toFixed(1)}s ${(20 * Math.log10(rms(sig.slice(s, s + N)))).toFixed(0)}dB ${(bestK * RATE / N).toFixed(0)}Hz hi${(100 * hi / all).toFixed(0)}%`);
}
console.log(process.argv[2].split('/').pop() + '\n  ' + rows.join('\n  '));
