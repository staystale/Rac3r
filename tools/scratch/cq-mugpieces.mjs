import { MUGELLO_VENUE as D } from '../../src/world/levels/venues/mugello.ts';
console.log(JSON.stringify(D.layouts));
for (const p of D.pieces) { let len = 0; for (let i = 1; i < p.pts.length; i++) len += Math.hypot(p.pts[i][0]-p.pts[i-1][0], p.pts[i][1]-p.pts[i-1][1]);
  console.log(p.name, len.toFixed(0), JSON.stringify(p.pts[0]), JSON.stringify(p.pts[p.pts.length-1])); }
console.log(Object.keys(D).join(' '));
console.log(JSON.stringify(D.pitLanes).slice(0,400));
console.log(JSON.stringify(D.stands.map(s=>s.pts||s)).slice(0,600));
