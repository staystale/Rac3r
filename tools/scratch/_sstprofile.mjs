// _sstprofile.mjs - the lap every STEP m: distance, x, y, heading, the heading change per 20 m (turn), the surface
import * as L from '../../src/lab.ts';
const id = process.argv[2] || 'sst-lalively', STEP = Number(process.argv[3] || 20);
L.setLevel(id);
const st = L.LEVEL.subtrack, pts = st.pts;
const name = (surf) => Object.keys(L.SURFACES || {}).find((k) => L.SURFACES[k] === surf) || (surf && surf.name) || '?';
let nextAt = 0, last = null;
for (const pt of pts) {
  if (pt.dist < nextAt) continue;
  nextAt += STEP;
  const sec = (st.sectors || []).find((sector) => sector.startDist <= pt.dist && pt.dist <= sector.endDist);
  const turn = last == null ? 0 : Math.atan2(Math.sin(pt.heading - last), Math.cos(pt.heading - last));
  last = pt.heading;
  console.log(`${pt.dist.toFixed(0).padStart(5)}  (${pt.x.toFixed(0).padStart(5)}, ${pt.y.toFixed(0).padStart(5)})  h ${pt.heading.toFixed(2).padStart(5)}  turn ${turn.toFixed(2).padStart(5)}  ${name(sec && sec.surface)}`);
}
