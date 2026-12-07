// _sstprobe.mjs - the SST level's lap: its length, the straights (>= 60 m with the heading within 0.05 rad) with
// their surface, centre, heading; node tools/scratch/_sstprobe.mjs [level]
import * as L from '../../src/lab.ts';
const id = process.argv[2] || 'sst-lalively';
L.setLevel(id);
const st = L.LEVEL.subtrack, pts = st.pts;
console.log(id, 'total', st.totalDist.toFixed(1), 'width', st.width, 'pts', pts.length, 'bumps', (L.LEVEL.bumps || []).length, 'joker', !!L.LEVEL.joker, 'lanes', (L.LEVEL.lanes || []).length);
let start = 0;
const dh = (a, b) => Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
for (let i = 1; i <= pts.length; i++) {
  const bend = i === pts.length || dh(pts[start].heading, pts[i].heading) > 0.05;
  if (bend) {
    const len = (pts[Math.min(i, pts.length) - 1].dist ?? 0) - (pts[start].dist ?? 0);
    if (len >= 60) {
      const mid = pts[Math.floor((start + i - 1) / 2)];
      const sec = (st.sectors || []).find((sector) => sector.startDist <= mid.dist && mid.dist <= sector.endDist);
      console.log(`straight ${len.toFixed(0)} m from ${pts[start].dist.toFixed(0)} to ${pts[i - 1].dist.toFixed(0)} mid (${mid.x.toFixed(0)}, ${mid.y.toFixed(0)}) heading ${mid.heading.toFixed(2)} surface ${sec && sec.surface ? Object.keys(L.SURFACES || {}).find((k) => L.SURFACES[k] === sec.surface) || sec.surface.name : '?'}`);
    }
    start = Math.min(i, pts.length - 1);
  }
}
