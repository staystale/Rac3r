process.env.TCMAP = '1'; process.env.TCTRAFFIC = '1';
const L = await import('../../src/lab.ts');
L.setLevel('testcentre');
const level = L.LEVEL;
// dead ends of the lanes before any cutting: lane endpoints that are within 4.5 m of no other lane
const ends = [];
level.lanes.forEach((lane, index) => {
  const first = lane.pts[0], last = lane.pts[lane.pts.length - 1];
  if (first[0] === last[0] && first[1] === last[1]) return;
  for (const end of [first, last]) {
    const near = level.lanes.some((other, j) => j !== index && other.pts.some((p, k) => {
      const q = other.pts[k + 1]; if (!q) return Math.hypot(p[0]-end[0], p[1]-end[1]) < 5;
      const dx = q[0]-p[0], dy = q[1]-p[1], l2 = dx*dx+dy*dy || 1; let t = ((end[0]-p[0])*dx+(end[1]-p[1])*dy)/l2; t = Math.max(0, Math.min(1, t));
      return Math.hypot(p[0]+dx*t-end[0], p[1]+dy*t-end[1]) < 5; }));
    const ring = level.subtrack.pts.some((p) => Math.hypot(p.x-end[0], p.y-end[1]) < 6);
    if (!near && !ring) ends.push({ lane: index, w: lane.width, end: end.map((v) => +v.toFixed(1)) });
  }
});
console.log(ends.length); console.log(ends.map((e) => JSON.stringify(e)).join('\n'));
