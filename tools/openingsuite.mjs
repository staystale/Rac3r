// openingsuite.mjs - the race's OPENING over circuits, field sizes, slider stops and seeds, in
// parallel: runs tools/aifieldcheck.mjs OPENING=1 and prints, per set-up, the first lap up to the
// exit of the second real corner (incidents by zone, time lost to a clear run, places moved,
// damage) and per rank. The switches of the child runs come from this process's environment.
// TRACE=1 prints, per set-up, the road leavings by cause and zone and each roll. CARS=a,b LIMITS=10,10,10,10 ROLLS=1 TRACE=1 as tools/aifieldcheck.mjs (race limits, rolls, traces)
// TRACKS=snotterton-100,thruston COUNTS=7,20 STOPS=0,5,10 SEEDS=1,2,3 DIFF=4 CAR=hatch-rwd LAPS=1
//   [OUT=file.json] [PAR=4] node tools/openingsuite.mjs
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { rankAt } from '../src/story/ranks.ts';

const list = (name, fallback) => (process.env[name] || fallback).split(',');
const TRACKS = list('TRACKS', 'snotterton-100'), COUNTS = list('COUNTS', '7'), STOPS = list('STOPS', '5');
const SEEDS = list('SEEDS', '1,2,3'), DIFFS = list('DIFF', '4'), CAR = process.env.CAR || 'hatch-rwd';
const LAPS = process.env.LAPS || '1', PAR = +(process.env.PAR || 4);
const jobs = [];
for (const diff of DIFFS) for (const track of TRACKS) for (const count of COUNTS) {
  for (const stop of STOPS) {
    for (const seed of SEEDS) jobs.push({ track, count: +count, stop: +stop, seed: +seed, diff });
  }
}

const traces = [];
const runOne = (job) => new Promise((resolve) => {
  const env = { ...process.env, RSEED: String(job.seed), OPENING: '1', GRID: 'new', DMG: '1', RANKSTOP: String(job.stop),
    UNTIL: process.env.UNTIL || (LAPS === '1' ? 'lead1' : '') };
  if (process.env.RANKMIX) delete env.RANKSTOP;
  execFile('node', ['--import', './tools/lib/seedmath.mjs', 'tools/aifieldcheck.mjs', job.track, CAR, job.diff, String(job.count),
    String(job.seed), LAPS], { env, maxBuffer: 1e8 }, (error, out) => {
    const text = (out || '').split('\n').find((each) => each.startsWith('OPEN '));
    // (TRACE=1: the runs' TRACE lines, kept for the summary at the end)
    for (const each of (out || '').split('\n').filter((row) => row.startsWith('TRACE '))) {
      const [, kind, json] = each.match(/^TRACE (\w+) (.*)$/);
      traces.push({ job, kind, ...JSON.parse(json) });
    }
    const passes = /PASSES (\d+)/.exec(out || '');
    resolve({ job, passes: passes ? +passes[1] : NaN, result: text ? JSON.parse(text.slice(5)) : null,
      error: text ? null : String(error).slice(0, 300) });
  });
});

const sum = (array) => array.reduce((a, b) => a + b, 0);
const mean = (array) => (array.length ? sum(array) / array.length : NaN);
const fix = (value, digits = 1) => (Number.isFinite(value) ? value.toFixed(digits) : '-');
const zones = (row, key) => sum(row[key].slice(0, 3));
const RANKS = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
const lostOf = (row) => (row.x2 != null && row.solo != null ? row.x2 - row.solo : NaN);
// places each car moved against its grid place, by an order of car indexes (first = leader)
const movesOf = (order) => order.map((car, place) => place - car);

/** One run's numbers: the opening's totals and each car's row with its rank. */
function digest({ job, result, passes }) {
  const { rows, exitOrder, x2Order, lead1Order, drive, points, pairs } = result;
  const cars = rows.map((row, index) => ({ index, rank: rankAt(points[index]), row }));
  const endMoves = lead1Order ? movesOf(lead1Order) : [];
  const upDown = pairs.filter((pair) => RANKS.indexOf(cars[pair.rear].rank)
    > RANKS.indexOf(cars[pair.front].rank));
  const into = (high, low) => pairs.filter((pair) => cars[pair.rear].rank === high
    && cars[pair.front].rank === low).length;
  const arrivals = rows.map((row) => row.x2).filter((time) => time != null);
  return { job, passes, spread: Math.max(...arrivals) - Math.min(...arrivals), cars, drive, corners: result.corners, exitDist: result.exitDist,
    touch: sum(rows.map((row) => zones(row, 'touch'))) / 2, hit: sum(rows.map((row) => zones(row, 'hit'))) / 2,
    spin: sum(rows.map((row) => zones(row, 'spin'))), off: sum(rows.map((row) => zones(row, 'off'))),
    reset: sum(rows.map((row) => zones(row, 'reset'))), roll: sum(rows.map((row) => zones(row, 'roll'))), stopped: sum(rows.map((row) => row.stopped)),
    dmg: sum(rows.map((row) => row.dmg)),
    hitZone: [0, 1, 2].map((zone) => sum(rows.map((row) => row.hit[zone])) / 2),
    touchZone: [0, 1, 2].map((zone) => sum(rows.map((row) => row.touch[zone])) / 2),
    lost: cars.map(({ row }) => lostOf(row)),
    changed1: movesOf(exitOrder).filter((move) => move !== 0).length,
    changed2: movesOf(x2Order).filter((move) => move !== 0).length,
    changedEnd: endMoves.filter((move) => move !== 0).length,
    gainEnd: sum(endMoves.filter((move) => move < 0).map((move) => -move)),
    betterIntoWorse: upDown.length, expertIntoSemi: into('EXPERT', 'SEMI-PRO'),
    veteranIntoSemi: into('VETERAN', 'SEMI-PRO'), proIntoSemi: into('PRO', 'SEMI-PRO'),
    driveMs: result.driveMs, wallS: result.wallS };
}

/** The table line of a set-up: mean per race and the spread (min..max) over its seeds. */
function line(label, digests) {
  const per = (pick) => digests.map(pick);
  const cell = (values) => `${fix(mean(values))} (${fix(Math.min(...values), 0)}..${fix(Math.max(...values), 0)})`;
  const clean = digests.filter((one) => one.touch + one.spin + one.off + one.reset + one.stopped === 0)
    .length;
  return `${label.padEnd(30)} n${String(digests.length).padStart(2)} | touch ${cell(per((one) => one.touch))}`
    + ` | big hit ${cell(per((one) => one.hit))} | spin ${cell(per((one) => one.spin))}`
    + ` | off ${cell(per((one) => one.off))} | reset ${cell(per((one) => one.reset))} | roll ${cell(per((one) => one.roll))}`
    + ` | stopped ${cell(per((one) => one.stopped))} | clean ${clean} | dmg ${fix(mean(per((one) => one.dmg)), 0)}`
    + ` | lost s ${fix(mean(per((one) => mean(one.lost.filter(Number.isFinite)))), 2)}`
    + ` | places moved @c1 ${fix(mean(per((one) => one.changed1)))} @lap1 ${fix(mean(per((one) => one.changedEnd)))}`
    + ` gained@lap1 ${fix(mean(per((one) => one.gainEnd)))}`
    + ` | rear-higher-rank touches ${fix(mean(per((one) => one.betterIntoWorse)), 2)}`
    + ` (expert>semi ${fix(mean(per((one) => one.expertIntoSemi)), 2)}, vet>semi`
    + ` ${fix(mean(per((one) => one.veteranIntoSemi)), 2)}, pro>semi`
    + ` ${fix(mean(per((one) => one.proIntoSemi)), 2)})`;
}

/** Per rank over a set-up's runs: cars, time lost, incidents per car, laps. */
function perRank(digests) {
  const out = [];
  for (const rank of RANKS) {
    const cars = digests.flatMap((one) => one.cars.map((car) => ({ ...car,
      drive: one.drive[car.index] }))).filter((car) => car.rank === rank);
    if (!cars.length) continue;
    const lost = cars.map(({ row }) => lostOf(row)).filter(Number.isFinite);
    const bad = cars.map(({ row }) => zones(row, 'spin') + zones(row, 'off') + zones(row, 'reset'));
    const best = cars.map(({ drive }) => Math.min(...drive.laps)).filter(Number.isFinite);
    const lapMean = cars.map(({ drive }) => mean(drive.laps)).filter(Number.isFinite);
    const care = cars.filter(({ row }) => row.care.n > 0);
    const careText = care.length ? ` | care ${care.length}/${cars.length} from ${fix(mean(care.map(({ row }) => row.care.from)), 0)} to ${fix(mean(care.map(({ row }) => row.care.to)), 0)} m, back ${fix(mean(care.map(({ row }) => row.care.backSum / row.care.n)), 2)} peak ${fix(mean(care.map(({ row }) => row.care.peak)), 2)} aware ${fix(mean(care.map(({ row }) => row.care.awareSum / row.care.n)), 2)}, saw ${cars.filter(({ row }) => row.saw).length}` : ' | care none';
    const wins = cars.filter(({ row }) => row.win);
    const winText = wins.length ? ` | window ends ${fix(mean(wins.map(({ row }) => row.win.oneEnd)), 0)} / ${fix(mean(wins.map(({ row }) => row.win.twoEnd)), 0)} m from the grid slot` : '';
    const gaps = cars.filter(({ row }) => row.gapN > 0);
    const gapText = ` | gap ahead mean ${fix(mean(gaps.map(({ row }) => row.gapSum / row.gapN)), 2)} min ${fix(mean(gaps.map(({ row }) => row.gapMin)), 2)} m, beside min ${fix(mean(cars.map(({ row }) => row.sideMin)), 2)} m, attacks ${fix(mean(cars.map(({ row }) => row.atk)), 2)}`;
    out.push(`    ${rank.padEnd(8)} cars ${String(cars.length).padStart(3)} | lost s ${fix(mean(lost), 2)}`
      + ` | spin+off+reset per car ${fix(mean(bad), 2)}`
      + ` | touches per car ${fix(mean(cars.map(({ row }) => zones(row, 'touch'))), 2)}`
      + careText + winText + gapText + (best.length ? ` | best lap ${fix(mean(best), 2)} mean lap ${fix(mean(lapMean), 2)}` : ''));
  }
  return out.join('\n');
}

/** TRACE=1: the road leavings by zone and cause (per race), the first car of each, and the rolls. */
function printTraces(list, runs) {
  const first = runs[0], zone = (prog) => (prog < first.corners[0].start ? 'runup' : prog < first.corners[0].end ? 'c1'
    : prog < first.exitDist ? 'c1-c2' : 'later');
  const races = runs.length, table = {};
  for (const one of list.filter((each) => each.kind === 'OFF')) {
    const key = zone(one.prog) + ' ' + one.cause;
    table[key] = (table[key] || 0) + 1;
  }
  console.log('ROAD LEAVINGS per race (all, >0.5 m past the edge, to 40 s) by zone and cause: '
    + Object.entries(table).sort().map(([key, count]) => key + ' ' + fix(count / races, 2)).join(' | '));
  // (each leaving by what was true in the 1.6 s before it: touched, a car close ahead, 3 m or more
  // from its line, 2 m/s or more over its plan; the rows give the rest)
  const offs = list.filter((each) => each.kind === 'OFF' && each.prog >= first.corners[0].start
    && each.prog < first.exitDist);
  const flag = (one) => [one.touchAgo < 1.5 || one.hitAgo < 1.5 ? 'touched' : '',
    one.row.some((row) => row.ahead < 12) ? 'carAhead' : '', one.lineMax > 3 ? 'offLine' : '',
    one.tooFast > 2 ? 'overPlan' : '', one.row.some((row) => row.atk) ? 'attacking' : '',
    one.row.some((row) => row.cover) ? 'covering' : '',
    one.row.some((row) => Math.abs(row.dodge) > 1) ? 'dodging' : ''].filter(Boolean).join('+') || 'none';
  const combos = {};
  for (const one of offs) combos[flag(one)] = (combos[flag(one)] || 0) + 1;
  console.log('LEAVINGS c1..c2 exit ' + offs.length + ' in ' + races + ' races, by what was true: '
    + Object.entries(combos).sort((a, b) => b[1] - a[1]).map(([key, count]) => key + ' ' + count).join(' | '));
  const seeds = [...new Set(runs.map((one) => one.job.seed))].sort((a, b) => a - b);
  console.log('  per seed: ' + seeds.map((seed) => seed + ':' + offs.filter((one) => one.job.seed === seed).length).join(' '));
  const overs = offs.filter((one) => one.tooFast > 2);
  if (overs.length) {
    const brakeAtOver = overs.map((one) => one.row.reduce((best, row) => (row.v - row.vPlan
      > best.v - best.vPlan ? row : best)).brake);
    console.log('  over the plan: ' + overs.length + ', mean worst excess ' + fix(mean(overs.map((one) => one.tooFast)))
      + ' m/s, mean brake pedal then ' + fix(mean(brakeAtOver), 2) + ', mean planned grip x ' + fix(mean(overs.map((one) => one.planGrip)), 2)
      + ', tyre grip ' + fix(mean(overs.map((one) => one.grip)), 3));
  }
  if (process.env.TRACELIST) for (const one of offs) console.log('  ' + [one.job.seed, one.car, 'pt ' + one.point, 't ' + one.t, 'p ' + one.prog, flag(one), 'touch ' + one.touchAgo, 'v ' + one.v, 'plan ' + one.vPlan, 'over ' + one.tooFast, 'line ' + one.lineMax, 'back ' + one.back, 'aw ' + one.aware, 'grip ' + one.grip, 'pg ' + fix(one.planGrip, 2)].join(' | '));
  // TRACEROWS=n: the last 1.6 s of the first n leavings that were over their plan (every 0.1 s: speed, plan, brake, lock, slips)
  for (const one of offs.filter((each) => flag(each).includes('overPlan')).slice(0, +(process.env.TRACEROWS || 0))) {
    console.log('  EVENT ' + [one.job.seed, one.car, 't ' + one.t, flag(one)].join(' | '));
    for (const row of one.full || one.row) console.log('    ' + JSON.stringify(row));
  }
  const rolls = list.filter((each) => each.kind === 'ROLL');
  console.log('ROLLS ' + rolls.length + ' in ' + races + ' races');
  for (const roll of rolls) console.log('  ' + JSON.stringify({ ...roll, job: roll.job.seed }));
}
/** TRACE=1: one row a seed - leavings c1..c2 exit, touches, big hits, spins, put-backs, cars stood,
 * passes held 3 s after 12 s (the whole lap's run), and the s between the first and last car at corner 2's exit. */
function printPerSeed(list, runs) {
  for (const one of runs) {
    const leavings = list.filter((each) => each.kind === 'OFF' && each.job.seed === one.job.seed
      && each.prog >= one.corners[0].start && each.prog < one.exitDist).length;
    console.log('PERSEED ' + [one.job.seed, leavings, one.touch, one.hit, one.spin, one.reset,
      one.stopped, one.passes, fix(one.spread, 1)].join(' '));
  }
}
const done = [];
for (let at = 0; at < jobs.length; at += PAR) {
  done.push(...await Promise.all(jobs.slice(at, at + PAR).map(runOne)));
}
for (const one of done.filter((each) => !each.result)) console.log('FAILED', JSON.stringify(one.job), one.error);
const digests = done.filter((one) => one.result).map(digest);
if (process.env.DEBUGWIN) for (const one of done.filter((each) => each.result).slice(0, 1)) {
  for (const row of one.result.rows) console.log(`WIN slot ${row.place} first ${row.first} i0 ${row.i0} win ${JSON.stringify(row.win)} care ${row.care.from?.toFixed(0)}..${row.care.to?.toFixed(0)}`);
}
const groups = new Map();
for (const one of digests) {
  const key = `${one.job.track} d${one.job.diff} n${one.job.count} stop ${one.job.stop}`;
  groups.set(key, [...(groups.get(key) || []), one]);
}
const flags = ['CAREERRAMP', 'CORNERPACE', 'LOWSTAY', 'RANKSLIDER', 'FIRSTCORNER']
  .filter((name) => process.env[name]).join(' ');
console.log(`flags: ${flags} car ${CAR} laps ${LAPS}`);
for (const [key, group] of groups) {
  const first = group[0];
  console.log(`${key}: corners (m from line) ${first.corners.map((each) => `${each.start.toFixed(0)}-${each.end.toFixed(0)} turn ${(each.turn * 57.3).toFixed(0)}deg`).join(', ')}; window ends ${first.exitDist.toFixed(0)} m`);
  console.log(line(key, group));
  const zoneMean = (pick) => [0, 1, 2].map((zone) => fix(mean(group.map((one) => pick(one)[zone])), 2)).join(' / ');
  console.log(`    zones (run-up / corner 1 / to corner 2 exit) per race: touches ${zoneMean((one) => one.touchZone)}, big hits ${zoneMean((one) => one.hitZone)}; drive ms ${fix(mean(group.map((one) => one.driveMs)), 0)}, loop s ${fix(mean(group.map((one) => one.wallS)), 1)}`);
  console.log(perRank(group));
}
if (process.env.TRACE) printTraces(traces, digests);
if (process.env.TRACE) printPerSeed(traces, digests);
const all = [...groups.values()].flat();
console.log(line('ALL', all));
console.log(perRank(all));
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(digests));
