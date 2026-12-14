// _tcplan.mjs - the way in to a few bays, printed in the bay's own frame (u along, v across)
process.env.TCMAP = '1';
const L = await import('../../src/lab.ts');
const { planCarOf, planIn, planOut } = await import('../../src/ai/parkPlan.ts');
const { obstaclesOf } = await import('../../src/ai/parkRoute.ts');
const { makeCar } = await import('../../src/vehicle.ts');
L.setLevel('testcentre');
const car = planCarOf(makeCar('hatch-fwd').spec), lv = L.LEVEL;
const lot = process.argv[2] || 'A', idx = +(process.argv[3] || 5);
const bays = lv.bays.filter((b) => b.lot === lot && b.kind === 'forward' && !b.carId);
const bay = bays[idx];
console.log('bay', bay.x, bay.y, bay.heading.toFixed(2), 'carId', bay.carId);
for (const side of [1, -1]) {
  const w = planIn(bay, lv.bays, car, side, obstaclesOf(lv));
  if (!w) { console.log('side', side, 'no way in'); continue; }
  const p = w.points, n = p.length / 2, c = Math.cos(bay.heading), s = Math.sin(bay.heading);
  const uv = (i) => { const dx = p[2 * i] - bay.x, dy = p[2 * i + 1] - bay.y; return `(${(dx * c + dy * s).toFixed(1)},${(-dx * s + dy * c).toFixed(1)})`; };
  console.log('side', side, 'R', w.radiusM.toFixed(2), 'pts', n, 'first', uv(0), 'last', uv(n - 1), 'mid', uv(n >> 1));
  const out = planOut(bay, car, side, obstaclesOf(lv));
  console.log('  out', out ? `back ${out.back.length / 2} fwd ${out.forward.length / 2}` : 'none');
}
const { routeFieldOf, wayToRing } = await import('../../src/ai/parkRoute.ts');
const field = routeFieldOf(lv);
const w1 = planIn(bay, lv.bays, car, -1, obstaclesOf(lv));
const chain = []; wayToRing(field, w1.entryX, w1.entryY, chain);
console.log('entry', w1.entryX.toFixed(1), w1.entryY.toFixed(1), 'chain', chain.map((v) => v.toFixed(0)).join(' '));
