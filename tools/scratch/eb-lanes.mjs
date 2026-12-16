process.env.TCMAP='1';
const L = await import('../../src/lab.ts');
L.setLevel('testcentre');
const lv=L.LEVEL;const c={};
lv.lanes.forEach((l,i)=>{const k=String(l.surface?.name??l.surface?.id??JSON.stringify(l.surface).slice(0,30))+' w'+l.width;c[k]=(c[k]||0)+1;});
console.log(c, 'ring w',lv.subtrack.width, 'pts',lv.subtrack.pts.length, 'lanepts', lv.lanes.reduce((s,l)=>s+l.pts.length,0));
