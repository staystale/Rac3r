import { fitted, dists } from './_turinirework_geo.mjs';
const road = fitted.road, d = dists(road);
// signed heading change per 10 m, find turn runs > 100 deg
const hd = (i) => { const n = road[Math.min(road.length-1,i+1)], p = road[Math.max(0,i-1)]; return Math.atan2(n[1]-p[1], n[0]-p[0]); };
let h=[]; let acc=0; h[0]=hd(0); for(let i=1;i<road.length;i++){let dh=hd(i)-hd(i-1);dh=Math.atan2(Math.sin(dh),Math.cos(dh));acc+=dh;h[i]=acc;}
// find cumulative-heading extrema separated by > 100 deg => bends. print heading at each 20 m for the range
const lo=+process.argv[2],hi=+process.argv[3]; let out=[];
for(let m=lo;m<=hi;m+=20){let k=0;while(d[k]<m)k++;out.push(m+':'+(h[k]*57.3).toFixed(0));}
console.log(out.join(' '));
