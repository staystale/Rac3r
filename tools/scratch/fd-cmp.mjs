// fd-cmp.mjs - base vs wide line side by side round a lap distance: node fd-cmp.mjs level dist m
globalThis.__WIDE_MARGIN = +(process.env.WIDE_MARGIN || 0) || undefined;
const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts'); addStageLevels();
const { FIX } = await import('../../src/core/fixes.ts');
const { racingLine, profileOf } = await import('../../src/ai/line.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const traits = aiTraits(2, 0, 1), spec = makeCar('hatch-rwd').spec;
function get(wide) { FIX.wideline = wide; L.setLevel(process.argv[2]); delete L.LEVEL._line; const line = racingLine(L.LEVEL); return { line, prof: profileOf(line, spec, line, traits.kBrake, traits.paceK) }; }
const a = get(false), b = get(true), d0 = +process.argv[3], half = +process.argv[4];
const n = a.line.n; let i0 = 0; a.line.pts.forEach((p, i) => { if (Math.abs(p.dist - d0) < Math.abs(a.line.pts[i0].dist - d0)) i0 = i; });
const W = Math.round(half / a.line.sp), st = +(process.argv[5] || 2);
console.log('sp', a.line.sp, 'n', n, 'width', L.LEVEL.subtrack.width);
for (let k = -W; k <= W; k += st) { const i = (i0 + k + n) % n; const p = a.line.pts[i], q = b.line.pts[i]; console.log(`${String(Math.round(p.dist)).padStart(5)} base off ${p.off.toFixed(1).padStart(5)} R ${String(Math.round(p.R)).padStart(4)} v ${(a.prof[i] * 3.6).toFixed(0).padStart(3)} | wide off ${q.off.toFixed(1).padStart(5)} R ${String(Math.round(q.R)).padStart(4)} v ${(b.prof[i] * 3.6).toFixed(0).padStart(3)}`); }
process.exit(0);
