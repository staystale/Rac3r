// n25-bends.mjs - each drift bend of a level: where, its turn (deg) and mean radius (m)
process.env.MOREDRIFT = '1';
const L = await import('../../src/lab.ts');
const { autoKerbs } = await import('../../src/world/subtrack.ts');
L.setLevel(process.env.LEVEL);
const sub = L.LEVEL.subtrack;
const corners = autoKerbs(sub, { maxR: Number(process.env.MAXR || 60), exitR: 0, width: 2, minTurn: Number(process.env.MINTURN || 25), mergeGap: 25 });
for (const c of corners) {
  const a = sub.pts.find((p) => p.dist >= c.startDist), b = sub.pts.find((p) => p.dist >= c.endDist) || sub.pts[0];
  let turn = (b.heading - a.heading) * 180 / Math.PI;
  turn = ((turn + 540) % 360) - 180;
  const len = (c.endDist - c.startDist + sub.totalDist) % sub.totalDist;
  console.log(c.side, 'from', c.startDist.toFixed(0), 'to', c.endDist.toFixed(0), 'len', len.toFixed(0), 'turn', turn.toFixed(0), 'R', (len / Math.abs(turn * Math.PI / 180)).toFixed(0));
}
