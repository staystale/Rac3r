// worldweathercheck.mjs - the WORLD WEATHER (world/worldweather.ts, ?worldweather) as a pure
// function of the game clock: no jump bigger than 0.5 C air or 0.1 rain per game minute over 28
// game days, no wetness drop but by drying, the lookback long enough (a longer one gives the same
// wetness), and a race starting at a moment equals weatherAt there. Also prints how far a race's own
// wetness drifts from the world's over a 3-minute race. Run: node tools/worldweathercheck.mjs
import { CLOCK, DAY_S } from '../src/world/clock.ts';
import { WEATHER, startWeather, stepWeather } from '../src/world/weather.ts';
import { LOOKBACK_H, weatherAt, worldNow, worldWetness } from '../src/world/worldweather.ts';

const MINUTE_S = 60, HOUR_S = 3600, DAYS = 28, FAIL = [];
const check = (ok, text) => { if (!ok) FAIL.push(text); };

// 1. no jumps: air 0.5 C and rain 0.1 a game minute (and snow and track, reported)
const worst = { tempC: 0, rain: 0, snow: 0, trackC: 0 };
let before = worldNow(0);
for (let time = MINUTE_S; time <= DAYS * DAY_S; time += MINUTE_S) {
  const now = worldNow(time);
  for (const key of Object.keys(worst)) worst[key] = Math.max(worst[key], Math.abs(now[key] - before[key]));
  before = now;
}
check(worst.tempC <= 0.5, `air jumps ${worst.tempC.toFixed(3)} C a game minute`);
check(worst.rain <= 0.1, `rain jumps ${worst.rain.toFixed(3)} a game minute`);
console.log(`worst change a game minute over ${DAYS} days: air ${worst.tempC.toFixed(3)} C, `
  + `rain ${worst.rain.toFixed(3)}, snow ${worst.snow.toFixed(3)}, track ${worst.trackC.toFixed(3)} C`);

// 2. wetness: a drop in a game hour beyond what the fastest drying takes is a jump; the lookback
// is long enough when twice as long gives the same
let dropWorst = 0, lookbackDiff = 0, soaked = 0, count = 0;
let wetBefore = worldWetness(0);
for (let time = HOUR_S; time <= DAYS * DAY_S; time += HOUR_S) {
  const wet = worldWetness(time), state = worldNow(time - HOUR_S / 2);
  const dryMax = Math.max(state.trackC, 2) / 72 + 0.05;   // C / 72 a game hour, the race's rate
  dropWorst = Math.max(dropWorst, wetBefore - wet - dryMax);
  lookbackDiff = Math.max(lookbackDiff, Math.abs(wet - worldWetness(time, 2 * LOOKBACK_H)));
  soaked += wet; count++;
  wetBefore = wet;
}
check(dropWorst <= 0, `wetness drops ${dropWorst.toFixed(3)} beyond drying in a game hour`);
check(lookbackDiff < 1e-9, `lookback ${LOOKBACK_H} h differs from ${2 * LOOKBACK_H} h by ${lookbackDiff}`);
console.log(`wetness: lookback ${LOOKBACK_H} h vs ${2 * LOOKBACK_H} h max diff ${lookbackDiff}, `
  + `worst drop beyond drying ${Math.max(0, dropWorst).toFixed(3)}, mean ${(soaked / count).toFixed(2)}`);

// 3. a race starting at a moment equals the world there
CLOCK.isOn = true;
let startDiff = 0;
for (const time of [3 * HOUR_S, 40 * HOUR_S, 100 * HOUR_S, 300 * HOUR_S, 500 * HOUR_S]) {
  CLOCK.globalS = CLOCK.eventS = time;
  const world = weatherAt(time);
  startWeather({ mode: 'season', season: 0, seed: 5, followWorld: true });
  startDiff = Math.max(startDiff, Math.abs(WEATHER.tempC - world.tempC),
    Math.abs(WEATHER.trackC - world.trackC), Math.abs(WEATHER.rain - world.rain),
    Math.abs(WEATHER.snow - world.snow), Math.abs(WEATHER.wetness - world.wetness) > 0.05 ? 1 : 0);
  check(WEATHER.kind === world.kind, `start kind ${WEATHER.kind} is not ${world.kind}`);
}
check(startDiff < 1e-9, `race start differs from weatherAt by ${startDiff}`);
console.log(`race start vs weatherAt: max difference ${startDiff}`);

// 4. drift of the race's own wetness from the world's over a 3-minute race (180 s of sim time)
/** finds the first spell start of a kind pair (a spell kind after another) by scanning hours */
function find(test) {
  for (let time = 6 * HOUR_S; time < 112 * DAY_S; time += HOUR_S) if (test(time)) return time;
  return null;
}
const SPELL = 6 * HOUR_S, between = (value, low, high) => value > low && value < high;
const scenes = {
  'rain soaking': find((time) => worldNow(time).rain > 0.4 && worldNow(time + 2 * HOUR_S).rain > 0.4
    && between(worldWetness(time), 0.1, 0.6)),
  'dry spell drying': find((time) => worldNow(time).kind === 'dry'
    && worldNow(time + 2 * HOUR_S).kind === 'dry' && between(worldWetness(time), 0.3, 0.9)
    && worldNow(time).trackC > 8),
  'heavy to dry': find((time) => time % SPELL === 0 && worldNow(time - HOUR_S).kind === 'heavy'
    && worldNow(time + HOUR_S).kind === 'dry' && worldNow(time + HOUR_S).trackC > 8),
};
if (scenes['heavy to dry'] !== null) scenes['heavy to dry'] += 0.5 * HOUR_S;
for (const [name, start] of Object.entries(scenes)) {
  if (start === null) { console.log(`drift ${name}: no such moment found`); continue; }
  CLOCK.globalS = CLOCK.eventS = start;
  startWeather({ mode: 'season', season: 0, seed: 9, followWorld: true });
  const first = WEATHER.wetness;
  let maxDrift = 0;
  for (let step = 0; step < 180 * 60; step++) {
    CLOCK.globalS += (1 / 60) * 24;
    CLOCK.eventS = CLOCK.globalS;
    stepWeather(1 / 60);
    if (step % 60 === 59) maxDrift = Math.max(maxDrift, Math.abs(WEATHER.wetness - weatherAt(CLOCK.globalS).wetness));
  }
  const end = weatherAt(CLOCK.globalS);
  console.log(`drift ${name}: day ${(start / DAY_S).toFixed(2)} start wet ${first.toFixed(2)} -> `
    + `race ${WEATHER.wetness.toFixed(2)} world ${end.wetness.toFixed(2)}; max gap ${maxDrift.toFixed(3)}; `
    + `kind ${WEATHER.kind} rain ${WEATHER.rain.toFixed(2)} (world ${end.rain.toFixed(2)})`);
}
if (FAIL.length) {
  console.log('worldweathercheck: FAILED\n  ' + FAIL.join('\n  '));
  process.exit(1);
}
console.log('worldweathercheck: ALL OK');
