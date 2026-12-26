// _weathervary.mjs - how varied the world's weather is: a year of spells, by season.
const { worldNow, weatherAt } = await import('../../src/world/worldweather.ts');
const { calendarAt, DAY_S, GAME_PER_REAL } = await import('../../src/world/clock.ts');
const NAMES = ['WINTER', 'SPRING', 'SUMMER', 'AUTUMN'], SPELL_S = 6 * 3600;
const bySeason = NAMES.map(() => ({ kinds: {}, runs: [], wet: 0, count: 0 }));
let last = null, run = 0, races = 0, changed = 0;
for (let index = 0; index < 4 * 365 * 4; index++) {
  const timeS = index * SPELL_S + SPELL_S / 2, kind = worldNow(timeS).kind;
  const box = bySeason[calendarAt(timeS).season];
  box.kinds[kind] = (box.kinds[kind] || 0) + 1;
  box.count++;
  if (kind === last) run++; else { if (last) box.runs.push(run); run = 1; last = kind; }
}
bySeason.forEach((box, season) => console.log(NAMES[season], Object.entries(box.kinds)
  .map(([kind, count]) => `${kind} ${Math.round(100 * count / box.count)}%`).join(', '),
'| same weather lasts, real minutes:', (box.runs.reduce((sum, one) => sum + one, 0)
  / box.runs.length * SPELL_S / GAME_PER_REAL / 60).toFixed(0)));
for (let startS = 0; startS < 365 * DAY_S; startS += 5000) {
  races++;
  if (worldNow(startS).kind !== worldNow(startS + 4 * 60 * GAME_PER_REAL).kind) changed++;
}
console.log('4 minute races with a change of weather:', Math.round(100 * changed / races) + '%',
  '| game s per real s', GAME_PER_REAL, '| year in days', DAY_S && 365);
