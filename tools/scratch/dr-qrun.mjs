// dr-qrun.mjs - drift round 7: one qualifying cell (COUNT AI x 2 runs at DIFF, SEED) with the LINE ERROR against the owner's
// profile per run. DIFF=4 SEED=3 COUNT=16 [G='{"drLine":0}'] node tools/scratch/dr-qrun.mjs  -> one JSON line.
// line error = the car's offset off the road's middle less the owner's mean line at the same lap metre (m), over the whole
// run (rms) and over the steps it is sliding (15 deg or more at 8 m/s or more: rmsSlide).
// Math.random is seeded per cell, so a rerun of the same sha gives the same table
let rs = (Number(process.env.SEED ?? 3) * 7919 + Number(process.env.DIFF ?? 4) * 104729) >>> 0;
Math.random = () => { rs = (rs + 0x6d2b79f5) >>> 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRun } = await import('../../src/game/driftsim.ts');
const { GAINS } = await import('../../src/ai/driftControl.ts');
const { profileAt } = await import('../../src/ai/driftLearn.ts');
Object.assign(GAINS, JSON.parse(process.env.GB64 ? Buffer.from(process.env.GB64, 'base64').toString() : process.env.G || '{}'));
L.setLevel('ebisoo'); L.clearWear();
const E = process.env, count = Number(E.COUNT ?? 16), diff = Number(E.DIFF ?? 4), seed = Number(E.SEED ?? 3);
const profile = L.LEVEL.drift.profile;
game.car = makeCar('drift-s13');
const runs = [];
for (let i = 0; i < count; i++) {
  const { car } = dealtCar(i, count, seed);
  const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, i, count, seed)), inGate: false };
  for (let pass = 0; pass < 2; pass++) {
    const aiRun = startAiRun(entry, pass);
    let n = 0, sum = 0, ns = 0, sums = 0; const ph = {};
    while (!aiRun.run.end) {
      stepAiRun(aiRun);
      const h = aiRun.hit, lat = h.side === 'left' ? h.dist : -h.dist;
      if (!Number.isFinite(lat) || aiRun.read.speedMs < 5) continue;
      const err = lat - profileAt(profile.lat, profile, h.trackDist);
      n++; sum += err * err;
      const m = aiRun.drv.state.drift, key = !m ? 'none' : (globalThis.DRDBG?.drifting ? m.phase : 'free'); const q = (ph[key] ??= [0, 0]); q[0]++; q[1] += err * err;
      if (Math.abs(aiRun.read.angle) > 0.26 && aiRun.read.speedMs > 8) { ns++; sums += err * err; }
    }
    const r = aiRun.run, j = r.score.judge, sp = r.split;
    runs.push({ ai: i, pass, end: r.end, pts: r.points, share: j.slideS / Math.max(1, j.timeS), L: sp?.line ?? null, A: sp?.angle ?? null,
      S: sp?.style ?? null, D: sp?.deduct ?? null, n, sum, ns, sums, ph, t: +r.t.toFixed(1) });
  }
}
console.log(JSON.stringify({ diff, seed, runs }));
