import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
for (const kv of fs.readFileSync(process.argv[2], 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v; }
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const F = await im('src/story/fieldblend.ts'), R = await im('src/story/repscale.ts'), K = await im('src/story/ranks.ts'), C = await im('src/story/careerramp.ts');
for (const rep of [5, 100, 150, 250, 400, 534, 700, 900, 1100, 1350]) {
  const s = F.fieldStepAt(rep), lo = s.slowest * s.front;
  const mixOf = (c) => { const r = {}; for (let i = 0; i < 20; i++) { const x = Math.max(0, c - .15) + 0.3 * i / 19; const k = K.rankAt(x); r[k] = (r[k] || 0) + 1; } return Object.entries(r).map(([k, v]) => k + ' ' + v * 5 + '%').join(' '); };
  console.log(rep, K.rankOf(rep).padEnd(8), 'events front', s.front.toFixed(2), 'slowest', lo.toFixed(2), 'mid', ((s.front + lo) / 2).toFixed(2), '| street now centre', Math.min(1, R.careerPoint(rep) / 1000).toFixed(2), '| climbShare', C.climbShare(rep).toFixed(2));
}
console.log('--- proposed: centre = events middle x min(1, rep/400); street prize 720 -> 12,000 steady');
for (const rep of [5, 100, 250, 400, 534, 700, 900, 1100, 1350]) {
  const s = F.fieldStepAt(rep), mid = (s.front + s.slowest * s.front) / 2, c = mid * Math.min(1, rep / 400);
  const mix = {}; for (let i = 0; i < 20; i++) { const x = Math.max(0, c - .15) + 0.3 * i / 19; const k = K.rankAt(x); mix[k] = (mix[k] || 0) + 1; }
  const prize = Math.round(720 * Math.exp(Math.log(12000 / 720) * (rep - 5) / 1345) / 5) * 5;
  console.log(rep, 'centre', c.toFixed(2), Object.entries(mix).map(([k, v]) => k + ' ' + v * 5 + '%').join(' '), '| street win', prize);
}
