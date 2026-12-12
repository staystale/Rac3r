// _patchsum.mjs - per file of _patchgrip.mjs runs: over every patch run, the mean lap-1 time
// change vs the same seed without a patch, the mean window min-speed change, the seconds off and
// the spins, by place and length. node tools/scratch/_patchsum.mjs <runs.jsonl>...
import { readFileSync } from 'node:fs';
for (const file of process.argv.slice(2)) {
  const runs = readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const base = new Map();
  for (const r of runs) if (r.kind === 'none') base.set(r.lv + r.place + r.seed, r);
  const groups = new Map();
  for (const r of runs) {
    if (r.kind === 'none' || ['wet'].includes(r.kind)) continue;
    const ref = base.get(r.lv + r.place + r.seed), lap = r.laps[0];
    if (!ref || !lap) continue;
    const key = `${r.place}/${r.len}`, g = groups.get(key) ?? { n: 0, dLap: 0, dMin: 0, off: 0, spins: 0 };
    g.n++; g.dLap += lap.lapS - ref.laps[0].lapS; g.dMin += lap.vMin - ref.laps[0].vMin; g.off += lap.off; g.spins += lap.spins;
    groups.set(key, g);
  }
  console.log(file.split('/').pop());
  for (const [key, g] of groups) console.log(`  ${key.padEnd(12)} dLap ${(g.dLap / g.n).toFixed(2).padStart(6)}  dMin ${(g.dMin / g.n).toFixed(1).padStart(6)}  off/run ${(g.off / g.n).toFixed(1).padStart(5)}  spins ${g.spins}`);
}
