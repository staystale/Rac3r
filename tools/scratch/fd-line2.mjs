for (const k of ['WQ','WPASS','WMAX','WIDE_MARGIN']) if (process.env[k] != null) globalThis['__' + k] = +process.env[k];
const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { racingLine } = await import('../../src/ai/line.ts');
L.setLevel(process.argv[2]);
const t0 = performance.now();
const line = racingLine(L.LEVEL), n = line.n;
const ms = performance.now() - t0;
const cx = +process.argv[3], cy = +process.argv[4], rad = +process.argv[5];
let minR = 1e9, hi = -1e9, lo = 1e9;
for (let i = 0; i < n; i++) { const p = line.pts[i]; if (Math.hypot(p.x - cx, p.y - cy) < rad) { minR = Math.min(minR, p.R); hi = Math.max(hi, p.off); lo = Math.min(lo, p.off); } }
console.log(`build ${ms.toFixed(0)} ms; within ${rad} m of (${cx},${cy}): minR ${minR.toFixed(0)} off ${lo.toFixed(1)}..${hi.toFixed(1)}`);
process.exit(0);
