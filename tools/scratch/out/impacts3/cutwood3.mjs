// cutwood.mjs: wood-impact options (one-shots, peak -3 dBFS like the crash layers). spec: name: [src, start s, len s, fade-in, fade-out]
import { writeFileSync, mkdirSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, hp2, rms, peak, setPeak, R } from './util.mjs';
mkdirSync('../imp3', { recursive: true });
const SPEC = { 1: ['wb-624150', 0.25, 1.05, 0.002, 0.2], 2: ['wb-569694', 0.3, 1.4, 0.002, 0.25], 3: ['wb-873248', 0.3, 1.5, 0.002, 0.25], 4: ['wb-452109', 0.35, 1.25, 0.002, 0.2], 5: ['wb-723974', 0.1, 1.1, 0.002, 0.2], 6: ['wb-109359', 0.2, 1.3, 0.002, 0.25] };
const rep = [];
for (const [n, [src, st, len, fi, fo]] of Object.entries(SPEC)) {
  let x = hp2(Float64Array.from(f32(src).subarray(Math.round(st * R), Math.round((st + len) * R))), 60);
  const a = Math.round(fi * R), b = Math.round(fo * R); for (let i = 0; i < a; i++) x[i] *= i / a; for (let i = 0; i < b && i < x.length; i++) x[x.length - 1 - i] *= i / b;
  const y = setPeak(x, -3); writeFileSync(`../imp3/impact-wood-new-${n}.wav`, wav16(y)); rep.push(`wood-${n} ${src} ${(y.length / R).toFixed(2)}s rms ${(20 * Math.log10(rms(y))).toFixed(1)}`);
}
console.log(rep.join('\n'));
