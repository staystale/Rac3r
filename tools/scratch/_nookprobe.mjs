// _nookprobe.mjs: what stands near a point of Nitrous Nook's joker lane, and the lane's line round it.
// node tools/scratch/_nookprobe.mjs X Y [radiusM]
import * as L from '../../src/lab.ts';
const { createAIDriver } = await import('../../src/ai/circuit.ts'), { aiTraits } = await import('../../src/ai/traits.ts');
const [px, py, rad = 12] = process.argv.slice(2).map(Number);
L.setLevel('nitrousnook');
const drv = createAIDriver(L.LEVEL, aiTraits(2, 0, 1, 1)), jk = drv.debugBranches?.joker;
console.log('keys', Object.keys(drv));
for (const b of L.LEVEL.barriers) for (let i = 0; i + 1 < b.pts.length; i++) {
  const a = b.pts[i], c = b.pts[i + 1], mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2;
  if (Math.hypot(mx - px, my - py) < rad) console.log('barrier', b.kind, a.x.toFixed(1), a.y.toFixed(1), '->', c.x.toFixed(1), c.y.toFixed(1));
}
for (const s of L.LEVEL.solids || []) if (Math.hypot(s.x - px, s.y - py) < rad) console.log('solid', JSON.stringify(s));
for (const c of L.LEVEL.cones || []) if (Math.hypot(c.x - px, c.y - py) < rad) console.log('cone', c.x.toFixed(1), c.y.toFixed(1));
const lineMod = await import('../../src/ai/line.ts');
const main = lineMod.racingLine(L.LEVEL, lineMod.looseBandOf ? lineMod.looseBandOf(L.LEVEL, 0.86) : undefined);
const br = lineMod.branchesOf(L.LEVEL, main).joker;
const lo = Number(process.env.I0 || 340), hi = Number(process.env.I1 || 390);
console.log('joker pts', br.n);
for (let i = lo; i < hi; i += 2) { const p = br.pts ? br.pts[i] : br[i]; console.log(i, p.x.toFixed(1), p.y.toFixed(1), 'v', p.v?.toFixed?.(1)); }
let best = 0, bd = 1e9; const P = br.pts || br;
for (let i = 0; i < br.n; i++) { const d = Math.hypot(P[i].x - px, P[i].y - py); if (d < bd) { bd = d; best = i; } }
console.log('nearest joker pt', best, bd.toFixed(1), 'first', P[0].x.toFixed(1), P[0].y.toFixed(1), 'last', P[br.n - 1].x.toFixed(1), P[br.n - 1].y.toFixed(1));
console.log('main n', main.n, 'joker switchI', JSON.stringify(Object.keys(br)));
