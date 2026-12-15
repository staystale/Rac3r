// cy-sweep.mjs - cy-qsall for several GAINS settings in turn (the PC has no sh): the last DIFFS lines of each.
// node tools/scratch/cy-sweep.mjs <set>   (env as cy-qsall: SEEDS, DIFFS, the field switches)
import { spawnSync } from 'node:child_process';
const SETS = {
  r5: [{}, { aimMap: 1 }, { planA: 6.4 }, { planA: 8 }, { gearReq: 1 }, { aimMap: 1, gearReq: 1 }, { planA: 6.4, aimMap: 1 }, { planA: 8, aimMap: 1, gearReq: 1 }],
  r5b: [{ gearReq: 1 }, { aimMap: 1, sVfrom: 6, sVfull: 9, sMin: 0.6 }, { aimMap: 1, sAfull: 9, sAzero: 14, sMin: 0.6 },
    { aimMap: 1, sVfrom: 6, sVfull: 9, sAfull: 9, sAzero: 14, sMin: 0.6 },
    { aimMap: 1, sVfrom: 6, sVfull: 9, sAfull: 9, sAzero: 14, sMin: 0.6, gearReq: 1 }],
  combo: [{ thr0: 0.7, kd: 0.6 }, { thr0: 0.6, kd: 0.4 }, { thr0: 0.7, kd: 0.3 }, { kd: 0.6 }],
  angle: [{}, { feintS: 0.3 }, { powerOver: 1.5 }, { hbPull: 0 }, { thr0: 0.277 }, { thr0: 0.7 },
    { initMax: 1.0, initLock: 0.69 }, { kd: 0.6 }],
};
for (const g of SETS[process.argv[2]] ?? [{}]) {
  const run = spawnSync('node', ['tools/scratch/cy-qsall.mjs'], { env: { ...process.env, G: JSON.stringify(g) }, encoding: 'utf8' });
  const lines = run.stdout.trim().split('\n'), n = (process.env.DIFFS ?? '0,1,2,3,4').split(',').length;
  console.log('G=' + JSON.stringify(g)); console.log(lines.slice(-n).join('\n'));
}
