// cutwood.mjs: wood-impact options (one-shots, peak -3 dBFS like the crash layers). spec: name: [src, start s, len s, fade-in, fade-out]
import { writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, rms, peak, setPeak, R } from './util.mjs';
mkdirSync('../imp2', { recursive: true });
const SPEC = { 1: ['wd-675847', 4.15, 1.4, 0.002, 0.3], 2: ['wd-675463', 23.2, 1.5, 0.002, 0.3], 3: ['wd-845997', 0, 0.8, 0.002, 0.15], 4: ['wd-550918', 0.4, 1.0, 0.002, 0.2], 5: ['wd-669457', 0.65, 1.0, 0.002, 0.2], 6: ['wd-610008', 0, 0.77, 0.002, 0.1], 7: ['wd-506665', 0, 1.0, 0.002, 0.2] };
const rep = [];
for (const [n, [src, st, len, fi, fo]] of Object.entries(SPEC)) {
  let x = hp2(Float64Array.from(f32(src).subarray(Math.round(st * R), Math.round((st + len) * R))), 60);
  const a = Math.round(fi * R), b = Math.round(fo * R); for (let i = 0; i < a; i++) x[i] *= i / a; for (let i = 0; i < b && i < x.length; i++) x[x.length - 1 - i] *= i / b;
  const y = setPeak(x, -3); writeFileSync(`../imp2/impact-wood-${n}.wav`, wav16(y)); rep.push(`wood-${n} ${src} ${(y.length / R).toFixed(2)}s rms ${(20 * Math.log10(rms(y))).toFixed(1)}`);
}
console.log(rep.join('\n'));
