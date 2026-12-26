// n25-circuitfield.mjs: the AI's lap times and the field's hardness for the ?morecircuits ladder events.
// For each (event, venue): a field of the event's median-power road car, dealt as the event deals it
// (the career ramp at the rep it opens, its mix's kinds), 3 deal seeds, run by n25-evfield.mjs; and the
// same car as a plain field at FULL middle difficulty (the gap's reference) and at the lowest rep (20).
//   node tools/scratch/n25-circuitfield.mjs [eventId ...]        (all ladder events when none)
// env: LAPS (3), DIFF (2), ONLY=venue1,venue2, OUT=file.json (default tools/scratch/n25-circuitfield.json)
import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
process.env.MORECIRCUITS = '1';
process.env.STORYEVENTS = '1'; process.env.STORY = '1';
const { EVENTS, poolOf, kwPerTonneOf } = await import('../../src/story/events.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const OUT = process.env.OUT || 'tools/scratch/n25-circuitfield.json';
const saved = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
const ids = process.argv.slice(2), DIFF = process.env.DIFF || '2', LAPS = process.env.LAPS || '3';
const events = EVENTS.filter((each) => (ids.length ? ids.includes(each.id) : each.ladder));
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const medianCar = (event) => {
  const roster = poolOf(event).filter((id) => !id.includes(':'))
    .sort((a, b) => (kwPerTonneOf(a) ?? 0) - (kwPerTonneOf(b) ?? 0));
  return roster[Math.floor(roster.length / 2)];
};
const mixSpec = (mix, n) => [mix.base, ...mix.extra.map(([k, c]) => k + ':' + Math.min(c, n))].join(';');
const run = (venue, car, n, seed, env) => new Promise((resolve) => execFile('node',
  ['tools/scratch/n25-evfield.mjs', venue, car, DIFF, String(n), String(seed), LAPS],
  { maxBuffer: 1e7, env: { ...process.env, CAREERRAMP: '1', ...env } }, (err, out) => {
    const m = String(out).match(/JSON (.*)/);
    resolve(m ? JSON.parse(m[1]) : null);
  }));
const mean = (list, key) => {
  const v = list.filter((r) => r && isFinite(r[key])).map((r) => r[key]);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
};
for (const event of events) {
  const car = medianCar(event), n = event.rivals;
  for (const venue of new Set(event.venues)) {
    if (only && !only.includes(venue)) continue;
    const key = event.id + '|' + venue;
    if (saved[key]) continue;
    const seeds = [0, 1, 2].map((s) => dealSeedOf(event.id, s, 0));
    const configs = {
      ladder: { TUNE: 'ramp:' + event.rep + ':0', EVMIX: mixSpec(event.mix, n) },
      full: { TUNE: 'full' },
      rep20: { TUNE: 'ramp:20:0', EVMIX: 'LOCALS' },
    };
    const res = {};
    for (const [label, env] of Object.entries(configs)) {
      res[label] = await Promise.all(seeds.map((seed) => run(venue, car, n, seed, env)));
    }
    const sum = (label) => ({ medLap: mean(res[label], 'medLap'), best: mean(res[label], 'best'),
      contactPerCar: mean(res[label], 'contactPerCar'), passes: mean(res[label], 'passes'),
      incidents: mean(res[label], 'incidents'), raceS: mean(res[label], 'raceS') });
    saved[key] = { car, n, rep: event.rep, ladder: sum('ladder'), full: sum('full'),
      rep20: sum('rep20') };
    console.log(key, JSON.stringify(saved[key]));
    writeFileSync(OUT, JSON.stringify(saved, null, 1));
  }
}
