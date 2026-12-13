import { fitted, dists, nearLeg } from './_turinirework_geo.mjs';
const road = fitted.road, d = dists(road);
// apexes as hairpinrise.ts
const H=1.75, S=40; const heading=(i)=>{const n=road[Math.min(road.length-1,i+1)],p=road[Math.max(0,i-1)];return Math.atan2(n[1]-p[1],n[0]-p[0]);};
const ap=[]; let lo=0,hi=0;
for(let i=0;i<road.length;i++){while(d[i]-d[lo]>S/2)lo++;while(hi<road.length-1&&d[hi]-d[i]<S/2)hi++;
 const t=Math.abs(Math.atan2(Math.sin(heading(hi)-heading(lo)),Math.cos(heading(hi)-heading(lo))));
 if(t>=H&&(!ap.length||d[i]-ap[ap.length-1].d>S))ap.push({i,d:d[i]});}
// gap between the two legs 20 m before and after the apex, and 40
const at=(m)=>{let k=0;while(k<road.length-1&&d[k]<m)k++;return road[k];};
console.log('apexes',ap.length);
for(let k=0;k<ap.length;k++){const a=ap[k];const row=[a.d.toFixed(0)];
 for(const o of [10,20,30,45,60]){const p=at(a.d-o),q=at(a.d+o);row.push(o+':'+Math.hypot(p[0]-q[0],p[1]-q[1]).toFixed(1));}
 row.push('next apex +'+(k+1<ap.length?(ap[k+1].d-a.d).toFixed(0):'-'));console.log(row.join('  '));}
// crossings
const cr=[];for(let i=0;i<road.length-1;i++)for(let j=i+20;j<road.length-1;j++){
 const [a,b,c,e]=[road[i],road[i+1],road[j],road[j+1]];
 const r=[b[0]-a[0],b[1]-a[1]],s=[e[0]-c[0],e[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-9)continue;
 const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;
 if(t>=0&&t<=1&&u>=0&&u<=1)cr.push([d[i].toFixed(0),d[j].toFixed(0),(a[0]+t*r[0]).toFixed(0),(a[1]+t*r[1]).toFixed(0)]);}
console.log('crossings',JSON.stringify(cr));
