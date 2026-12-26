// _coldrain.mjs - ten game years, every quarter hour: how often it rains, snows, and how cold the rain is
globalThis.location = { search: '?story=1&storyhub=1&storymoney=1&gameclock=1&worldweather=1&finerweather=1' };
const { worldNow } = await import('../../src/world/worldweather.ts');
const { calendarAt } = await import('../../src/world/clock.ts');
const { FIX } = await import('../../src/core/fixes.ts');
console.log('switches', FIX.worldweather, FIX.finerweather);
const seasons = [0, 1, 2, 3].map(() => ({ all: 0, rain: 0, snow: 0, cold: 0, least: 99, kinds: {} }));
for (let time = 0; time < 86400 * 400 * 3; time += 900) {
  const now = worldNow(time), row = seasons[calendarAt(time).season];
  row.all++;
  row.kinds[now.kind] = (row.kinds[now.kind] ?? 0) + 1;
  if (now.snow >= 0.05) row.snow++;
  if (now.rain >= 0.05 && now.rain > now.snow) {
    row.rain++;
    row.least = Math.min(row.least, now.tempC);
    if (now.tempC < -2) row.cold++;
  }
}
seasons.forEach((row, season) => console.log(['winter', 'spring', 'summer', 'autumn'][season],
  'rain', (row.rain / row.all * 100).toFixed(1) + '%', 'snow', (row.snow / row.all * 100).toFixed(1)
  + '%', 'rain under -2:', (row.cold / row.all * 100).toFixed(1) + '%', 'coldest rain',
  row.least.toFixed(1), Object.entries(row.kinds).map(([kind, count]) => kind + ' '
    + (count / row.all * 100).toFixed(1)).join(', ')));
