for (const k of ['WQ','WPASS','WMAX','WDAMP','WIDE_MARGIN','WLEN']) if (process.env[k] != null) globalThis['__' + k] = +process.env[k];
const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts'); addStageLevels();
const { racingLine, profileOf } = await import('../../src/ai/line.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const traits = aiTraits(2, 0, 1);
L.setLevel(process.argv[2]);
const line = racingLine(L.LEVEL), n = line.n;
const prof = profileOf(line, makeCar('hatch-rwd').spec, line, traits.kBrake, traits.paceK);
const cx = +process.argv[3], cy = +process.argv[4], a = +process.argv[5], b = +process.argv[6], stride = +(process.argv[7] || 3);
let bi = 0, bd = 1e9; line.pts.forEach((p, i) => { const d = Math.hypot(p.x - cx, p.y - cy); if (d < bd) { bd = d; bi = i; } });
const rows = [];
for (let k = a; k <= b; k += stride) { const i = (bi + k + n) % n, p = line.pts[i]; rows.push(`${String(Math.round(k * line.sp)).padStart(4)}m off ${p.off.toFixed(1).padStart(5)} R ${String(Math.round(p.R)).padStart(5)} v ${(prof[i] * 3.6).toFixed(0).padStart(4)}`); }
console.log(rows.join('\n'));
process.exit(0);
