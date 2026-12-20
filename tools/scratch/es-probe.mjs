// es-probe.mjs - the racing line of a Dakar stage between two distances: radius, corner id, the line's offset, the speed plan of a
// car (rally-4x4, pace 1) and the line choice of a few seeds. DAKAR=1 STAGE=dakar-1 FROM=2900 TO=3700 node tools/scratch/es-probe.mjs
process.env.DAKAR = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { racingLine, profileOf } = await import('../../src/ai/line.ts');
const { lineChoiceOf } = await import('../../src/ai/linechoice.ts');
const { makeCar } = await import('../../src/vehicle.ts');
setLevel(process.env.STAGE || 'dakar-1');
const level = world.LEVEL, line = racingLine(level), spec = makeCar('rally-4x4').spec;
const prof = profileOf(line, spec, undefined, 0.7, 1);
const from = +(process.env.FROM || 2900), to = +(process.env.TO || 3700), step = +(process.env.STEP || 20);
const choices = [1, 2, 3, 4].map((seed) => lineChoiceOf(level, line, seed * 99991, 0.7));
console.log('hw', line.hw, 'sp', line.sp, 'n', line.n);
let next = from;
for (let i = 0; i < line.n; i++) {
  const p = line.pts[i];
  if (p.dist < next || p.dist > to) continue;
  next = p.dist + step;
  console.log(String(Math.round(p.dist)).padStart(5), 'R', String(Math.round(p.R)).padStart(5), 'turn', String(Math.sign(p.turn || 0)).padStart(2), 'cid', String(line.cid[i]).padStart(3), 'off', p.off.toFixed(1).padStart(5), 'plan', (prof ? prof[i] : 0).toFixed(0).padStart(3), 'choice', choices.map((c) => c(i).toFixed(1).padStart(5)).join(' '));
}
process.exit(0);
