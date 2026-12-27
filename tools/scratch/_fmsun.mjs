// Checks a picture: is rain falling at the time shown while the forecast says dry?
for (const one of (process.env.Q||'').split(',')) process.env[one.split('=')[0].toUpperCase()] = '1';
const { climateOf } = await import('../../src/world/clock.ts');
const { LEVELS } = await import('../../src/world/levels/index.ts');
const F = await import('../../src/story/forecast.ts');
const { worldNow } = await import('../../src/world/worldweather.ts');
const E = await import('../../src/story/events.ts');
const event = E.EVENTS.find((each) => each.id === 'bumper-to-bumper');
const climates = event.venues.map((id) => climateOf(LEVELS.find((level) => level.id === id)));
console.log(event.venues, climates);
for (const min of [0, 1, 2, 8, 11, 30]) {
  const nowS = 9 * 86400 + 12 * 3600 + min * 60, sky = worldNow(nowS);
  console.log(min, sky.kind, sky.rain, F.fallingAt(nowS), F.forecastRounds({ eventId: event.id,
    seriesSeason: 1, nowS, climates, firstRound: 0 }).map(F.forecastWords).join(' '));
}
let wrong = 0, wet = 0;
for (let hour = 0; hour < 24 * 400; hour++) for (const min of [1, 31, 59]) {
  const nowS = hour * 3600 + min * 60; if (!F.fallingAt(nowS)) continue; wet++;
  if (F.forecastRounds({ eventId: 'x', seriesSeason: 1, nowS, climates: ['north'], firstRound: 0 })[0].kind === null) wrong++;
}
console.log('raining moments', wet, 'called dry for a home round', wrong);
