// df-omt.mjs - the same two AI four pair runs in a row (a battle and its ONE MORE TIME): do the later runs differ?
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { newPair, placePair, stepPairFor, chasePoints } = await import('../../src/game/tandemsim.ts');
L.setLevel('ebisoo'); L.clearWear();
const count = 8, diff = Number(process.env.DIFF ?? 2), seed = Number(process.env.SEED ?? 3);
game.car = makeCar('drift-s13');
const entries = [];
for (let i = 0; i < count; i++) { const { car } = dealtCar(i, count, seed);
  entries.push({ car, drv: createAIDriver(L.LEVEL, aiTraits(diff, i, count, seed)), inGate: false }); }
const A = entries[Number(process.env.A ?? 3)], B = entries[Number(process.env.B ?? 4)];
for (let k = 0; k < 4; k++) {
  const [lead, chase] = k % 2 === 0 ? [A, B] : [B, A];
  const pair = newPair(lead.car, lead, chase.car, chase, 12 + k);
  placePair(pair);
  while (!stepPairFor(pair, 1e9));
  console.log(k, 'lead', pair.lead.run.end, pair.lead.run.points, 'chase', pair.chase.run.end, chasePoints(pair), 't', pair.t.toFixed(1),
    'chaseCar speed', Math.hypot(chase.car.vx, chase.car.vy).toFixed(1), 'dmg', JSON.stringify(chase.car.dmg), 'hp', chase.car.engineOff);
}
