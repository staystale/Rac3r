// eh-scene.mjs - THE SCRIPTED SCENES in node (?tcrules, worker EH): runs each scene of eh-stage.mjs
// and prints where A waited for B: A's hold seconds, the least gap between A and B, contacts, and the
// time each took to pass the junction. TCRULES=1 (rules on) or unset (as before).
// node tools/scratch/eh-scene.mjs [scenes=round,right,side,slip] [seconds=25]
process.env.TCMAP = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK ??= '1';
const { reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact, carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { findRoute, buildRoute } = await import('../../src/ai/roadRoute.ts');
const { nearestNode } = await import('../../src/ai/roadGraph.ts');
const { stage } = await import('./eh-stage.mjs');
const { makeCar } = await import('../../src/vehicle.ts');
const NAMES = (process.argv[2] || 'round,right,side,slip').split(','), SECS = +(process.argv[3] || 25);
L.setLevel('testcentre');
const level = L.LEVEL;
const learners = JSON.parse(JSON.stringify(level.learners));
for (const name of NAMES) {
  level.learners = JSON.parse(JSON.stringify(learners));
  const traffic = createTraffic({ rnd: parkMiller(11) });
  traffic.reset(null, 0);
  const { world, A, B, at } = stage({ findRoute, buildRoute, nearestNode, reset }, traffic, level, name);
  const player = makeCar('hatch-fwd'); player.spec = { ...player.spec, id: 'player' };
  reset(player, +(process.env.PX || -280), +(process.env.PY || -210), 0);
  let t = 0, hold = 0, minGap = 99, touch = 0, aPass = null, bPass = null, held = [], lastHold = false, radial = [];
  while (t < SECS) {
    traffic.step(DT, { player, others: [], visible: () => true, held: false });
    carContacts([player, A.car, B.car]);
    t += DT;
    const gap = Math.hypot(A.car.x - B.car.x, A.car.y - B.car.y);
    minGap = Math.min(minGap, gap);
    if (carContact(A.car, B.car)) touch++;
    if (A.holding) hold += DT;
    if (A.holding && !lastHold) held.push(+t.toFixed(1));
    lastHold = A.holding;
    const dA = Math.hypot(A.car.x - at[0], A.car.y - at[1]), dB = Math.hypot(B.car.x - at[0], B.car.y - at[1]);
    if (aPass === null && dA < 6) aPass = +t.toFixed(1);
    if (bPass === null && dB < 6) bPass = +t.toFixed(1);
    if (name === 'round' && Math.abs(Math.hypot(B.car.x, B.car.y) - 17) < 5 && Math.floor(t * 10) % 5 === 0) radial.push(+Math.hypot(B.car.x, B.car.y).toFixed(1));
  }
  console.log(JSON.stringify({ rules: process.env.TCRULES === '1', scene: name, holdS: +hold.toFixed(1), holdStartedAt: held, aAtJunction: aPass, bAtJunction: bPass,
    minGapM: +minGap.toFixed(1), contactSteps: touch, circleRadiusOfB: name === 'round' ? +(radial.reduce((p, q) => p + q, 0) / Math.max(1, radial.length)).toFixed(1) : undefined }));
}
process.exit(0);
