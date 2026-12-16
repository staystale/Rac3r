// do_sweep.mjs (worker DO): configs x cases through do_run.mjs, one process at a time, aggregated.
//   node do_sweep.mjs "<label>:<ENV=v,ENV=v>" ...   (env DOCASES="lv car wx;lv car wx", DODIFFS, DOSEEDS)
// per case: mean time s, off-road s, hairpin-section s (sum), spins, puts over the runs, solo.
import { spawnSync } from 'node:child_process';
const CASES = (process.env.DOCASES || 'turini-2 rally-4x4 dry;turini-1 rally-4x4 snow;killder rally-4x4 dry;nitrousnook rx-super dry;fafe rally-4x4 dry').split(';').map((c) => c.split(' '));
const DIFFS = process.env.DODIFFS || '0,4', SEEDS = process.env.DOSEEDS || '1,2';
for (const cfg of process.argv.slice(2)) {
  const [label, envs = ''] = cfg.split(':'), env = { ...process.env };
  for (const kv of envs.split(',').filter(Boolean)) { const [k, v] = kv.split('='); env[k] = v; }
  const out = [];
  for (const [lv, car, wx] of CASES) {
    const r = spawnSync(process.execPath, ['tools/scratch/aitune/do_run.mjs', lv, car, wx, SEEDS, '1'],
      { env: { ...env, CKDIFFS: DIFFS, CKMODES: 'solo', CKOUT: process.env.DOOUT || 'C:/Users/Admin/AppData/Local/Temp/claude/s/003456426766/scratchpad/do-sw' }, encoding: 'utf8', maxBuffer: 1 << 28 });
    const rows = r.stdout.split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l));
    const sum = (f) => rows.reduce((a, x) => a + f(x), 0), n = rows.length || 1;
    const hp = (x) => x.hairpins.filter(Boolean);
    out.push(`${lv.slice(0, 8)} t${(sum((x) => x.time ?? 999) / n).toFixed(1)} off${(sum((x) => x.offS) / n).toFixed(1)} hp${(sum((x) => hp(x).reduce((a, h) => a + h.sec, 0)) / n).toFixed(1)} sp${sum((x) => x.spins + hp(x).reduce((a, h) => a + h.spins, 0) * 0)} pb${sum((x) => x.puts)} fin${rows.filter((x) => x.fin).length}/${rows.length}`);
  }
  console.log(label.padEnd(14), out.join(' | '));
}
