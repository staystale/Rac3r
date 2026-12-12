// _patchtable.mjs - the table of _patchgrip.mjs runs: per level / place / kind / length, over the
// seeds, lap 1 (the first pass over a fresh patch) and lap 2: the lap time and the window's min
// speed, brake time, peak brake, hardest slowing, seconds off, spins, each as the change from the
// same seed without a patch. node tools/scratch/_patchtable.mjs <runs.jsonl> [<other.jsonl>]
// (two files: the second's numbers are printed beside the first's: before | after)
import { readFileSync, writeFileSync } from 'node:fs';

const read = (file) => readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const mean = (list) => list.reduce((sum, v) => sum + v, 0) / Math.max(1, list.length);

/** Rows by key: the seeds' means of the change from no patch. */
const DNF = { lapS: 400, vMin: 0, vMean: 0, winS: 99, brakeT: 0, brakePeak: 0, hard: 0, off: 99, spins: 0, trace: [] };
function table(allRuns) {
  const runs = allRuns.map((run) => ({ ...run, laps: [run.laps[0] ?? DNF, run.laps[1] ?? DNF] }));
  const base = new Map();
  for (const run of runs) if (run.kind === 'none') base.set(`${run.lv}|${run.place}|${run.seed}`, run);
  const groups = new Map();
  for (const run of runs) {
    if (run.kind === 'none') continue;
    const ref = base.get(`${run.lv}|${run.place}|${run.seed}`);
    if (!ref) continue;
    const key = `${run.lv}|${run.place}|${run.kind}|${run.len}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ run, ref });
  }
  const rows = new Map();
  for (const [key, list] of groups) {
    const lapRow = (lap) => ({
      dLap: mean(list.map(({ run, ref }) => run.laps[lap].lapS - ref.laps[lap].lapS)),
      dMin: mean(list.map(({ run, ref }) => run.laps[lap].vMin - ref.laps[lap].vMin)),
      dTime: mean(list.map(({ run, ref }) => run.laps[lap].winS - ref.laps[lap].winS)),
      brake: mean(list.map(({ run }) => run.laps[lap].brakeT)),
      peak: Math.max(...list.map(({ run }) => run.laps[lap].brakePeak)),
      hard: mean(list.map(({ run }) => run.laps[lap].hard)),
      off: mean(list.map(({ run }) => run.laps[lap].off)),
      spins: list.reduce((sum, { run }) => sum + run.laps[lap].spins, 0),
    });
    rows.set(key, { lap1: lapRow(0), lap2: lapRow(1), n: list.length, list });
  }
  return rows;
}

const f = (v, d = 1) => (v >= 0 ? '+' : '') + v.toFixed(d);
const cell = (r) => `${f(r.dLap)}s min${f(r.dMin)} win${f(r.dTime, 2)} br${r.brake.toFixed(1)}/${r.peak.toFixed(2)} off${r.off.toFixed(1)} sp${r.spins}`;
const [fileA, fileB] = process.argv.slice(2);
const A = table(read(fileA)), B = fileB ? table(read(fileB)) : null;
const lines = [`lap-1 change vs no patch (mean of seeds): dLap, window min speed change (m/s), window time change,`,
  `brake seconds / peak pedal, off seconds, spins (sum)${B ? '   BEFORE  ||  AFTER' : ''}`];
for (const [key, row] of A) {
  const other = B && B.get(key);
  lines.push(`${key.padEnd(30)} ${cell(row.lap1)}${other ? '  ||  ' + cell(other.lap1) : ''}`);
}
console.log(lines.join('\n'));
if (process.env.TRACES) {
  const out = [];
  const spark = (trace) => trace.map((v) => v == null ? ' ' : String.fromCharCode(48 + Math.min(9, Math.round(v / 6)))).join('');
  for (const [key, row] of A) {
    out.push(key);
    out.push('  before ' + spark(row.list[0].run.laps[0].trace));
    const other = B && B.get(key);
    if (other) out.push('  after  ' + spark(other.list[0].run.laps[0].trace));
  }
  writeFileSync(process.env.TRACES, out.join('\n'));
}
