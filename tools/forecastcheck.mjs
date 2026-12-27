// forecastcheck.mjs - THE EVENT FORECAST (story/forecast.ts, ?eventforecast): over thousands of
// cases, (1) the shown chance is calibrated in every 10 point band (within 5 points), (2) the next
// round is right clearly more often than the last, (3) how often each line of the event comes
// true and how often the heaviness word is right, (4) the shown figure does not change inside a
// game hour (but for what falls), (5) rain or snow falling now is never called anything else for
// the next round, and snow that may lie on cold ground counts as snow. Run: node tools/forecastcheck.mjs [cases]
process.env.WORLDWEATHER = '1'; process.env.STORY = '1'; process.env.STORYEVENTS = '1';
process.env.EVENTFORECAST = '1';
process.env.FINERWEATHER = process.env.FINERWEATHER ?? '1';
const { forecastRounds, forecastWords, forecastLine, fallingAt, lyingChance } = await import('../src/story/forecast.ts');
const { worldNow } = await import('../src/world/worldweather.ts');
const { YEAR_DAYS, DAY_S } = await import('../src/world/clock.ts');
const CASES = Number(process.argv[2] || 20000), FAIL = [];
const RAIN = ['drizzle', 'rain', 'heavy'], SNOW = ['flurry', 'snow'];
const lcgNext = (() => { let state = 12345; return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296; })();
const bands = Array.from({ length: 10 }, () => ({ n: 0, hit: 0, shown: 0 }));
const rightBy = [0, 0, 0, 0, 0], countBy = [0, 0, 0, 0, 0];
// whole-race match: for a round called wet, how often it was wet at the start, at the end and at any
// time in the 4 minute race (a game hour is 150 s, so the race is 1.6 game hours)
const RACE_S = 4 * 60 * 24, race = { n: 0, start: 0, end: 0, any: 0, shown: 0 };
const lines = {}, heavyWord = { said: 0, right: 0 }, heavyAny = { said: 0, right: 0 };
for (let index = 0; index < CASES; index++) {
  // (many years: three hold only 21 winter days, whose own luck moves a band by 5 points)
  const nowS = Math.floor(lcgNext() * YEAR_DAYS * DAY_S * 30);
  const roundsTotal = 3 + Math.floor(lcgNext() * 4), first = Math.floor(lcgNext() * 2);
  const forecasts = forecastRounds({ eventId: 'ev' + (index % 17), seriesSeason: 1 + (index % 3),
    nowS, climates: Array(roundsTotal).fill('north'), firstRound: first });
  // (the next round is about now; under a dry sky, snow lies on cold ground as often as at a start)
  const truths = forecasts.map((one, at) => {
    const sky = (at === 0 ? fallingAt(nowS) : null) ?? worldNow(one.startS).kind;
    if (RAIN.includes(sky) || SNOW.includes(sky)) return sky;
    return lcgNext() < lyingChance(one.startS, 'north') ? 'flurry' : sky;
  });
  const falls = fallingAt(nowS), next = forecasts[0];
  if (falls && !(SNOW.includes(falls) ? SNOW : RAIN).includes(next.kind)) {
    FAIL.push(falls + ' is falling and the next round says ' + forecastWords(next));
  }
  forecasts.forEach((one, at) => {
    const truth = truths[at], isRain = RAIN.includes(truth), isSnow = SNOW.includes(truth);
    const family = one.kind ? (SNOW.includes(one.kind) ? isSnow : isRain) : !isRain && !isSnow;
    const band = bands[Math.min(9, Math.floor(one.pct / 10))];
    band.n++; band.hit += family ? 1 : 0; band.shown += one.pct;
    const said = one.kind ? family : (!isRain && !isSnow);
    const wasWet = one.rain >= 0.5 || one.snow >= 0.5;
    const right = wasWet === (isRain || isSnow);
    if (one.kind) {
      const family = SNOW.includes(one.kind) ? SNOW : RAIN;
      const wetAt = (time) => family.includes(worldNow(one.startS + time).kind);
      let any = false;
      for (let time = 0; time <= RACE_S; time += 600) any = any || wetAt(time);
      race.n++; race.shown += one.pct; race.start += wetAt(0) ? 1 : 0;
      race.end += wetAt(RACE_S) ? 1 : 0; race.any += any ? 1 : 0;
    }
    const slot = Math.min(4, at);
    countBy[slot]++; rightBy[slot] += right ? 1 : 0;
    if (one.kind && family) {
      heavyAny.said++;
      if (one.kind === truth || (one.kind === 'snow' && isSnow)) heavyAny.right++;
    }
    void said;
  });
  const line = forecastLine(forecasts);
  if (line) {
    // the line may not name a family the rows do not show, nor leave one out that they do
    const rainRows = forecasts.filter((one) => one.kind && RAIN.includes(one.kind)).length;
    const snowRows = forecasts.filter((one) => one.kind && SNOW.includes(one.kind)).length;
    const namesSnow = /SNOW/.test(line), namesRain = /RAIN|SHOWERS|HEAVY/.test(line);
    if (namesSnow && !namesRain && rainRows) FAIL.push('line ' + line + ' leaves out rain rows');
    if (namesRain && !namesSnow && snowRows) FAIL.push('line ' + line + ' leaves out snow rows');
    if (namesSnow && !snowRows) FAIL.push('line ' + line + ' names snow the rows do not show');
    if (/RAIN|HEAVY/.test(line) && !/SNOW/.test(line) && !rainRows) {
      FAIL.push('line ' + line + ' names rain the rows do not show');
    }
    const wetRounds = truths.map((kind) => RAIN.includes(kind) || SNOW.includes(kind));
    const wet = wetRounds.filter(Boolean).length, count = wetRounds.length;
    // the wet share of the first (0) or the second (1) half of the rounds
    const share = (flags, half) => {
      const part = flags.filter((unused, at) => (at < flags.length / 2) === (half === 0));
      return part.filter(Boolean).length / Math.max(1, part.length);
    };
    const isRight = {
      'STAYING DRY': wet / count <= 0.25,
      'SETTLING': wet / count >= 0.6,
      // (it rains at the start and a later round is dry / a round of the later half is wet)
      'PASSING': wetRounds[0] && wetRounds.slice(1).some((flag) => !flag),
      'COMING': share(wetRounds, 1) > 0,
      'SHOWERS': wet >= 1 && wet < count,
      'TIMES': wet / count <= 1 / 3,
      'MIXED': wet >= 1,
      'HEAVY': truths.some((kind) => kind === 'heavy'),
    };
    const key = line.startsWith('RAIN AND SNOW') ? 'MIXED' : line.startsWith('STAYING') ? 'STAYING DRY' : line.includes('SETTLING') ? 'SETTLING'
      : line.includes('PASSING') ? 'PASSING' : line.includes('COMING') ? 'COMING'
        : line.includes('HEAVY') ? 'HEAVY' : line.includes('MOSTLY') ? 'TIMES' : 'SHOWERS';
    const name = line.replace(/^SNOW |^RAIN /, 'W ');
    lines[name] = lines[name] || { n: 0, right: 0, text: line };
    lines[name].n++; lines[name].right += isRight[key] ? 1 : 0;
  }
  // held for a game hour: the same words a few minutes later in the same hour
  const hourStart = Math.floor(nowS / 3600) * 3600;
  const again = forecastRounds({ eventId: 'ev' + (index % 17), seriesSeason: 1 + (index % 3),
    nowS: hourStart + 3599, climates: Array(roundsTotal).fill('north'), firstRound: first });
  // (the next round's changes only when a shower that was falling has stopped)
  const held = fallingAt(nowS) === fallingAt(hourStart + 3599) ? 0 : 1;
  const wordsOf = (list) => list.slice(held).map(forecastWords).join();
  if (wordsOf(again) !== wordsOf(forecasts)) FAIL.push('flicker');
}
console.log('calibration (shown % vs how often it came true):');
bands.forEach((band, at) => {
  if (!band.n) return;
  const actual = 100 * band.hit / band.n, shown = band.shown / band.n;
  const bad = band.n >= 300 && Math.abs(actual - shown) > 5;
  if (bad) FAIL.push('band ' + at * 10);
  console.log(`  ${at * 10}-${at * 10 + 9}: n ${band.n} shown ${shown.toFixed(1)} actual ${actual.toFixed(1)}${bad ? ' BAD' : ''}`);
});
console.log('wet/dry call right by rounds ahead (0 = next):',
  rightBy.map((num, at) => (countBy[at] ? (100 * num / countBy[at]).toFixed(1) + '% n' + countBy[at] : '-')).join(' | '));
if (!(rightBy[0] / countBy[0] > rightBy[4] / countBy[4] + 0.05)) FAIL.push('next round not clearly better');
console.log('rounds called wet: shown', (race.shown / race.n).toFixed(1) + '%, wet at the start',
  (100 * race.start / race.n).toFixed(1) + '%, at the end', (100 * race.end / race.n).toFixed(1)
  + '%, at any time in the race', (100 * race.any / race.n).toFixed(1) + '% (n ' + race.n + ')');
console.log('lines that came true:');
for (const [key, one] of Object.entries(lines)) {
  console.log(`  ${one.text.padEnd(32)} n ${String(one.n).padStart(5)} true ${(100 * one.right / one.n).toFixed(0)}%`);
}
console.log('heaviness word right when wet:', (100 * heavyAny.right / heavyAny.said).toFixed(0) + '% of', heavyAny.said);
console.log(FAIL.length ? 'forecastcheck: FAILED ' + FAIL.join(', ') : 'forecastcheck: ALL OK');
