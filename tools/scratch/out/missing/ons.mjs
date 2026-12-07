// ons.mjs: onsets in decoded files: node ons.mjs name... -> time (s), peak dB, centroid-ish band split per event
import { readFileSync } from 'node:fs';
const R = 22050;
for (const name of process.argv.slice(2)) {
  const b = readFileSync('../dec/' + name + '.f32'); const s = new Float32Array(b.buffer, b.byteOffset, b.length >> 2);
  const win = Math.round(0.005 * R), env = [];
  for (let i = 0; i + win <= s.length; i += win) { let pk = 0; for (let k = 0; k < win; k++) pk = Math.max(pk, Math.abs(s[i + k])); env.push(pk); }
  const mx = Math.max(...env), thr = mx * 0.12, ev = []; let last = -1;
  for (let i = 2; i < env.length; i++) if (env[i] > thr && env[i] > env[i - 1] * 1.5 && (i - last) * 0.005 > 0.12) { ev.push((i * 0.005).toFixed(2) + ':' + (20 * Math.log10(env[i] / mx)).toFixed(0)); last = i; }
  console.log(name.padEnd(14), (s.length / R).toFixed(2) + 's', 'max', (20 * Math.log10(mx)).toFixed(0) + 'dB', ev.slice(0, 14).join(' '));
}
