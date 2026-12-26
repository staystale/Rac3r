import * as L from '../../src/lab.ts';
L.setLevel(process.argv[2] || 'knobhill-drift');
const lv = L.LEVEL, st = lv.subtrack;
console.log('lap', st.totalDist.toFixed(1), 'spawn', JSON.stringify(lv.spawn), 'lanes', lv.lanes.map((l)=>l.pts.length+'@'+l.pts[0].map(Math.round)+' w'+l.width).join(' | '));
console.log('zones', JSON.stringify(lv.drift?.zones?.map(z=>z.at.toFixed(0))));
const last = lv.barriers.slice(-3);
for (const b of last) {
  const hits = b.pts.map(([x,y]) => (lv.lanes||[]).findIndex(ln => ln.pts.some(([a,c],i)=>{const q=ln.pts[i+1]; if(!q)return false; const dx=q[0]-a,dy=q[1]-c,l2=dx*dx+dy*dy||1e-6; let t=((x-a)*dx+(y-c)*dy)/l2; t=Math.max(0,Math.min(1,t)); return Math.hypot(x-a-dx*t,y-c-dy*t)<=ln.width/2-0.1;})));
  console.log(b.kind, b.pts[0].map(Math.round), b.pts.at(-1).map(Math.round), 'lane idx', hits.join(','));
}
const sp = lv.subtrack.pts;
for (const z of lv.drift.zones) { const p = sp.find((q) => q.dist >= z.at); console.log('zone', z.at.toFixed(0), p.x.toFixed(0), p.y.toFixed(0), 'h', p.heading.toFixed(2)); }
for (const d of [0, 100, 200, 300, 400]) { const p = sp.find((q) => q.dist >= d); console.log('lap', d, p.x.toFixed(0), p.y.toFixed(0)); }
console.log('first pt', sp[0].x.toFixed(0), sp[0].y.toFixed(0), 'start real', (sp[0].x/0.5).toFixed(0), (sp[0].y/0.5).toFixed(0));
