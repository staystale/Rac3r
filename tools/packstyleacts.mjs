// packstyleacts.mjs - ?packstyle measured by the ACT, seeded (tools/lib/seedmath.mjs, so a run
// repeats): tools/aifieldcheck.mjs per config and seed, then per car-minute of racing: mistakes
// started, attacks started and lost (the target still ahead when the move ended), the sideways gap
// taken when an attack begins, covers (blocks), seconds alongside within half a metre and the room
// left then, contact seconds and side-contact seconds. ALONE=1 runs one car and reports QUICK's
// acts: the braking point (metres before the corner, from the plain run's corners), corner speed
// and the lap. Mean and spread (sd) across seeds. No pass marks.
// CONFIGS="DIRTY:3@1;DIRTY:3@2" (style:strength@step multiplier; "none" the plain pack)
// LEVEL=sst-brands-indy N=6 LAPS=2 RANKMIX=0.85 SEEDS=1,2,3,4,5,6,7,8 PARALLEL=2 node tools/packstyleacts.mjs
import { execFile } from 'node:child_process';
const env = process.env;
const level = env.LEVEL || 'sst-brands-indy', car = env.CAR || 'hatch-rwd';
const isAlone = !!env.ALONE, count = isAlone ? '1' : env.N || '6';
const laps = env.LAPS || '2', diff = env.DIFF || '2', parallel = +(env.PARALLEL || 2);
const seeds = (env.SEEDS || '1,2,3,4,5,6,7,8').split(',');
const configs = (env.CONFIGS || 'none').split(';').filter(Boolean);
const run = (config, seed) => new Promise((done) => {
  const [style, step] = config === 'none' ? ['', '1'] : config.split('@');
  execFile('node', ['--import', './tools/lib/seedmath.mjs', 'tools/aifieldcheck.mjs', level, car,
    diff, count, seed, laps], { maxBuffer: 1e8, env: { ...env, PSTYLE: style,
    STEPK: step || '1', RSEED: seed } }, (error, out) => done({ config, seed, out: out || String(error) }));
});
const jobs = configs.flatMap((config) => seeds.map((seed) => [config, seed]));
const results = [];
for (let at = 0; at < jobs.length; at += parallel) {
  results.push(...await Promise.all(jobs.slice(at, at + parallel).map(([c, s]) => run(c, s))));
}
const mean = (list) => list.reduce((sum, value) => sum + value, 0) / (list.length || 1);
const sd = (list) => Math.sqrt(mean(list.map((value) => (value - mean(list)) ** 2)));
const fmt = (list) => `${mean(list).toFixed(2)} (${sd(list).toFixed(2)})`;
function acts(out) {
  const line = out.split('\n').find((each) => each.startsWith('ACTS '));
  if (!line) return null;
  const { minutes, cars } = JSON.parse(line.slice(5));
  const sum = (key) => cars.reduce((total, each) => total + each[key], 0);
  const gaps = cars.flatMap((each) => each.atkGaps);
  const along = sum('alongT');
  const head = out.split('\n')[0];
  return { mist: sum('mist') / minutes, atk: sum('atkStart') / minutes,
    lost: sum('atkLost') / Math.max(1, sum('atkStart')), gap: gaps.length ? mean(gaps) : NaN,
    cover: sum('covers') / minutes, along: along / minutes, room: along ? sum('room') / along : NaN,
    touch: sum('touchT') / minutes, side: sum('sideT') / minutes,
    hard: +((head.match(/"hit":(\d+)/) || [0, 0])[1]), touchEvents: +(head.match(/in (\d+) events/) || [0, 0])[1],
    playerBill: cars[+(env.PLAYER ?? -1)]?.bill ?? NaN,
    packBill: mean(cars.filter((each, at) => at !== +(env.PLAYER ?? -1)).map((each) => each.bill)),
    finishers: cars.filter((each) => each.done >= +laps).length,
    pass: +(head.match(/PASSES (\d+)/) || [0, 0])[1], lap: mean(cars.map((each) => each.lap)
      .filter((value) => value !== null)) };
}
const byConfig = (config) => results.filter((each) => each.config === config);
console.log(`${level} ${car} diff ${diff} x${count} laps ${laps} RANKMIX ${env.RANKMIX || '-'} seeds ${
  seeds.length} CORNERPACE ${env.CORNERPACE || 0}  (cells: mean (sd across seeds), per car-minute)`);
if (!isAlone && env.FIELD) {
  console.log('config'.padEnd(16) + 'touch events | hard hits | player bill GBP | pack bill GBP (mean a car) | finishers of ' + count);
  for (const config of configs) {
    const rows = byConfig(config).map((each) => acts(each.out)).filter(Boolean);
    const col = (key) => fmt(rows.map((each) => each[key]).filter((value) => isFinite(value)));
    console.log(config.padEnd(16) + ['touchEvents', 'hard', 'playerBill', 'packBill', 'finishers'].map(col).join(' | ') + `  (${rows.length} runs)`);
  }
} else if (!isAlone) {
  console.log('config'.padEnd(16) + 'mist/min | atk/min | lostShare | atkGap m | cover/min | along s/min | room m | touch s/min | side s/min | passes | lap');
  for (const config of configs) {
    const rows = byConfig(config).map((each) => acts(each.out)).filter(Boolean);
    const col = (key) => fmt(rows.map((each) => each[key]).filter((value) => isFinite(value)));
    console.log(config.padEnd(16) + ['mist', 'atk', 'lost', 'gap', 'cover', 'along', 'room', 'touch',
      'side', 'pass', 'lap'].map(col).join(' | ') + `  (${rows.length} runs)`);
  }
} else {
  const profileOf = (out) => JSON.parse((out.split('\n').find((each) => each.startsWith('PROFILE '))
    || 'PROFILE []').slice(8));
  const baseRuns = byConfig(configs[0]).map((each) => profileOf(each.out)).filter((each) => each.length);
  const bins = Math.min(...baseRuns.map((each) => each.length));
  const base = Array.from({ length: bins }, (unused, i) => [mean(baseRuns.map((p) => p[i]?.[0] ?? 0)),
    mean(baseRuns.map((p) => p[i]?.[1] ?? 0))]);
  const corners = [];
  for (let i = 8; i < bins - 8; i++) {
    const near = base.slice(i - 6, i + 7).map((each) => each[0]);
    const wide = base.slice(Math.max(0, i - 20), i + 21).map((each) => each[0]);
    if (base[i][0] === Math.min(...near) && Math.max(...wide) - base[i][0] >= 4
      && (!corners.length || i - corners[corners.length - 1] > 12)) corners.push(i);
  }
  // the braking zone before an apex: the last braked bin within 70 m before it, walked back while
  // braking goes on (a one-bin gap allowed); the distance is from its first bin to the apex
  const brakingOf = (profile, apex) => {
    let end = -1;
    for (let j = apex; j > apex - 14 && j >= 0; j--) if ((profile[j]?.[1] ?? 0) >= 0.3) { end = j; break; }
    if (end < 0) return 0;
    let start = end;
    for (let j = end; j >= 0; j--) {
      if ((profile[j]?.[1] ?? 0) >= 0.3) start = j; else if (start - j > 1) break;
    }
    return (apex - start) * 5;
  };
  console.log(`corners found in the plain run (apex m): ${corners.map((each) => each * 5).join(', ')}`);
  console.log('config'.padEnd(16) + 'braking point m before apex (mean over braked corners) | corner speed m/s | lap s');
  const braked = corners.filter((apex) => brakingOf(base, apex) > 0);
  for (const config of configs) {
    const runs = byConfig(config).map((each) => ({ p: profileOf(each.out), lap: acts(each.out)?.lap }))
      .filter((each) => each.p.length);
    const point = runs.map((run) => mean(braked.map((apex) => brakingOf(run.p, apex))));
    const speed = runs.map((run) => mean(corners.map((apex) => Math.min(
      ...run.p.slice(apex - 2, apex + 3).map((each) => each[0])))));
    console.log(config.padEnd(16) + `${fmt(point)} | ${fmt(speed)} | ${fmt(runs.map((run) => run.lap)
      .filter((value) => isFinite(value)))}  (${runs.length} runs, ${braked.length} braked corners of ${corners.length})`);
  }
}
