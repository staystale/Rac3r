// fd-plan.mjs - predicted lap time of the speed plan on the racing line (sum of spacing / plan speed)
for (const k of ['WQ','WPASS','WMAX','WDAMP','WIDE_MARGIN','WLEN']) if (process.env[k] != null) globalThis['__' + k] = +process.env[k];
const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { racingLine, profileOf } = await import('../../src/ai/line.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const traits = aiTraits(+(process.env.DIFF ?? 2), 0, 1);
let tot = 0;
for (const lv of process.argv[2].split(',')) {
  L.setLevel(lv);
  const t0 = performance.now();
  const line = racingLine(L.LEVEL), ms = performance.now() - t0;
  const prof = profileOf(line, makeCar('hatch-rwd').spec, line, traits.kBrake, traits.paceK);
  let t = 0, v = 0, minR = 1e9; for (let i = 0; i < line.n; i++) { const nxt = line.pts[(i + 1) % line.n], seg = Math.hypot(nxt.x - line.pts[i].x, nxt.y - line.pts[i].y); t += seg / Math.max(2, prof[i] * traits.pace); v += prof[i]; }
  const corners = line.corners.length;
  console.log(`${lv.padEnd(14)} plan lap ${t.toFixed(1)} s  mean v ${(v / line.n * 3.6).toFixed(0)} km/h  corners ${corners}  build ${ms.toFixed(0)} ms`);
  tot += t;
}
console.log('SUM', tot.toFixed(1));
process.exit(0);
