// cv-qualsim.mjs - the drift event's simulated AI runs in node (?driftevent, docs/specs/drift.md
// section 8): COUNT AI at difficulty DIFF run their two solo runs of Ebisoo through game/driftsim.ts.
// DRIFT=1 DRIFTEVENT=1 COUNT=8 DIFF=2 CAR=drift-s13 SEED=3 RULES='{"offM":3}' node tools/scratch/cv-qualsim.mjs
// One line per AI (the runs: points, why it ended, s; worst edge m, longest spin s), then the totals.
process.env.DRIFT = '1';
process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRunFor } = await import('../../src/game/driftsim.ts');
const { RULES } = await import('../../src/ai/driftRun.ts');
Object.assign(RULES, JSON.parse(process.env.RULES || '{}'));
const { GAINS } = await import('../../src/ai/driftControl.ts');
Object.assign(GAINS, JSON.parse(process.env.G || '{}'));
L.setLevel(process.env.LEVEL || 'ebisoo'); L.clearWear();
if (process.env.ANGLE) L.LEVEL.drift.angle = Number(process.env.ANGLE);
const count = Number(process.env.COUNT ?? 8), diff = Number(process.env.DIFF ?? 2);
const seed = Number(process.env.SEED ?? 3);
game.car = makeCar(process.env.CAR || 'drift-s13');
const rows = [], tally = { finished: 0, spin: 0, off: 0, stop: 0, other: 0 };
const t0 = performance.now();
let steps = 0;
for (let i = 0; i < count; i++) {
  const { id: carId, car } = dealtCar(i, count, seed);
  const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, i, count, seed)), inGate: false };
  const row = { ai: i, car: carId, skill: +entry.drv.traits.skill.toFixed(2), runs: [] };
  for (let pass = 0; pass < 2; pass++) {
    const aiRun = startAiRun(entry, pass);
    let worstEdge = -99, spinNow = 0, worstSpin = 0;
    while (!aiRun.run.end) {
      stepAiRunFor(aiRun, 0);
      worstEdge = Math.max(worstEdge, aiRun.read.edgeM);
      worstSpin = Math.max(worstSpin, aiRun.run.spinS);
    }
    const why = aiRun.run.end;
    tally[why in tally ? why : 'other']++;
    row.runs.push(`${aiRun.run.points} ${why} ${aiRun.run.t.toFixed(1)}s edge${worstEdge.toFixed(1)} spin${worstSpin.toFixed(1)} at${Math.round(aiRun.read.along)} drift${(aiRun.run.score.judge.slideS / Math.max(1, aiRun.run.score.judge.timeS)).toFixed(2)}${aiRun.run.split ? ` L${aiRun.run.split.line} A${aiRun.run.split.angle} S${aiRun.run.split.style} D${aiRun.run.split.deduct} (st${aiRun.run.score.judge.zones.filter((zz) => zz.straight).length} mk${aiRun.run.score.judge.zones.filter((zz) => zz.marker).length} sw${aiRun.run.score.judge.swings} off${aiRun.run.score.judge.offS.toFixed(1)})` : ""}`);
    steps += Math.round(aiRun.run.t * 120);
  }
  rows.push(row);
}
const ms = performance.now() - t0;
for (const row of rows) console.log(JSON.stringify(row));
console.log(JSON.stringify({ count, diff, tally, steps, ms: Math.round(ms), usPerStep: +(ms * 1000 / steps).toFixed(1) }));
