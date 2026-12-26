// _finerprerain.mjs - air and track temperature around the hour a rain starts (finer weather).
const { worldNow } = await import('../../src/world/worldweather.ts');
const { finerKindAt } = await import('../../src/world/finerweather.ts');
const OFFS = [-3600, -1800, -900, 0, 900, 1800, 3600];
const sums = {};
for (const [from, to] of [['hot', 'dry'], ['dry', 'drizzle'], ['hot', 'drizzle'], ['drizzle', 'rain']]) {
  let count = 0; const air = OFFS.map(() => 0), track = OFFS.map(() => 0), rain = OFFS.map(() => 0);
  for (let hour = 100; hour < 100000; hour++) {
    if (finerKindAt(hour - 1) !== from || finerKindAt(hour) !== to) continue;
    // only daytime-ish comparisons cancel out in the mean over many hours
    count++;
    OFFS.forEach((off, i) => { const now = worldNow(hour * 3600 + off);
      air[i] += now.tempC; track[i] += now.trackC; rain[i] += now.rain; });
  }
  console.log(from + '->' + to, 'n', count, 'rel air C', air.map((v) => (v / count - air[0] / count).toFixed(2)).join(' '),
    '| rel track C', track.map((v) => (v / count - track[0] / count).toFixed(2)).join(' '),
    '| rain', rain.map((v) => (v / count).toFixed(2)).join(' '));
}
console.log('offsets s', OFFS.join(' '));
