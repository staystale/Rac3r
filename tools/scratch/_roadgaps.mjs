// _roadgaps.mjs (scratch) - ?roadversions: EACH PAIR'S GAP. For every road version, its rally /
// RX car as today (the switch off) against the road car at the rally build's levels (the switch
// on), measured by tools/carstats.mjs (node, no browser): top speed, 0-100, and the mass and peak
// power the levels give (carlevels.ts levelMods). Also the road car at its own stock.
//   node tools/scratch/_roadgaps.mjs [id,...]
import { execFileSync } from 'node:child_process';

// each pair's own switch (core/fixes.ts)
const SWITCHES = {
  'sixcento-kit': 'SIXCENTO', 'sharade-gtti': 'SHARADE', 'adumb-r2': 'ADUMB',
  'pugoat-208r4': 'PUGOAT208', 'swiff-s1600': 'SWIFF', 'pumah-s1600': 'PUMAH',
  'meggarn-maxi': 'MEGGARN', 'coupay-kit': 'COUPAY', 'flabia-r5': 'FLABIA',
  'delta-integrale': 'DELTA', 'lunchia-037': 'LUNCHIA037', 'ordi-s1rx': 'S1RX',
  'citrone-ds3rx': 'DS3RX', 'volvoh-c30rx': 'C30RX', 'citrone-c2s16': 'C2S16',
  'larder-kalina': 'KALINA', 'fyat-puntos16': 'PUNTOS16', 'volvoh-240folk': 'FOLK240',
  'sarb-900folk': 'FOLK900', 'volvoh-740folk': 'FOLK740',
};
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(SWITCHES);

/**
 * Runs a node snippet with the car's switch (and maybe ?roadversions) on; returns its JSON.
 * @param {string} code the module code (prints one JSON line)
 * @param {object} env extra environment
 * @returns {object} the parsed line
 */
function runNode(code, env) {
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', code],
    { env: { ...process.env, ...env }, encoding: 'utf8' });
  return JSON.parse(out.trim().split('\n').pop());
}

/**
 * A car's measured figures at levels (none: its stock), with the power and mass the levels give.
 * @param {string} id the roster id
 * @param {object} env the switches
 * @param {string|null} levels 'engine:7,body:7,...' or null
 * @returns {object} topKph, zeroTo100, kw, kg
 */
function measure(id, env, levels) {
  const stats = execFileSync(process.execPath, ['tools/carstats.mjs', id],
    { env: { ...process.env, ...env, ...(levels ? { LEVELS: levels } : {}) }, encoding: 'utf8' });
  const found = stats.trim().split('\n').filter((row) => row.includes('{')).pop();
  const line = JSON.parse(found.slice(found.indexOf('{')));
  const extra = runNode(`
    import { ROSTER } from './src/cars.ts';
    import { levelMods, levelsOf, peakPowerKw } from './src/carlevels.ts';
    const row = ROSTER.find((car) => car.id === '${id}');
    const set = ${levels ? `Object.fromEntries('${levels}'.split(',').map((pair) => pair.split(':'))
      .map(([stat, level]) => [stat, Number(level)]))` : 'null'};
    const mods = levelMods('${id}', levelsOf('${id}', set));
    console.log(JSON.stringify({ kw: Math.round(peakPowerKw(row.curve) * mods.power),
      kg: Math.round(row.mass * (mods.mass ?? 1)) }));`, { ...env, ...(levels ? { LEVELS: levels } : {}) });
  return { topKph: line.topKph, zeroTo100: line.zeroTo100, ...extra };
}

for (const id of ids) {
  const own = { [SWITCHES[id]]: '1' };
  const rallyRow = runNode(`
    import { stockLevels } from './src/carlevels.ts';
    console.log(JSON.stringify(stockLevels('${id}')));`, own);
  const levels = Object.entries(rallyRow).map(([stat, level]) => `${stat}:${level}`).join(',');
  const rally = measure(id, own, null);
  const road = measure(id, { ...own, ROADVERSIONS: '1' }, null);
  const built = measure(id, { ...own, ROADVERSIONS: '1' }, levels);
  const gap = (key) => (rally[key] ? Math.round((built[key] / rally[key] - 1) * 1000) / 10 : null);
  console.log(JSON.stringify({ id, levels, rally, roadStock: road, roadAtRally: built,
    gapPct: { kw: gap('kw'), kg: gap('kg'), topKph: gap('topKph'), zeroTo100: gap('zeroTo100') } }));
}
