// n28-raisetypes.mjs - A PROPOSAL IN NUMBERS (docs/specs/upgrade-worth-proposal.md): the ENGINE 10
// totals of the car types raised in this process only; kW per tonne at stock, 6 and 9 before / after.
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { SITES } = await import('../../src/story/sitedata.ts');
const { poolOfSite } = await import('../../src/story/market.ts');
const { stockLevels, rallyLevels, RACE_BUILDS } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { ARCHETYPES, ASSIGNED, profileOf } = await import('../../src/upgradeprofiles.ts');
const { upgradePrice } = await import('../../src/upgradeprice.ts');
const RAISE = { EVERY: 1.9, EVERYD: 1.7, OLD: 1.6, SALN: 1.75, SPORT: 1.65, LITE: 1.65, HOTN: 1.7, MUSCLE: 1.7, SUV: 1.55, VAN: 1.65, HEAVY: 1.35 };
const SHOW = (process.argv[2] || 'fjord-kar,nissun-mikra13,ordi-a4,octayevia-mk3,fyat-uno11,citrone-2cv,fjord-mondayo,honder-accord,madza-rx8,smurt-roadstar,mxfiver-na,honder-ess2000,honder-crex,mini-fwd,muscle-rwd,fjord-mustung,defunder-110,suzooki-jimminy,transfit-van,citrone-berlingoh,tractor,skool-bus,lambo-awd,freeari-f355,hatch-rwd,wrz-awd,focust-st,tesla-m3,coarsa-c,pugoat-107,fiester-mk7').split(',');
const ids = [...new Set(Object.values(SITES).flatMap((site) => poolOfSite(site.id)).map(roadIdOf))].filter((id) => stockLevels(id));
const at = (id, engine) => specAt(id, { ...stockLevels(id), engine: Math.max(engine, stockLevels(id).engine) })?.kwPerTonne ?? NaN;
const read = () => Object.fromEntries([...new Set([...ids, ...SHOW])].map((id) => [id, [at(id, 0), at(id, 6), at(id, 9), at(id, 10)]]));
const before = read(), old = Object.fromEntries(Object.keys(RAISE).map((code) => [code, ARCHETYPES[code].power]));
const hasBuild = (id) => !!(rallyLevels(id) || RACE_BUILDS[id]);
for (const [code, power] of Object.entries(RAISE)) ARCHETYPES[code].power = power;
const after = read(), f = (x) => x.toFixed(0);
for (const code of Object.keys(ARCHETYPES)) {
  const mine = ids.filter((id) => ASSIGNED[id] === code), plain = mine.filter((id) => !hasBuild(id));
  const moved = mine.filter((id) => hasBuild(id) && after[id][3] > before[id][3] * 1.005);
  if (mine.length) console.log('TYPE', code, old[code] ?? ARCHETYPES[code].power, '->', RAISE[code] ?? 'as it is', '| sold', mine.length, 'no build', plain.length, plain.slice(0, 40).join(' '), '| with a build but moved too:', moved.join(' '));
}
for (const id of SHOW) { const s = stockLevels(id); if (!s) { console.log('CAR', id, 'none'); continue; }
  console.log('CAR', id, ASSIGNED[id], 'power', profileOf(id)?.power, 'sold', ids.includes(id), 'stock E', s.engine, '|', before[id].map(f).join('/'), '->', after[id].map(f).join('/'), hasBuild(id) ? 'HAS A BUILD' : '', '£ stock to 6', upgradePrice(id, 'engine', s.engine, 6)); }
const lower = ids.filter((id) => [0, 1, 2, 3].some((i) => after[id][i] < before[id][i] - 1e-6));
console.log('LOWER ANYWHERE:', lower.join(' ') || 'none');
const plain = ids.filter((id) => !hasBuild(id) && stockLevels(id).engine <= 5), share = (table) => plain.filter((id) => table[id][2] / at0(id, table) < 1.2).length, at0 = (id, table) => table[id][0];
const mid = (table) => { const list = plain.map((id) => upgradePrice(id, 'engine', stockLevels(id).engine, 6) / (table[id][1] - table[id][0])).sort((x, y) => x - y); return list[list.length >> 1]; };
console.log('no build, stock 5 or less', plain.length, '| under 20 % stock to 9', share(before), '->', share(after), '| middle £ per kW/t to 6', f(mid(before)), '->', f(mid(after)));
