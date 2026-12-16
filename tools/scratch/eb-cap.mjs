process.env.TCMAP='1';process.env.PARKEDSYS='1';process.env.TCPARK='1';
const L = await import('../../src/lab.ts');
L.setLevel('testcentre');
const level=L.LEVEL;
let len=0;for(const lane of level.lanes){let l=0;for(let i=1;i<lane.pts.length;i++)l+=Math.hypot(lane.pts[i][0]-lane.pts[i-1][0],lane.pts[i][1]-lane.pts[i-1][1]);len+=l;}
console.log('lanes',level.lanes.length,'len',len.toFixed(0));
const bays=level.bays;const by={};for(const b of bays){const k=b.lot+'/'+b.kind+(b.car?'/car':'');by[k]=(by[k]||0)+1;}
console.log('bays',bays.length,'withcar',bays.filter(b=>b.car).length,'reserved',bays.filter(b=>b.reserved).length);console.log(by);
let rl=0;const p=level.subtrack.pts;for(let i=1;i<p.length;i++)rl+=Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y);console.log('ring',rl.toFixed(0));
console.log(JSON.stringify(level.learners));
console.log('carId bays',bays.filter(b=>b.carId).length);
