import { readFileSync } from 'node:fs';
import { readWav } from '../../lib/dsp.mjs';
const db = (x) => (20 * Math.log10(x + 1e-9)).toFixed(1);
for (const f of process.argv.slice(2)) {
  const b = readFileSync(f), s = readWav(b);
  let p = 0, q = 0; for (const v of s) { p = Math.max(p, Math.abs(v)); q += v * v; }
  console.log(f.split('/').pop(), 'rate', b.readUInt32LE(24), 'ch', b.readUInt16LE(22), 'len', (s.length / b.readUInt32LE(24)).toFixed(2), 'peak', db(p), 'rms', db(Math.sqrt(q / s.length)));
}
