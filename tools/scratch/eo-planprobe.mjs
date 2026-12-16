// eo-planprobe.mjs - how long the bay plans take (pickBay / pickBayFor) at 100 % traffic, node.
// node tools/scratch/eo-planprobe.mjs [seeds=2] [seconds=300]   (needs the __plan timing hook in parkPick.ts)
process.env.TCMAP = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK ??= '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const SEEDS = +(process.argv[2] || 2), SECS = +(process.argv[3] || 300);
L.setLevel('testcentre');
for (let seed = 1; seed <= SEEDS; seed++) {
  globalThis.__plan = [];
  const traffic = createTraffic({ rnd: parkMiller(seed * 7919) });
  traffic.reset(null, 0); traffic.parkBays(L.LEVEL.bays); traffic.startRoam(L.LEVEL, 1);
  const player = makeCar('hatch-fwd'); player.spec = { ...player.spec, id: 'player' }; reset(player, -280, -210, 0);
  let t = 0, worstTick = 0; const ticks = [];
  while (t < SECS) {
    const t0 = performance.now();
    traffic.step(DT, { player, others: [], visible: () => true, held: false });
    const d = performance.now() - t0; worstTick = Math.max(worstTick, d); if (d > 15) ticks.push(+d.toFixed(0) + '@' + Math.round(t));
    t += DT;
  }
  const by = {};
  for (const [k, ms] of globalThis.__plan) { (by[k] ??= []).push(ms); }
  const out = {};
  for (const k in by) { const v = by[k].sort((a, b) => a - b); out[k] = { n: v.length, sumMs: +v.reduce((a, b) => a + b, 0).toFixed(0), median: +v[v.length >> 1].toFixed(2), p95: +v[Math.floor(v.length * .95)].toFixed(1), max: +v[v.length - 1].toFixed(0), over20: v.filter((x) => x > 20).length }; }
  console.log(JSON.stringify({ seed, worstTick: +worstTick.toFixed(0), slowTicks: ticks.length, ticks: ticks.slice(0, 12).join(' '), plans: out }));
}
process.exit(0);
