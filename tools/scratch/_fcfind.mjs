// _fcfind.mjs - clock moments where the forecast of a series shows a given mix (for pictures).
process.env.WORLDWEATHER='1';process.env.STORY='1';process.env.STORYEVENTS='1';process.env.FINERWEATHER='1';process.env.EVENTFORECAST='1';
const { forecastRounds, forecastLine, forecastWords } = await import('../../src/story/forecast.ts');
const { calendarAt } = await import('../../src/world/clock.ts');
const first = Number(process.argv[2] || 0), want = process.argv[3] || 'mixed';
const found = {};
for (let hour = 24 * 3; hour < 24 * 28 * 2; hour++) {
  const nowS = hour * 3600 + 60, season = calendarAt(nowS).season;
  const f = forecastRounds({ eventId: 'saloon-series', seriesSeason: 1, nowS, climates: Array(5).fill('north'), firstRound: first });
  const words = f.map(forecastWords), line = forecastLine(f), kinds = new Set(f.map((x) => x.kind));
  const tag = season === 0 && kinds.has('snow') || kinds.has('flurry') ? 'snow'
    : kinds.has('drizzle') && kinds.has('heavy') && kinds.has(null) ? 'mixed'
    : /COMING/.test(line) ? 'coming' : /PASSING/.test(line) ? 'passing' : null;
  if (tag && !found[tag]) { found[tag] = true; console.log(tag, 'nowS', nowS, 'day', (nowS / 86400).toFixed(2), 'season', season, words.join(' | '), '=>', line); }
}
