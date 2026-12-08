// _sstTune.mjs - try handling numbers on the SST rows without editing the source: node tools/scratch/_sstTune.mjs
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
import { spec } from '../../src/cars.ts';

const run = (id, over, S, v0, steer, secs, drive = null) => {
  const c = makeCar(id); Object.assign(c.spec, over); reset(c, 0, 0, 0);
  const o = c.spec.tyreOpt || [65, 110]; c.tyreT = Array(4).fill((o[0] + o[1]) / 2); c.vx = v0; c.gear = 2;
  const rows = [];
  for (let k = 0; k < secs / dt; k++) {
    c.surface = S;
    const inp = drive ? drive(k * dt, c) : { steer: typeof steer === 'function' ? steer(k * dt) : steer, throttle: c.t.vLong < v0 ? 0.5 : 0, brake: 0, handbrake: 0 };
    step(c, inp, dt);
    rows.push({ t: k * dt, yaw: c.yawRate, beta: Math.atan2(c.t.vLat, Math.abs(c.t.vLong)), ay: Math.abs(c.t.vLong * c.yawRate) / 9.81, v: Math.hypot(c.vx, c.vy) });
  }
  return rows;
};
export function measure(id, over) {
  const out = {};
  for (const g of ['tarmac', 'dirt', 'gravel']) {
    const S = SURFACES[g];
    let best = { g: 0, steer: 0 };
    for (let st = 0.02; st <= 0.6; st += 0.02) {
      const rows = run(id, over, S, 16.7, st, 8);
      if (rows.some((r) => Math.abs(r.beta) > 0.2)) continue;
      const tail = rows.filter((r) => r.t > 5), ay = tail.reduce((s, r) => s + r.ay, 0) / tail.length;
      if (ay > best.g) best = { g: ay, steer: st };
    }
    const past = run(id, over, S, 16.7, best.steer * 1.3, 8).filter((r) => r.t > 5);
    const pastBeta = past.reduce((s, r) => s + Math.abs(r.beta), 0) / past.length * 57.3;
    // (coasting: the same 1.3 x steer with the throttle shut after 1 s: what the tyres do alone, the power out of it)
    const coast = run(id, over, S, 16.7, best.steer * 1.3, 6, (t, c) => ({ steer: best.steer * 1.3, throttle: t < 1 ? (c.t.vLong < 16.7 ? 0.5 : 0) : 0, brake: 0, handbrake: 0 })).filter((r) => r.t > 2 && r.v > 6);
    const coastBeta = coast.length ? coast.reduce((s, r) => s + Math.abs(r.beta), 0) / coast.length * 57.3 : 0;
    const st1 = run(id, over, S, 22.2, (t) => (t < 2 ? 0 : 0.12), 9).filter((r) => r.t > 2);
    const late = st1.filter((r) => r.t > 7), steady = late.reduce((s, r) => s + r.yaw, 0) / late.length;
    const peak = Math.max(...st1.map((r) => Math.abs(r.yaw)));
    const settle = st1.find((r) => st1.filter((q) => q.t >= r.t).every((q) => Math.abs(q.yaw - steady) < 0.1 * Math.abs(steady) + 0.01));
    const endBeta = late.reduce((s, r) => s + Math.abs(r.beta), 0) / late.length * 57.3;
    // throttle-steer: 2nd gear, 40 km/h, a held 0.15 steer, full throttle from t=1: the slip the rear gets
    const ts = run(id, over, S, 11, null, 6, (t, c) => ({ steer: 0.15, throttle: t < 1 ? (c.t.vLong < 11 ? 0.5 : 0) : 1, brake: 0, handbrake: 0 }));
    const tsBeta = Math.max(...ts.filter((r) => r.t > 1).map((r) => Math.abs(r.beta))) * 57.3;
    out[g] = { g: best.g, past: pastBeta, coast: coastBeta, over: peak / Math.abs(steady || 1), settle: settle ? settle.t - 2 : 99, endBeta, tsBeta };
  }
  return out;
}
export function line(label, m) {
  return label.padEnd(28) + ['tarmac', 'dirt', 'gravel'].map((g) => `${g[0]}: ${m[g].g.toFixed(2)}g past ${m[g].past.toFixed(0)}° coast ${m[g].coast.toFixed(0)}° ov ${m[g].over.toFixed(2)} set ${m[g].settle > 90 ? '>7' : m[g].settle.toFixed(1)} end ${m[g].endBeta.toFixed(0)}° tstr ${m[g].tsBeta.toFixed(0)}°`).join(' | ');
}
if (process.argv[1].endsWith('_sstTune.mjs')) {
  const id = process.argv[2] || 'stadyum-sst1';
  const trials = JSON.parse(process.argv[3] || '[{}]');
  for (const over of trials) console.log(line(JSON.stringify(over).slice(0, 27), measure(id, over)));
}
