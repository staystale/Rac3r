// seqlib.mjs: sequence files (tap, tap, back, toggle, confirm, reset) for the library families
import { writeFileSync, readFileSync } from 'node:fs';
import { wav16 } from './make.mjs';
const R = 22050, rd = (f) => { const b = readFileSync(`../cand/${f}.wav`), n = (b.length - 44) >> 1, s = new Float64Array(n); for (let i = 0; i < n; i++) s[i] = b.readInt16LE(44 + 2 * i) / 32768; return s; };
for (const fam of ['jblips', 'jbuttons', 'jmoves']) {
  const at = [['tap', 0.2], ['tap', 1.0], ['back', 1.8], ['toggle', 2.6], ['confirm', 4.0], ['reset', 5.0]], out = new Float64Array(Math.round(6 * R));
  for (const [k, t] of at) { const s = rd(`d36-menu-${k}-${fam}`), o = Math.round(t * R); for (let i = 0; i < s.length; i++) out[o + i] += s[i]; }
  writeFileSync(`../cand/d36-menu-seq-${fam}.wav`, wav16(out));
}
