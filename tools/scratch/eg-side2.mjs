// eg-side2.mjs - which of the Test Centre's circular lanes the road graph left open (no browser)
import * as L from '../../src/lab.ts';
import { allLanes } from '../../src/world/levels/tcroads.ts';
import { roadSideAt } from '../../src/missions/roadside.ts';
L.setLevel('testcentre');
const lanes = allLanes();
let open = 0;
lanes.forEach((lane, index) => {
  const first = lane.pts[0], last = lane.pts[lane.pts.length - 1];
  if (lane.pts.length > 12 && Math.hypot(first[0] - last[0], first[1] - last[1]) < 1
    && (first[0] !== last[0] || first[1] !== last[1])) {
    open++;
    console.log('lane', index, 'centre-ish', first.map((one) => one.toFixed(1)).join(','),
      'gap', Math.hypot(first[0] - last[0], first[1] - last[1]));
  }
});
console.log('circular lanes whose first and last point differ:', open, 'of', lanes.length);
void roadSideAt;
process.exit(0);
