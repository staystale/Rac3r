// n77-lines.mjs - every level's racing lines, hashed, to compare two trees:
// node tools/scratch/n77-lines.mjs <root of a tree> [every Nth level]
import { createHash } from 'node:crypto'; import { pathToFileURL } from 'node:url';
const root = process.argv[2]; const lab = await import(pathToFileURL(`${root}/src/lab.ts`).href);
const { racingLine } = await import(pathToFileURL(`${root}/src/ai/line.ts`).href);
const { FIX } = await import(pathToFileURL(`${root}/src/core/fixes.ts`).href);
const out = createHash('sha256'); let n = 0, k = 0; const t = performance.now();
for (const wide of [false, true]) { FIX.wideline = wide;
for (const { id, endless } of lab.LEVELS) { if (endless || (process.argv[3] && k++ % +process.argv[3])) continue; lab.setLevel(id); const now = lab.LEVEL;
  if (!now.subtrack || now.id !== id) continue; delete now._line; delete now._bandLines;
  for (const [band, share] of [[null, 0], [2.1, 0], [null, 0.4]]) { const line = racingLine(now, band, share);
    for (const p of line.pts) out.update(`${p.x},${p.y},${p.h},${p.R},${p.mu};`); n++; } } }
console.log(n, out.digest('hex').slice(0, 24), `${((performance.now() - t) / 1000).toFixed(1)} s`);
