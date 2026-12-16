// di-heads.mjs - what stands in the way of each turning head (solids, lamps near its loop)
process.env.TCMAP = '1'; process.env.TCTRAFFIC = '1';
const L = await import('../../src/lab.ts');
const { obstaclesOf } = await import('../../src/ai/parkRoute.ts');
L.setLevel('testcentre');
const level = L.LEVEL, obstacles = obstaclesOf(level);
level.lanes.slice(35).forEach((lane, index) => {
  const hits = new Set();
  for (const p of lane.pts) for (const s of obstacles) {
    const reach = (s.r ?? 0) + 1.8;
    if (Math.abs(p[0] - s.x) > reach || Math.abs(p[1] - s.y) > reach) continue;
    const cos = Math.cos(s.rot), sin = Math.sin(s.rot), a = (p[0]-s.x)*cos+(p[1]-s.y)*sin, b = -(p[0]-s.x)*sin+(p[1]-s.y)*cos;
    if (Math.abs(a) < s.w/2 + 1.8 && Math.abs(b) < s.h/2 + 1.8) hits.add(`${s.kind ?? 'solid'}@${s.x.toFixed(0)},${s.y.toFixed(0)} ${s.w.toFixed(1)}x${s.h.toFixed(1)}`);
  }
  const c = lane.pts[0];
  console.log('head', 35 + index, 'near', c.map((v) => v.toFixed(0)).join(','), [...hits].join(' | ') || 'clear');
});
