// aisectioncheck.mjs - a SECTION TEST: a stretch of a circuit (about 300-600 m with run-in and exit) run with the
// cars in the states they really had there, instead of a whole race. Needs one recorded full race per track and
// rank (written the first time, kept in SCRATCH, never in the repo): every time the leader reaches the run-in, every
// car's state (place, speed, tyre temperature and wear, line offset) is saved; a section run puts the cars within
// GAP m behind that leader back as they were and runs them to the exit. Drivers are made as the race made them and
// have no memory of the lap before. Per rank: section time, exit speed, seconds off the road, incidents (WELL OFF,
// SPIN, BIG HIT, RESET, ROLL: aifieldcheck's meanings), contacts, places changed, wall time.
// node tools/aisectioncheck.mjs <level> <from m> <to m> [options]
//   --car id         the cars (default escourt-rs2000z)        --ranks 0,2,4     difficulty ranks (default 2)
//   --seeds 1,2,3    seeds (default 1,2,3)                      --laps 4          lap count of the recorded race (default 4;
//   --link ai|normal the switch set (linkflags.json; default normal)                  laps 2.. give starts, lap 1 is the grid start)
//   --env A=1,B=2    extra switches for the section run (the test); --base A=1 for the comparison run
//   --n 20           cars from the pack (default all within --gap 200 m)
//   --record-env     extra switches for the recorded race too (default none: the record is the plain race); give --tag name
//                    with it so the record keeps its own file (e.g. --record-env LINECUT=1 --tag lc)
// SCRATCH=dir (default Desktop/G/_n64). Prints one line per pass with --detail.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2), positional = [], opt = {};
for (let i = 0; i < args.length; i++) { if (args[i].startsWith('--')) { const key = args[i].slice(2); opt[key] = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : '1'; } else positional.push(args[i]); }
const [level, fromArg, toArg] = positional;
if (!level || !fromArg || !toArg) { console.log('usage: node tools/aisectioncheck.mjs <level> <from m> <to m> [--ranks 0,2,4] [--seeds 1,2,3] [--link ai] [--env LINECUT=1] [--base LINECUT=0] [--n 20] [--gap 200] [--laps 4] [--detail]'); process.exit(1); }
const car = opt.car || 'escourt-rs2000z', ranks = (opt.ranks || '2').split(',').map(Number), seeds = (opt.seeds || '1,2,3').split(',').map(Number);
const laps = +(opt.laps || 4), link = opt.link || 'normal', scratch = process.env.SCRATCH || 'C:/Users/Admin/Desktop/G/_n64';
mkdirSync(scratch, { recursive: true });
const envOf = (text) => Object.fromEntries((text || '').split(text && text.includes('|') ? '|' : ',').filter(Boolean).map((pair) => pair.split('=')));
const common = envOf(opt.common);   // --common "A=1|B=2,3": switches of every run, the recorded races too
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

/** Runs aifieldcheck once with extra switches; returns its lines and the wall seconds. */
function run(extra, lvl, d, fieldN, seed, lapArg) {
  const began = performance.now();
  const out = spawnSync(process.execPath, ['--import', './tools/lib/linkflags.mjs', 'tools/aifieldcheck.mjs', lvl, car, String(d), String(fieldN), String(seed), String(lapArg)],
    { cwd: ROOT, env: { ...process.env, LINK: link, ...extra }, encoding: 'utf8', maxBuffer: 1 << 28 });
  return { lines: (out.stdout || '').split('\n'), wall: (performance.now() - began) / 1000, err: out.stderr };
}
const snapName = (d, seed) => join(scratch, `${level}-${fromArg}-${toArg}-d${d}-s${seed}-${link}-${car}${opt.tag ? '-' + opt.tag : ''}.snap.json`);
const passesOf = (lines) => lines.filter((line) => line.startsWith('SECPASS ')).map((line) => JSON.parse(line.slice(8)));
const groupsOf = (lines) => lines.filter((line) => line.startsWith('SECGROUP ')).map((line) => JSON.parse(line.slice(9)));

/** The recorded race of one rank and seed (made once). */
function record(d, seed) {
  const file = snapName(d, seed);
  if (!existsSync(file) || opt.rerecord) {
    const result = run({ SEC_FROM: fromArg, SEC_TO: toArg, SNAP_FILE: file, ...common, ...envOf(opt['record-env']) }, level, d, 20, seed, laps);
    console.log(`recorded ${file.split('/').pop()} (${result.wall.toFixed(0)} s wall)`);
    writeFileSync(file + '.full.json', JSON.stringify({ wall: result.wall, passes: passesOf(result.lines) }));
  }
  return JSON.parse(readFileSync(file + '.full.json', 'utf8'));
}

const mean = (list) => (list.length ? list.reduce((sum, value) => sum + value, 0) / list.length : NaN);
const sd = (list) => { const m = mean(list); return list.length > 1 ? Math.sqrt(mean(list.map((value) => (value - m) ** 2)) * list.length / (list.length - 1)) : NaN; };

/** Runs every (rank, seed, lap) section with the given switches: all in ONE process (--procs: one process each). */
function sections(extra, label) {
  const rows = [], groups = []; let fullWall = 0;
  const jobs = [];
  for (const d of ranks) for (const seed of seeds) {
    const full = record(d, seed);
    fullWall += full.wall;
    for (let pick = 1; pick < laps; pick++) jobs.push({ id: [d, seed, pick].join('|'), argv: [level, car, String(d), '20', String(seed), String(laps)],
      env: { SECTION_FILE: snapName(d, seed), SECTION_PICK: String(pick), SEC_GAP: opt.gap || '200', ...(opt.n ? { SEC_N: opt.n } : {}), ...common, ...extra } });
  }
  const began = performance.now();
  const results = new Map();
  if (opt.procs) {
    for (const job of jobs) results.set(job.id, run(job.env, level, +job.argv[2], 20, +job.argv[4], laps).lines);
  } else {
    const file = join(scratch, 'jobs-' + process.pid + '.json');
    writeFileSync(file, JSON.stringify(jobs));
    const out = spawnSync(process.execPath, ['--import', './tools/lib/linkflags.mjs', 'tools/aisectionbatch.mjs', file], { cwd: ROOT, env: { ...process.env, LINK: link }, encoding: 'utf8', maxBuffer: 1 << 29 });
    for (const line of (out.stdout || '').split('\n')) if (line.startsWith('{')) { const one = JSON.parse(line); results.set(one.job, one.lines); }
    if (out.stderr && /Error/.test(out.stderr)) console.log(out.stderr.split('\n').slice(0, 4).join('\n'));
  }
  const wall = (performance.now() - began) / 1000;
  for (const job of jobs) {
    const [d, seed, pick] = job.id.split('|').map(Number), lines = results.get(job.id) ?? [];
    for (const pass of passesOf(lines)) rows.push({ ...pass, d, seed, pick });
    for (const group of groupsOf(lines)) groups.push({ ...group, d, seed, pick });
  }
  return { rows, groups, wall, runs: jobs.length, label, fullWall };
}

/** One summary line for a set of passes. */
function summary(label, rows, groups) {
  const per1000 = (key) => (1000 * rows.reduce((sum, pass) => sum + (pass.inc[key] ?? 0), 0) / rows.length).toFixed(0);
  return `${label.padEnd(16)} passes ${String(rows.length).padStart(4)} | time ${mean(rows.map((p) => p.secT)).toFixed(2)} +-${sd(rows.map((p) => p.secT)).toFixed(2)} s | exit ${mean(rows.map((p) => p.vOut)).toFixed(1)} m/s | off ${mean(rows.map((p) => p.offS)).toFixed(2)} s/pass | `
    + `incidents/1000 passes: off ${per1000('off')} spin ${per1000('spin')} hit ${per1000('hit')} reset ${per1000('reset')} roll ${per1000('roll')} | contacts ${mean(rows.map((p) => p.contacts)).toFixed(2)} (big ${mean(rows.map((p) => p.big)).toFixed(3)}) | `
    + `places changed ${groups.length ? mean(groups.map((g) => g.placesChanged / Math.max(1, g.cars))).toFixed(2) : '-'} per car`;
}

function show(result) {
  console.log(`== ${result.label}: ${level} ${fromArg}-${toArg} m, ${car}, link ${link}, seeds ${seeds}, ${result.runs} section runs, wall ${result.wall.toFixed(0)} s (${(result.wall / result.runs).toFixed(1)} s a run)`);
  for (const d of ranks) { const rows = result.rows.filter((r) => r.d === d); if (rows.length) console.log(summary('rank ' + d, rows, result.groups.filter((g) => g.d === d))); }
  const skills = result.rows.map((p) => p.skill).sort((a, b) => a - b), low = skills[Math.floor(skills.length / 3)], high = skills[Math.floor(2 * skills.length / 3)];
  for (const [name, test] of [['drivers top third', (p) => p.skill >= high], ['drivers mid third', (p) => p.skill < high && p.skill >= low], ['drivers low third', (p) => p.skill < low]]) {
    const rows = result.rows.filter(test); if (rows.length) console.log(summary(name, rows, []));
  }
  if (opt.detail) for (const row of result.rows) console.log(JSON.stringify(row));
}

/** The same passes in the recorded full races: the cars the section runs held, at the same lap. */
function fullRows(result) {
  const rows = [], groups = [];
  const wanted = new Set(result.rows.map((p) => [p.d, p.seed, p.pick, p.idx].join('|')));
  for (const d of ranks) for (const seed of seeds) {
    const full = JSON.parse(readFileSync(snapName(d, seed) + '.full.json', 'utf8'));
    for (const pass of full.passes) if (wanted.has([d, seed, pass.n, pass.idx].join('|'))) rows.push({ ...pass, d, seed, pick: pass.n });
  }
  return rows;
}
/** Section against full race: the means, the spread between seeds, and the paired difference. */
function compare(result) {
  const full = fullRows(result);
  console.log(`== the same ${full.length} passes in the full races (wall ${result.fullWall.toFixed(0)} s for ${seeds.length * ranks.length} races of ${laps} laps)`);
  for (const d of ranks) { const rows = full.filter((r) => r.d === d); if (rows.length) console.log(summary('full rank ' + d, rows, [])); }
  const bySeed = (rows) => seeds.map((seed) => mean(rows.filter((r) => r.seed === seed).map((p) => p.secT))).filter(Number.isFinite);
  console.log(`spread of the section time between seeds (sd of the seeds' means): full ${sd(bySeed(full)).toFixed(3)} s, section ${sd(bySeed(result.rows)).toFixed(3)} s`);
  const key = (p) => [p.d, p.seed, p.pick, p.idx].join('|'), fullBy = new Map(full.map((p) => [key(p), p]));
  const diffs = result.rows.map((p) => ({ t: p.secT - fullBy.get(key(p)).secT, v: p.vOut - fullBy.get(key(p)).vOut })).filter((x) => Number.isFinite(x.t));
  console.log(`paired (section minus full, same car, same lap): time ${mean(diffs.map((x) => x.t)).toFixed(3)} s (se ${(sd(diffs.map((x) => x.t)) / Math.sqrt(diffs.length)).toFixed(3)}), exit speed ${mean(diffs.map((x) => x.v)).toFixed(3)} m/s, n ${diffs.length}`);
}

const test = sections(envOf(opt.env), opt.env ? 'test ' + opt.env : 'section');
show(test);
if (opt.compare) compare(test);
if (opt.base !== undefined) {
  const base = sections(envOf(opt.base), 'base ' + opt.base);
  show(base);
  const delta = (key) => (mean(test.rows.map((p) => p[key])) - mean(base.rows.map((p) => p[key]))).toFixed(3);
  console.log(`test minus base: time ${delta('secT')} s, exit speed ${delta('vOut')} m/s, off ${delta('offS')} s/pass, contacts ${delta('contacts')}`);
}
