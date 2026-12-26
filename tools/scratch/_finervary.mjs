// _finervary.mjs - the world's weather by season: shares against seasonOdds, how long the same
// kind lasts, and how many 4 minute races go between dry-tyre and wet-tyre weather.
// Run: node tools/scratch/_finervary.mjs   (env FINERWEATHER=1 WORLDWEATHER=1 STORY=1 for the ladder)
const { worldNow } = await import('../../src/world/worldweather.ts');
const { seasonOdds } = await import('../../src/world/weather.ts');
const { calendarAt, DAY_S, GAME_PER_REAL } = await import('../../src/world/clock.ts');
const NAMES = ['WINTER', 'SPRING', 'SUMMER', 'AUTUMN'], HOUR = 3600, YEAR_H = 28 * 24;
const YEARS = Number(process.env.YEARS || 1500), RACE_S = 4 * 60 * GAME_PER_REAL;
const HOT = ['hot', 'superhot'], WET = ['drizzle', 'rain', 'heavy'], SNOW = ['flurry', 'snow'];
const WET_TYRE = ['rain', 'heavy', 'snow'], WET_ANY = ['drizzle', 'rain', 'heavy', 'snow', 'flurry'];
const sum = (obj, keys) => keys.reduce((total, key) => total + (obj[key] || 0), 0);
const box = NAMES.map(() => ({ n: 0, kinds: {}, runs: [], races: 0, any: 0, tyre: 0, wetAny: 0,
  anyBetween: 0, steps: { stay: 0, one: 0, two: 0, more: 0 }, jump: 0 }));
const LADDERS = [['heavy', 'rain', 'drizzle', 'dry', 'flurry', 'snow'],
  ['superhot', 'hot', 'dry', 'drizzle', 'rain', 'heavy', 'flurry', 'snow']];
let last = null, run = 0, lastKind = null;
for (let hour = 0; hour < YEARS * YEAR_H; hour++) {
  const timeS = hour * HOUR + 1800, kind = worldNow(timeS).kind;
  const season = calendarAt(timeS).season, one = box[season];
  one.n++;
  one.kinds[kind] = (one.kinds[kind] || 0) + 1;
  if (kind === last) run++; else { if (last) box[calendarAt(timeS - HOUR).season].runs.push(run);
    run = 1; last = kind; }
  if (lastKind) {
    const ladder = LADDERS[season === 0 ? 0 : 1];
    const gap = Math.abs(ladder.indexOf(kind) - ladder.indexOf(lastKind));
    one.steps[gap === 0 ? 'stay' : gap === 1 ? 'one' : gap === 2 ? 'two' : 'more']++;
    const dryToWet = ['superhot', 'hot', 'dry'].includes(lastKind) && ['rain', 'heavy'].includes(kind);
    if (dryToWet) one.jump++;
  }
  lastKind = kind;
}
for (let startS = 0; startS < YEARS * YEAR_H * HOUR; startS += 1777) {
  const one = box[calendarAt(startS).season], from = worldNow(startS).kind;
  const to = worldNow(startS + RACE_S).kind;
  one.races++;
  if (from !== to) one.any++;
  if (WET_TYRE.includes(from) !== WET_TYRE.includes(to)) one.tyre++;
  if (WET_ANY.includes(from) !== WET_ANY.includes(to)) one.wetAny++;
  let between = false;
  for (let at = 0; at <= RACE_S; at += 600) {
    if (WET_TYRE.includes(worldNow(startS + at).kind) !== WET_TYRE.includes(from)) between = true;
  }
  if (between) one.anyBetween++;
}
const pct = (num, den) => (100 * num / den).toFixed(1);
box.forEach((one, season) => {
  const odds = seasonOdds(season, false, 'north').chance;
  const share = (keys) => sum(one.kinds, keys) / one.n * 100;
  const want = (keys) => 100 * sum(odds, keys);
  console.log(NAMES[season].padEnd(7),
    `hot ${share(HOT).toFixed(1)}/${want(HOT).toFixed(1)}`,
    `dry ${share(['dry']).toFixed(1)}/${want(['dry']).toFixed(1)}`,
    `wet ${share(WET).toFixed(1)}/${want(['rain', 'heavy']).toFixed(1)}`,
    `snow ${share(SNOW).toFixed(1)}/${want(['snow']).toFixed(1)}`,
    '| same kind lasts real min', (one.runs.reduce((a, b) => a + b, 0) / one.runs.length
      * 3600 / GAME_PER_REAL / 60).toFixed(1),
    '| 4-min races: any change', pct(one.any, one.races) + '%',
    'wet-tyre change', pct(one.tyre, one.races) + '%',
    'incl light', pct(one.wetAny, one.races) + '%', 'any time between', pct(one.anyBetween, one.races) + '%',
    '| steps', Object.entries(one.steps).map(([key, num]) => key + ' ' + pct(num, one.n)).join(' '),
    'dry->rain jumps', one.jump);
});
console.log('(share as measured/wanted, percent)');
