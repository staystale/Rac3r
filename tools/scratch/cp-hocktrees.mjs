process.env.HOCKENHEIM = '1';
const L = await import('../../src/lab.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
L.setLevel('hockenheim');
const kinds = {};
for (const p of L.LEVEL.props) kinds[p.kind] = (kinds[p.kind] || 0) + 1;
console.log(JSON.stringify(kinds));
const trees = L.LEVEL.props.filter((p) => /tree|pine|oak|birch/.test(p.kind));
const near = trees.map((p) => ({ p, d: querySubtrack(L.LEVEL.subtrack, p.x, p.y).dist })).sort((a, b) => a.d - b.d);
console.log('trees', trees.length, 'nearest', near.slice(0, 3).map((n) => [n.p.x | 0, n.p.y | 0, n.d | 0]));
const within = (m) => near.filter((n) => n.d < m).length;
console.log('within 30/60/100 m', within(30), within(60), within(100));
const dense = near.filter((n) => n.d < 40).slice(0, 400);
const cx = dense.reduce((a, n) => a + n.p.x, 0) / dense.length, cy = dense.reduce((a, n) => a + n.p.y, 0) / dense.length;
console.log('trees within 40 m centroid', cx | 0, cy | 0, dense.length);
const b = L.LEVEL.bounds; console.log('bounds', JSON.stringify(b));
const hist = {}; for (const n of near) { const k = Math.min(Math.floor(n.d / 50) * 50, 500); hist[k] = (hist[k] || 0) + 1; }
console.log(JSON.stringify(hist));
const xs = trees.map((p) => p.x), ys = trees.map((p) => p.y);
console.log('x', Math.min(...xs) | 0, Math.max(...xs) | 0, 'y', Math.min(...ys) | 0, Math.max(...ys) | 0);
const cells = {};
for (const p of trees) { const k = `${Math.floor(p.x / 100) * 100},${Math.floor(p.y / 100) * 100}`; cells[k] = (cells[k] || 0) + 1; }
console.log(Object.entries(cells).sort((a, b) => b[1] - a[1]).slice(0, 12).map((e) => e.join(':')).join('  '));
