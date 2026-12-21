// fd-cars.mjs - round 4: the Sillystone pole car's first brake (fd-polebrake) for other classes, ?wideline off:
// node tools/scratch/fd-cars.mjs   (CARS=hatch-rwd,f2-rwd,lambo-awd,track-rwd; SEEDS=1,2,3; RAC3R_QUERY for a switch)
import { spawnSync } from 'node:child_process';
for (const car of (process.env.CARS || 'hatch-rwd,f2-rwd,lambo-awd,track-rwd').split(',')) for (const seed of (process.env.SEEDS || '1,2,3').split(',')) {
  const run = () => spawnSync('node', ['tools/scratch/fd-polebrake.mjs'], { env: { ...process.env, CAR: car, SEEDS: seed }, encoding: 'utf8', maxBuffer: 1e8 }).stdout || '';
  let out = run(); if (!/FIRST/.test(out)) out = run();
  console.log(`== ${car} seed ${seed} ` + (out.split('\n').find((l) => /FIRST/.test(l)) || 'no brake / FAILED').trim());
}
process.exit(0);
