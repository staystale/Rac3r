// cq-mugbar.mjs - the barrier kinds of the Mugellow level by length, and the share of the road's
// two sides each covers (nearest barrier point within 30 m of a 20 m lap sample, per side)
process.env.HOCKENHEIM = '1';
const L = await import('../../src/lab.ts');
L.setLevel('hockenheim');
const lv = L.LEVEL, k = {};
for (const b of lv.barriers) { let len = 0; for (let i = 1; i < b.pts.length; i++) len += Math.hypot(b.pts[i][0]-b.pts[i-1][0], b.pts[i][1]-b.pts[i-1][1]); k[b.kind] = (k[b.kind] || 0) + len; }
console.log(Object.entries(k).map(([a, v]) => a + ' ' + v.toFixed(0)).join(', '), 'lap', lv.subtrack.totalDist.toFixed(0));
const st = lv.subtrack; let cov = { left: 0, right: 0 }, n = 0;
const pts = [];
for (const b of lv.barriers) for (const p of b.pts) pts.push(p);
for (let d = 0; d < st.totalDist; d += 20) {
  const q = st.at ? st.at(d) : null; if (!q) { console.log('no st.at', Object.keys(st).join(' ')); break; }
  n++;
}
console.log('samples', n);
