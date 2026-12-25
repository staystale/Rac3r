// n25-drift-table.mjs - the drift event's solo qualifying AI runs on any drift level, one table:
// LEVEL=ebisoo NOPROFILE=1 SEEDS=3,5,7 DIFFS=0,2,4 COUNT=8 [FIELD=0 CAR=id] [LEVELS='[8,8,8,8,8]']
// node tools/scratch/n25-drift-table.mjs
// NOPROFILE=1 strips the recorded driving profile, so a level is judged the way a new track (with no
// profile) is. FIELD=0 CAR=id runs that car for every AI at its stock row; with LEVELS the car is
// built at those upgrade levels (see the part-2 notes). Prints one JSON row per difficulty.
process.env.DRIFT = '1';
process.env.DRIFTEVENT = '1';
process.env.MOREDRIFT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { levelMods, faultMods, rallyLevels } = await import('../../src/carlevels.ts');
const { levelSpecOf } = await import('../../src/levelspec.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRunFor } = await import('../../src/game/driftsim.ts');
const levelId = process.env.LEVEL || 'ebisoo';
L.setLevel(levelId);
L.clearWear();
if (process.env.NOPROFILE === '1') {
  delete L.LEVEL.drift.profile;
  delete L.LEVEL.drift.mistakes;
}
// (Math.random seeded per cell: a rerun is the same table)
let rngState = 1;
Math.random = () => {
  rngState = (rngState * 48271) % 2147483647;
  return rngState / 2147483647;
};
const count = Number(process.env.COUNT ?? 8);
const seeds = (process.env.SEEDS || '3,5,7').split(',').map(Number);
const diffs = (process.env.DIFFS || '0,2,4').split(',').map(Number);
game.car = makeCar(process.env.CAR || 'drift-s13');
// ONE=1: every AI drives CAR (RACE=1: at its race version's levels, as a garage build would be)
function oneCar() {
  const car = makeCar(process.env.CAR);
  if (process.env.RACE === '1') {
    const race = rallyLevels(process.env.CAR);
    if (!race) throw new Error(process.env.CAR + ' has no race version');
    Object.assign(car.mods, levelMods(process.env.CAR, race), faultMods(race));
    Object.assign(car.spec, levelSpecOf(process.env.CAR, race));
    car.levels = race;
  }
  return { car };
}
for (const diff of diffs) {
  const tot = { runs: 0, finished: 0, spin: 0, off: 0, stop: 0, other: 0, pts: 0, ptsFin: 0,
    where: {}, share: 0, angleDeg: 0, angleN: 0, spinS: 0, lapS: 0, ang: 0, line: 0, style: 0, ded: 0 };
  for (const seed of seeds) {
    L.clearWear();
    rngState = seed * 1009 + diff * 31 + 7;
    for (let i = 0; i < count; i++) {
      const { car } = process.env.ONE === '1' ? oneCar() : dealtCar(i, count, seed);
      const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, i, count, seed)),
        inGate: false };
      for (let pass = 0; pass < 2; pass++) {
        const aiRun = startAiRun(entry, pass);
        while (!aiRun.run.end) stepAiRunFor(aiRun, 0);
        const run = aiRun.run, why = run.end, judge = run.score.judge;
        tot.runs++;
        tot[why in tot ? why : 'other']++;
        if (why !== 'finished') {
          const bucket = Math.floor(aiRun.read.along / 50) * 50;
          tot.where[bucket] = (tot.where[bucket] || 0) + 1;
        }
        tot.pts += run.points;
        tot.share += judge.slideS / Math.max(1, judge.timeS);
        let slide = 0, sum = 0;
        for (const zone of judge.zones) {
          slide += zone.slideS;
          sum += zone.angleSum;
        }
        if (slide > 0) {
          tot.angleDeg += sum / slide * 180 / Math.PI;
          tot.angleN++;
        }
        if (why === 'finished') {
          tot.ptsFin += run.points;
          tot.lapS += run.t;
          if (run.split) {
            tot.ang += run.split.angle;
            tot.line += run.split.line;
            tot.style += run.split.style;
            tot.ded += run.split.deduct;
          }
        }
        tot.spinS += run.spinS;
      }
    }
  }
  const fin = Math.max(1, tot.finished);
  console.log(JSON.stringify({ level: levelId, car: process.env.ONE === '1' ? process.env.CAR + (process.env.RACE === '1' ? ' race' : ' stock') : 'drift field', noProfile: process.env.NOPROFILE === '1', diff,
    runs: tot.runs, finished: tot.finished, spin: tot.spin, off: tot.off, stop: tot.stop,
    meanPtsAll: +(tot.pts / tot.runs).toFixed(1), meanPtsFin: +(tot.ptsFin / fin).toFixed(1),
    driftSharePct: +(tot.share / tot.runs * 100).toFixed(1),
    meanAngleDegInZones: +(tot.angleDeg / Math.max(1, tot.angleN)).toFixed(1),
    anglePtsFin: +(tot.ang / fin).toFixed(1), linePtsFin: +(tot.line / fin).toFixed(1),
    styleFin: +(tot.style / fin).toFixed(1), deductFin: +(tot.ded / fin).toFixed(1),
    lapSFin: +(tot.lapS / fin).toFixed(1), endedAtLapM: tot.where }));
}
