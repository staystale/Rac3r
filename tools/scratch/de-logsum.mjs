// de-logsum.mjs - posts by kind and the frame means of a scratch report log. node tools/scratch/de-logsum.mjs FILE
import { readFileSync } from 'node:fs';
const lines = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const kinds = {}; let n = 0; const sum = [0, 0, 0]; const dts = [];
for (const post of lines) {
  const kind = post.kind || 'frames'; kinds[kind] = (kinds[kind] || 0) + 1;
  for (const f of post.frames || []) { n++; sum[0] += f[0]; sum[1] += f[1]; sum[2] += f[2]; }
}
console.log('posts', JSON.stringify(kinds), 'frames', n, 'mean dt/sim/draw ms', sum.map((s) => (s / Math.max(1, n)).toFixed(2)).join(' / '));
console.log('post sizes KB', lines.map((p) => (JSON.stringify(p).length / 1024).toFixed(1)).join(' '));
