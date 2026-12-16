process.env.TCMAP = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK ??= '1';
const L = await import('../../src/lab.ts');
const { roadGraphOf } = await import('../../src/ai/roadGraph.ts');
L.setLevel('testcentre'); const g = roadGraphOf(L.LEVEL);
console.log(g.roads.map((r, i) => i + ':' + (r.isRound ? 'R' : '') + (r.isRing ? 'ring' : '') + (r.isOneWay ? 'o' : '') + r.width).join(' '));
const idx = g.nodes.map((n, i) => [n, i]).filter(([n]) => n.road === 2 && Math.hypot(n.x, n.y) < 20).slice(0, 8);
for (const [n, i] of idx) console.log(i, n.x.toFixed(1), n.y.toFixed(1), n.off, n.out.map((e) => e.to + (e.link ? 'L' : '')).join(','));
process.exit(0);
