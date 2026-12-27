// where each test arrow stands: its ground, and its distance from the line a car drives
import * as L from '../../src/lab.ts';
L.setLevel('testcentre');
const { arrowsOf } = await import('../../src/missions/testarrows.ts');
const { NIGHT_ROUTE, denseRoute } = await import('../../src/missions/lessonlay.ts');
const { groundAt } = await import('../../src/world/wear.ts');
const { pts } = denseRoute(NIGHT_ROUTE, 0.5);
for (const id of ['tc1', 'adv4']) for (const a of arrowsOf(id)) {
  const near = id === 'adv4' ? Math.min(...pts.map((p) => Math.hypot(p[0] - a.x, p[1] - a.y))).toFixed(1) : '-';
  console.log(id, a.x, a.y, 'ground', groundAt(a.x, a.y).surface.id, 'from the route m', near);
}
