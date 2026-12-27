import * as L from '../../src/lab.ts';
const lay2 = await import('../../src/missions/lessonlay2.ts');
const lay = await import('../../src/missions/lessonlay.ts');
const d = lay.routeDistances(lay2.NIGHT2_ROUTE);
const near = (x, y) => { let b = 0, e = 1e9; lay2.NIGHT2_ROUTE.forEach((p, i) => { const k = Math.hypot(p[0] - x, p[1] - y); if (k < e) { e = k; b = i; } }); return [b, +d[b].toFixed(0)]; };
for (const t of lay2.NIGHT2_TURNS) console.log(t.word, JSON.stringify(t.at), 'point', JSON.stringify(near(...t.at)));
console.log('lap', d[d.length - 1].toFixed(0), 'last', JSON.stringify(lay2.NIGHT2_ROUTE.at(-1)));
