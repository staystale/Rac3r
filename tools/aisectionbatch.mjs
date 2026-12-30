// aisectionbatch.mjs - many aifieldcheck runs in ONE process (the level and the modules built once): the section runs of
// tools/aisectioncheck.mjs. Each job is { argv: [level, car, d, n, seed, laps], env: {SWITCH: value} }; the output lines of
// each run are written, as one JSON line, to stdout: { job, lines }.
// node --import ./tools/lib/linkflags.mjs tools/aisectionbatch.mjs <jobs.json>      (LINK=... as for aifieldcheck)
// A run in here is the same as a run alone (tools/aisectioncheck.mjs --check compares them).
import { readFileSync } from 'node:fs';
import './lib/seedrandom.mjs';

const jobs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
// (the game's switches are read when its modules load: the batch's switches are the first job's, and every job must
// carry the same ones - the files and picks differ, the switches may not)
const FILE_KEYS = new Set(['SECTION_FILE', 'SECTION_PICK', 'SEC_GAP', 'SEC_N']);
const switchesOf = (job) => JSON.stringify(Object.entries(job.env).filter(([key]) => !FILE_KEYS.has(key)).sort());
if (jobs.some((job) => switchesOf(job) !== switchesOf(jobs[0]))) throw new Error('aisectionbatch: the jobs carry different switches: one batch each');
Object.assign(process.env, jobs[0].env);
const weather = await import('../src/world/weather.ts');
const realLog = console.log, baseEnv = { ...process.env };
let count = 0;
for (const job of jobs) {
  const lines = [];
  console.log = (...parts) => lines.push(parts.join(' '));
  for (const key of Object.keys(process.env)) if (!(key in baseEnv)) delete process.env[key];
  Object.assign(process.env, baseEnv, job.env);
  for (const [key, value] of Object.entries(job.env)) if (value === undefined) delete process.env[key];
  process.argv.length = 2;
  process.argv.push(...job.argv);
  // (what a fresh process starts from: the random stream of the run's seed, a dry road)
  globalThis.__rng.set(globalThis.__rng.seedFor(job.argv[4]));
  weather.setRain(0);
  weather.setWetness(0);
  try { await import(`./aifieldcheck.mjs?run=${count++}`); } catch (error) { lines.push('ERROR ' + error.message); }
  console.log = realLog;
  console.log(JSON.stringify({ job: job.id ?? count, lines }));
}
