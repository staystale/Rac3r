// _n36money.mjs: what a street win buys at each rep, before (list without ?streetclimb) and after: the median Flogger
// advert, a level-5 engine step and a level-7 one on the common hatch.  node tools/scratch/_n36money.mjs LIST...
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const set = process.argv[2]; for (const kv of fs.readFileSync(set, 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
globalThis.localStorage = { getItem: () => null, setItem() {} };
const im = (p) => import(pathToFileURL(process.cwd() + '/' + p).href);
const S = await im('src/story/streetrace.ts'), V = await im('src/story/save.ts'), M = await im('src/story/market.ts'), L = await im('src/story/careerlean.ts'), U = await im('src/upgradeprice.ts');
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const rows = [];
for (const rep of [5, 100, 250, 400, 534, 700, 900, 1100, 1350]) {
  const save = V.newSave('game', ['driving']); save.rep = rep; save.diff = 'realish'; save.done = ['hw-first'];
  save.owned.push({ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: { engine: 4, body: 4, suspension: 4, drivetrain: 4, quality: 5 } });
  const wins = []; for (let d = 0; d < 100; d++) wins.push(...S.streetOffers(1.7e12 + d * 4.1 * 36e5, save, { hour: 14, isNight: false }).map((v) => v.ladder[0]));
  const career = L.careerOf(save), ad = []; const seen = new Map();
  for (let h = 0; h < 30 * 24; h += 3) for (const l of M.listingsAt('flogger', { seed: 4242, bought: [], saved: [] }, 1767225600 + 40 * 86400 + h * 3600, career)) seen.set(l.key, l.price);
  const win = med(wins), ad50 = med([...seen.values()]);
  rows.push([rep, 'step', career.step, 'win', win, 'median Flogger advert', ad50, 'wins/advert', (ad50 / win).toFixed(1), 'engine L5', U.stepPrice('hatch-rwd', 'engine', 5), 'wins', (U.stepPrice('hatch-rwd', 'engine', 5) / win).toFixed(2), 'engine L8', U.stepPrice('hatch-rwd', 'engine', 8), 'wins', (U.stepPrice('hatch-rwd', 'engine', 8) / win).toFixed(2)].join(' '));
}
console.log(rows.join('\n'));
