// n28-engineworth.mjs - WHAT ENGINE LEVELS ARE WORTH, for every road car the story's sites sell:
// kW per tonne by level, the gain, the price, and whether a race build stands on its climb.
//   node tools/scratch/n28-engineworth.mjs [all]
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { SITES } = await import('../../src/story/sitedata.ts');
const { poolOfSite } = await import('../../src/story/market.ts');
const { stockLevels, rallyLevels, RACE_BUILDS } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { profileOf } = await import('../../src/upgradeprofiles.ts');
const { upgradePrice, stepPrice } = await import('../../src/upgradeprice.ts');
const ids = [...new Set(Object.values(SITES).flatMap((site) => poolOfSite(site.id)).map(roadIdOf))];
const rows = [];
for (const id of ids) {
  const stock = stockLevels(id);
  if (!stock || stock.engine > 5) continue;
  const at = (engine) => specAt(id, { ...stock, engine })?.kwPerTonne, base = at(stock.engine);
  if (!base) continue;
  const from = Math.max(4, stock.engine), race = rallyLevels(id);
  rows.push({ id, stock: stock.engine, base, l4: at(from), l6: at(6), l9: at(9), gain: at(9) / at(from) - 1, whole: at(9) / base - 1, steps: at(6) / base - 1,
    cost: upgradePrice(id, 'engine', from, 9), cost6: upgradePrice(id, 'engine', stock.engine, 6), price6: stepPrice(id, 'engine', 6),
    race: race ? 'rally build ' + race.engine : RACE_BUILDS[id] ? 'build ' + RACE_BUILDS[id] : '', profile: profileOf(id)?.power });
}
rows.sort((one, two) => one.gain - two.gain);
const line = (r) => [r.id, 'stock', r.stock, r.base.toFixed(0), '| at', Math.max(4, r.stock), r.l4.toFixed(0), '6', r.l6.toFixed(0), '9', r.l9.toFixed(0), '| gain to 9', (r.gain * 100).toFixed(0) + '%', '| £' + r.cost, '=', '£' + Math.round(r.cost / (r.l9 - r.l4)) + ' per kW/t', '| stock to 6: +' + (r.l6 - r.base).toFixed(0), 'for £' + r.cost6, '=', '£' + Math.round(r.cost6 / (r.l6 - r.base)), '|', r.race || 'no race build', '| profile', r.profile].join(' ');
console.log(rows.length, 'road cars sold, ENGINE stock 5 or less');
const race = rows.filter((r) => r.race), plain = rows.filter((r) => !r.race);
const mid = (list, of) => list.map(of).sort((x, y) => x - y)[list.length >> 1];
for (const [name, list] of [['with a race build', race], ['without', plain]]) console.log(name, list.length, 'middle gain to 9', (mid(list, (r) => r.gain) * 100).toFixed(0) + '%', 'stock to 9', (mid(list, (r) => r.whole) * 100).toFixed(0) + '%', 'stock to 6', (mid(list, (r) => r.steps) * 100).toFixed(0) + '%', '£ per kW/t to 6', Math.round(mid(list, (r) => r.cost6 / (r.l6 - r.base))));
const under = rows.filter((r) => r.gain < 0.2), over = rows.filter((r) => r.gain > 1.5);
console.log('UNDER 20 %', under.length); under.forEach((r) => console.log('  ' + line(r)));
console.log('OVER 150 %', over.length); over.forEach((r) => console.log('  ' + line(r)));
console.log('STOCK TO 9 over 150 %:', rows.filter((r) => r.whole > 1.5).map((r) => r.id + ' ' + (r.whole * 100).toFixed(0) + '%').join(', '));
if (process.argv[2]) rows.forEach((r) => console.log(line(r)));
