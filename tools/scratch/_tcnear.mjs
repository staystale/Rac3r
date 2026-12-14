process.env.TCMAP='1';
const L = await import('../../src/lab.ts');
L.setLevel('testcentre');
const [x,y,r]=process.argv.slice(2).map(Number);
for (const s of L.LEVEL.solids) if (Math.hypot(s.x-x,s.y-y)<r) console.log('solid',s.kind,s.x.toFixed(1),s.y.toFixed(1),s.w,s.h,s.rot.toFixed(2));
for (const l of (L.LEVEL.lamps||[])) if (Math.hypot(l.x-x,l.y-y)<r) console.log('lamp',JSON.stringify(l).slice(0,80));
for (const b of L.LEVEL.barriers) for (const p of b.pts) if (Math.hypot(p[0]-x,p[1]-y)<r) { console.log('barrier',b.kind,p); break; }
