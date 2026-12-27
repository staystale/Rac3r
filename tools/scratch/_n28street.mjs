// _n28street.mjs - rival balance of a street race, node only: the player's car (same AI driver) and five
// rivals of its class (stock, as a street offer deals them) on the endless motorway through traffic, the
// street race's own tune (streetTune / rampTune at the rep), rolling start. Distance after T seconds.
// node tools/scratch/_n28street.mjs PLAYERCAR CLASSMATES(comma list) REP [SEED] [SECONDS] [BUILD e.g. e6b6]
Object.assign(process.env, { STORY: '1', STORYEVENTS: '1', CAREERRAMP: '1' });
const [playerCar, mates, repArg = '102', seedArg = '4242', secArg = '90', build = 'stock'] = process.argv.slice(2);
const { makeCar, step, reset, PHYSICS_STEP_SECONDS } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const H = await import('../../src/highway.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { carContact } = await import('../../src/contact.ts');
const { hit } = await import('../../src/damage.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { createHwFlow, hwFrames, hwGrid, hwGridSpan, HW_GREEN } = await import('../../src/highwayrace.ts');
const { streetTune } = await import('../../src/story/streetrace.ts');
const { rampTune } = await import('../../src/story/careerramp.ts');
const { levelMods, faultMods, stockLevels } = await import('../../src/carlevels.ts');
H.addHighwayLevel();
const REP = +repArg, SEED = +seedArg, T = +secArg, DIFF = 1;
let r = 777 + SEED - 4242; const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
const lv = H.createHighway(SEED, 'motorway'); lv.id = 'hr'; L.LEVELS.push(lv); L.setLevel(lv.id);
const ids = [mates.split(',')[0], mates.split(',')[1], playerCar, ...mates.split(',').slice(2)];
const N = 6, cars = [], drv = [], tune = rampTune(DIFF, REP, SEED);
for (let k = 0; k < N; k++) {
  const id = k === 2 ? playerCar : mates.split(',')[(k > 2 ? k - 1 : k) % mates.split(',').length];
  const c = makeCar(id); c.num = k + 1; c.absOn = c.tcsOn = true;
  if (k === 2 && /^e\d+b\d+$/.test(build)) { const [, e, b] = /e(\d+)b(\d+)/.exec(build); const lev = { ...stockLevels(id), engine: +e, body: +b }; Object.assign(c.mods, levelMods(id, lev)); Object.assign(c.mods, faultMods(lev)); }
  const g = hwGrid(lv, k); reset(c, g.x, g.y, g.h); cars.push(c);
  drv.push(createAIDriver(lv, aiTraits(DIFF, k, N, 99, tune)));
}
const me = cars[2];
H.stepHighway(lv, me);
const tr = createTraffic({ rnd }); tr.reset(lv, 0.4); const [gA, gB] = hwGridSpan(lv, N); tr.clearSpan(gA, gB);
const VIEW = 75, vis = (c) => c._hwf && me._hwf && Math.abs(c._hwf.s - me._hwf.s) < VIEW;
createHwFlow({ lv, cars: cars.map((c) => ({ car: c, player: c === me })), visible: vis });
const s0 = cars.map(() => null), ROLL = 16; let t = 0;
while (t < T) {
  hwFrames(lv, [...cars, ...tr.cars]);
  const green = t >= HW_GREEN;
  for (let k = 0; k < N; k++) {
    const c = cars[k]; let w = drv[k].drive(c, PHYSICS_STEP_SECONDS, { cars: [...cars.filter((o) => o !== c), ...tr.ourSide], hold: !green });
    if (!green) { const v = Math.hypot(c.vx, c.vy); w = { ...w, throttle: v > ROLL ? 0 : Math.min(w.throttle, 0.55), brake: Math.max(w.brake, v > ROLL + 2 ? 0.25 : 0) }; }
    const v0x = c.vx, v0y = c.vy; L.barrierClamp(c); L.solidClamp(c); hit(c, v0x, v0y); L.applyGround(c, PHYSICS_STEP_SECONDS); step(c, w, PHYSICS_STEP_SECONDS);
    if (green && s0[k] == null && c._hwf) s0[k] = c._hwf.s;
  }
  H.stepHighway(lv, me);
  tr.step(PHYSICS_STEP_SECONDS, { player: me, others: cars.filter((c) => c !== me), visible: (x, y, s) => me._hwf && Math.abs(s - me._hwf.s) < VIEW });
  const all = [...cars, ...tr.cars], v0 = all.map((c) => [c.vx, c.vy]); all.forEach((c, i) => hit(c, v0[i][0], v0[i][1]));
  t += PHYSICS_STEP_SECONDS;
}
const dist = cars.map((c, k) => Math.round((c._hwf?.s ?? 0) - (s0[k] ?? 0)));
const rank = [...dist.keys()].sort((a, b) => dist[b] - dist[a]), place = rank.indexOf(2) + 1;
const rivals = dist.filter((d, k) => k !== 2).sort((a, b) => b - a);
console.log(JSON.stringify({ player: playerCar, build, rep: REP, seed: SEED, seconds: T, meDistance: dist[2], rivalFast: rivals[0], rivalMed: rivals[2], rivalSlow: rivals[4], place, of: N,
  vsMedPct: +((dist[2] / rivals[2] - 1) * 100).toFixed(1), vsFastPct: +((dist[2] / rivals[0] - 1) * 100).toFixed(1) }));
