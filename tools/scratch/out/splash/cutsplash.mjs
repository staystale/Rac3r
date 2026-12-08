// cutsplash.mjs: water splash sounds for ?watersplash. (a) short one-shots, peak -3 dBFS; (b) ford wash and (c) slow-wade sloshing: steady 4-5.5 s loops, 0.5 s crossfaded
// seam (make.mjs loopOf), RMS -22 dB (the crawl loops -28), soft-limited, peak under -3 dBFS. spec: id: [src, startS, lenS, hpHz, kind]
import { writeFileSync, mkdirSync } from 'node:fs';
import { wav16, loopOf } from './make.mjs';
import { f32, hp2, rms, peak, setPeak, R } from './util.mjs';
mkdirSync('../splash', { recursive: true });
const SPEC = {
  'splash-puddle-1': ['sa-563021', 0.7, 1.2, 100, 'shot'], 'splash-puddle-2': ['sa-398032', 0, 0.9, 100, 'shot'], 'splash-puddle-3': ['sa-487826', 1.9, 1.1, 100, 'shot'],
  'splash-puddle-4': ['sa-381698', 0.72, 1.0, 100, 'shot'], 'splash-puddle-5': ['sa-487825', 2.55, 1.1, 100, 'shot'],
  'splash-ford-1': ['sb-335622', 3.0, 4.6, 100, 'loop'], 'splash-ford-2': ['sb-194969', 5.0, 5.0, 100, 'loop'], 'splash-ford-3': ['sb-381699', 11.5, 5.0, 100, 'loop'],
  'splash-ford-4': ['sb-424930', 70, 5.0, 100, 'loop'], 'splash-ford-5': ['sb-572425', 22.5, 5.0, 100, 'loop'],
  'splash-crawl-1': ['sc-235625', 0, 5.5, 100, 'loop'], 'splash-crawl-2': ['sc-154879', 14.5, 5.5, 100, 'loop'], 'splash-crawl-3': ['sc-342932', 2, 5.5, 100, 'loop'],
  'splash-crawl-4': ['sc-627004', 2, 5.5, 100, 'loop'], 'splash-crawl-5': ['sc-803665', 16, 5.5, 200, 'loop'],
};
const rep = [];
for (const [name, [src, st, len, hp, kind]] of Object.entries(SPEC)) {
  let x = hp2(Float64Array.from(f32(src).subarray(Math.round(st * R), Math.round((st + len) * R))), hp), y;
  if (kind === 'shot') { const fi = Math.round(0.004 * R), fo = Math.round(0.25 * R); for (let i = 0; i < fi; i++) x[i] *= i / fi; for (let i = 0; i < fo; i++) x[x.length - 1 - i] *= i / fo; y = setPeak(x, -3); }
  else { const lo = loopOf(x, 0.5) || x, tg = 10 ** ((name.includes('crawl') ? -28 : -22) / 20), soft = (k) => lo.map((v) => Math.tanh(v * k / 0.7) * 0.7); let a = 0.01, b = 400;
    for (let it = 0; it < 30; it++) { const m = Math.sqrt(a * b); if (rms(soft(m)) < tg) a = m; else b = m; } y = soft(b); }
  writeFileSync(`../splash/${name}.wav`, wav16(y)); rep.push(`${name.padEnd(17)} ${src.padEnd(10)} ${(y.length / R).toFixed(2)}s rms ${(20 * Math.log10(rms(y))).toFixed(1)} pk ${(20 * Math.log10(peak(y))).toFixed(1)}`);
}
console.log(rep.join('\n'));
