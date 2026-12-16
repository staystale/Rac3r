// dj-mistshot.mjs - finds an AI run in which one of the owner's mistake patterns began (KIND=angle|wide|hand, DIFF, SEED)
// and writes its samples and the road for the picture: OUT=file.json node tools/scratch/dj-mistshot.mjs
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { writeFileSync } = await import('node:fs');
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRun } = await import('../../src/game/driftsim.ts');
const { GAINS } = await import('../../src/ai/driftControl.ts');
Object.assign(GAINS, JSON.parse(process.env.G || '{}'));
L.setLevel('ebisoo'); L.clearWear();
const E = process.env, count = 16, diff = Number(E.DIFF ?? 0), seed = Number(E.SEED ?? 3), kind = E.KIND ?? 'angle';
game.car = makeCar('drift-s13');
const sub = L.LEVEL.subtrack;
for (let i = 0; i < count; i++) {
  const { id, car } = dealtCar(i, count, seed);
  const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, i, count, seed)), inGate: false };
  for (let pass = 0; pass < 2; pass++) {
    const aiRun = startAiRun(entry, pass), rows = [];
    let step = 0;
    while (!aiRun.run.end) {
      stepAiRun(aiRun);
      if (step++ % 6 === 0) {
        const c = entry.car, h = c.heading, learn = aiRun.drv.state.drift?.learn;
        rows.push([+aiRun.run.t.toFixed(2), +aiRun.read.along.toFixed(1), +(aiRun.hit.side === 'left' ? aiRun.hit.dist : -aiRun.hit.dist).toFixed(2), +c.x.toFixed(1), +c.y.toFixed(1), +Math.atan2(-c.vx * Math.sin(h) + c.vy * Math.cos(h), Math.max(1, c.vx * Math.cos(h) + c.vy * Math.sin(h))).toFixed(3), +Math.hypot(c.vx, c.vy).toFixed(2), 0, '', learn?.ref.kind ?? '']);
      }
    }
    const learn = aiRun.drv.state.drift?.learn;
    if (learn?.mistake?.kind === kind && learn.mistakeT >= 0 && (E.ANY || aiRun.run.end !== 'finished')) {
      console.log('found AI', i, id, 'pass', pass, 'end', aiRun.run.end, 'mistake at', learn.mistake.s, 'began t', learn.mistakeT.toFixed(1));
      const road = sub.pts.map((p) => [+p.x.toFixed(1), +p.y.toFixed(1), +p.heading.toFixed(3)]);
      writeFileSync(E.OUT, JSON.stringify({ cols: ['t', 's', 'lat', 'x', 'y', 'beta', 'speed', 'aim', 'phase', 'mistake'], rows, road, width: sub.width, mistakeT: learn.mistakeT, end: aiRun.run.end }));
      process.exit(0);
    }
  }
}
console.log('none found');
