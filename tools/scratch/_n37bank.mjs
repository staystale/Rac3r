// _n37bank.mjs <level id> [from to] - the ground's height ACROSS the road at stretches of a level
// (offset from the centreline, left positive, every 1.5 m), and each bump's place against the road's
// edge: a bump whose foot reaches inside the road is on the racing line. Measure only.
import { L, prepLevel } from './_n37lib.mjs';
const [, , id, fromArg, toArg] = process.argv;
const lv = prepLevel(id), st = L.LEVEL.subtrack, half = lv.width / 2;
console.log(`${id}: lap ${lv.total.toFixed(0)} m, half width ${half}`);
const bumps = L.LEVEL.bumps || [];
const hits = [];
for (const b of bumps) {
  let best = null;
  for (const p of st.pts) {
    const d = Math.hypot(b.x - p.x, b.y - p.y);
    if (!best || d < best.d) best = { d, dist: p.dist, p };
  }
  const across = (b.x - best.p.x) * best.p.nx + (b.y - best.p.y) * best.p.ny;
  hits.push({ kind: b.kind, s: +best.dist.toFixed(0), across: +across.toFixed(1), r: +b.r.toFixed(1), h: +b.h.toFixed(2),
    foot: +(Math.abs(across) - b.r).toFixed(1), into: +(half - (Math.abs(across) - b.r)).toFixed(1) });
}
for (const h of hits.filter((x) => x.into > 0).sort((a, b) => a.s - b.s)) console.log('bump on the road', JSON.stringify(h));
console.log('bumps total', bumps.length, 'reaching into the road', hits.filter((x) => x.into > 0).length);
const from = +(fromArg ?? 0), to = +(toArg ?? 0);
for (let s = from; s <= to; s += 4) {
  const p = st.pts.reduce((a, q) => (Math.abs(q.dist - s) < Math.abs(a.dist - s) ? q : a));
  let line = '';
  for (let off = -8; off <= 8; off += 1.5) line += L.groundAt(p.x + p.nx * off, p.y + p.ny * off).h.toFixed(1).padStart(5);
  console.log(`s ${String(s).padStart(4)} h across (-8 right .. +8 left):${line}`);
}
