// n77-lines.mjs - every level's racing lines hashed, the dice fixed, to compare two trees:
// node tools/scratch/n77-lines.mjs <root of a tree> [every Nth level, 1]
import { createHash } from 'node:crypto'; import { pathToFileURL } from 'node:url';
let r = 1; Math.random = () => (r = r * 16807 % 2147483647) / 2147483647;
const root = process.argv[2]; const lab = await import(pathToFileURL(`${root}/src/lab.ts`).href);
const { racingLine } = await import(pathToFileURL(`${root}/src/ai/line.ts`).href);
const { FIX } = await import(pathToFileURL(`${root}/src/core/fixes.ts`).href);
let k = 0;
for (const { id, endless } of lab.LEVELS) { if (endless || k++ % Number(process.argv[3] ?? 1)) continue; lab.setLevel(id); const now = lab.LEVEL;
  if (!now.subtrack || now.id !== id) continue;
  for (const wide of [false, true]) { FIX.wideline = wide; delete now._line; delete now._bandLines;
  for (const [band, share] of [[null, 0], [2.1, 0], [null, 0.4]]) { const out = createHash('sha256');
    for (const p of racingLine(now, band, share).pts) out.update(`${p.x},${p.y},${p.h},${p.R},${p.mu};`);
    console.log(id, wide, band, share, out.digest('hex').slice(0, 12)); } } }
