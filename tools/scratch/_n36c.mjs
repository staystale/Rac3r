import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
for (const kv of fs.readFileSync('tools/scratch/_n36q10c.txt', 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const C = await im('src/story/streetclimb.ts'), F = await im('src/story/fieldblend.ts');
for (const rep of [0, 100, 400, 700, 750, 800, 850, 900, 1000, 1100, 1250, 1350, 1500]) { const s = F.fieldStepAt(rep), r = C.streetRangeAt(rep, s); console.log(rep, 'mid', ((s.front + s.slowest * s.front) / 2).toFixed(3), 'front', s.front.toFixed(2), 'centre', r.centre.toFixed(3), r.least.toFixed(2), r.most.toFixed(2)); }
