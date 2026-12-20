globalThis.__WIDE_MARGIN = +(process.env.WIDE_MARGIN || 0) || undefined;
// fd-pdiff.mjs - where the plan time differs between the base line and the wide line on a level:
// node tools/scratch/fd-pdiff.mjs level   (runs both builds in this one process by toggling FIX)
const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts'); addStageLevels();
const { FIX } = await import('../../src/core/fixes.ts');
const { racingLine, profileOf } = await import('../../src/ai/line.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const traits = aiTraits(2, 0, 1), spec = makeCar('hatch-rwd').spec;
function times(lv, wide) {
  FIX.wideline = wide; L.setLevel(lv); delete L.LEVEL._line; delete L.LEVEL._bandLines;
  const line = racingLine(L.LEVEL), prof = profileOf(line, spec, line, traits.kBrake, traits.paceK);
  const t = new Float64Array(line.n); let sum = 0;
  for (let i = 0; i < line.n; i++) { const nx = line.pts[(i + 1) % line.n]; sum += Math.hypot(nx.x - line.pts[i].x, nx.y - line.pts[i].y) / Math.max(2, prof[i] * traits.pace); t[i] = sum; }
  return { t, line, prof, sum };
}
const lv = process.argv[2];
const a = times(lv, false), b = times(lv, true), n = a.line.n;
console.log(lv, 'base', a.sum.toFixed(1), 'wide', b.sum.toFixed(1));
const bin = Math.round(60 / a.line.sp);
for (let i = 0; i < n; i += bin) {
  const j = Math.min(n - 1, i + bin - 1), dA = a.t[j] - (i ? a.t[i - 1] : 0), dB = b.t[j] - (i ? b.t[i - 1] : 0);
  let mnA = 1e9, mnB = 1e9, rA = 1e9, rB = 1e9; for (let k = i; k <= j; k++) { mnA = Math.min(mnA, a.prof[k]); mnB = Math.min(mnB, b.prof[k]); rA = Math.min(rA, a.line.pts[k].R); rB = Math.min(rB, b.line.pts[k].R); }
  if (Math.abs(dB - dA) > 0.15) console.log(`d ${String(Math.round(a.line.pts[i].dist)).padStart(5)} base ${dA.toFixed(2)} wide ${dB.toFixed(2)} diff ${(dB - dA).toFixed(2)}  minV ${(mnA * 3.6).toFixed(0)} -> ${(mnB * 3.6).toFixed(0)}  minR ${rA.toFixed(0)} -> ${rB.toFixed(0)}`);
}
process.exit(0);
