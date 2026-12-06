// clean.mjs: AE2 soft thud recut with no tonal ring: td-653910 low-passed (about 220 Hz), 0.2 s, quick fade
import { writeFileSync } from 'node:fs';
import { wav16 } from './make.mjs';
import { f32, setPeak, R } from './util.mjs';
let x = Float64Array.from(f32('td-653910').subarray(0, Math.round(0.22 * R)));
for (let pass = 0; pass < 2; pass++) { let y = 0; for (let i = 0; i < x.length; i++) { y += 0.06 * (x[i] - y); x[i] = y; } }
const f = Math.round(0.08 * R); for (let i = 0; i < f; i++) x[x.length - 1 - i] *= i / f;
writeFileSync('../cand/d20c-hit-thud-2-clean.wav', wav16(setPeak(x, -6)));
