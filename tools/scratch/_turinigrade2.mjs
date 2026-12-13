// _turinigrade2.mjs - Col de Turini's road grade: fitted raw rise, with flattenHairpinRise (the game), and the
// game's own ground (LEVEL.climb read on the road line). node tools/scratch/_turinigrade2.mjs
import * as L from '../../src/lab.ts';
import { TURINI_ROAD, TURINI_RISE } from '../../src/world/levels/venues/turini.ts';
import { fitClimbRoad } from '../../src/world/levels/climbcurves.ts';
import { flattenHairpinRise } from '../../src/world/levels/hairpinrise.ts';
import { writeFileSync } from 'node:fs';
const fitted = fitClimbRoad(TURINI_ROAD, TURINI_RISE), road = fitted.road;
const flat = flattenHairpinRise(road, fitted.rises);
const dist = [0]; for (let i = 1; i < road.length; i++) dist.push(dist[i-1] + Math.hypot(road[i][0]-road[i-1][0], road[i][1]-road[i-1][1]));
const total = dist[dist.length-1];
const at = (rises, d) => { let lo = 0, hi = dist.length-1; while (hi-lo>1) { const m=(lo+hi)>>1; if (dist[m]<=d) lo=m; else hi=m; } const s=(d-dist[lo])/((dist[hi]-dist[lo])||1); return rises[lo]+(rises[hi]-rises[lo])*s; };
const STEP = +(process.env.STEP||5), W = +(process.env.W||10); // grade over W m window, sampled every STEP
function series(f) { const out=[]; for (let d=0; d+W<=total; d+=STEP) out.push({ d, g: (f(d+W)-f(d))/W*100 }); return out; }
// the game's ground
L.setLevel('turini');
const sub = L.LEVEL.subtrack;
const gameF = (d) => { const p = L.onTrack(sub, d, 0, {}); return L.LEVEL.climb(d, p.x, p.y, 0); };
const sets = { raw: series((d)=>at(fitted.rises,d)), flattened: series((d)=>at(flat,d)), game: series(gameF) };
const q = (arr, f) => { const a=arr.map(x=>Math.abs(x.g)).sort((x,y)=>x-y); return a[Math.floor(f*(a.length-1))]; };
console.log('road length', total.toFixed(0), 'm; rise raw', (fitted.rises.at(-1)-fitted.rises[0]).toFixed(1), 'flat', (flat.at(-1)-flat[0]).toFixed(1), 'game', (gameF(total)-gameF(0)).toFixed(1), 'avg grade % raw', ((fitted.rises.at(-1)-fitted.rises[0])/total*100).toFixed(2));
for (const [k, s] of Object.entries(sets)) {
  const over = (t) => s.filter(x=>x.g>t).length*STEP;
  console.log(k.padEnd(10), 'med', q(s,.5).toFixed(1), 'p90', q(s,.9).toFixed(1), 'p99', q(s,.99).toFixed(1), 'max', q(s,1).toFixed(1), '| m>10', over(10), '>15', over(15), '>20', over(20), '>25', over(25), '| min(down)', Math.min(...s.map(x=>x.g)).toFixed(1));
}
// hairpin apexes: find by replicating (heading turn)
const heading=(i)=>{const n=road[Math.min(road.length-1,i+1)],p=road[Math.max(0,i-1)];return Math.atan2(n[1]-p[1],n[0]-p[0]);};
const apexes=[];let lo=0,hi=0;for(let i=0;i<road.length;i++){while(dist[i]-dist[lo]>20)lo++;while(hi<road.length-1&&dist[hi]-dist[i]<20)hi++;const t=Math.abs(Math.atan2(Math.sin(heading(hi)-heading(lo)),Math.cos(heading(hi)-heading(lo))));if(t>=1.75&&(!apexes.length||dist[i]-apexes.at(-1)>40))apexes.push(dist[i]);}
console.log('hairpins', apexes.length, apexes.map(a=>a.toFixed(0)).join(' '));
// stretches over 15 % in game series (merge)
function stretches(s, thr) { const out=[]; let cur=null; for (const x of s) { if (x.g>thr) { if (cur && x.d <= cur.end + STEP) { cur.end = x.d+W; cur.gs.push(x.g); } else { cur={start:x.d,end:x.d+W,gs:[x.g]}; out.push(cur);} } } return out.map(c=>({start:c.start,end:c.end,len:c.end-c.start,max:Math.max(...c.gs),mean:c.gs.reduce((a,b)=>a+b)/c.gs.length})); }
const near = (d)=>{let best=1e9,ai=-1;apexes.forEach((a,i)=>{if(Math.abs(a-d)<Math.abs(best)){best=d-a;ai=i;}});return `HP${ai+1} ${best>=0?'+':''}${best.toFixed(0)}m`;};
for (const k of ['flattened','game']) { console.log('--- stretches >15 % in', k); for (const s of stretches(sets[k], 15).sort((a,b)=>b.max-a.max).slice(0,14)) console.log(`m ${s.start.toFixed(0)}-${s.end.toFixed(0)} len ${s.len.toFixed(0)} max ${s.max.toFixed(1)}% mean ${s.mean.toFixed(1)}% mid-near ${near((s.start+s.end)/2)}`); }
// the hairpin zones' extents
console.log('hairpin zone (+-70 m) metres of road share:', (apexes.length*140/total*100).toFixed(0), '%');
// grade per hairpin interval: mean grade between zones, with and without
let rows=[]; for (let i=0;i<=apexes.length;i++){const a=i?apexes[i-1]+70:0,b=i<apexes.length?apexes[i]-70:total; if(b-a<10)continue; rows.push({a,b,raw:(at(fitted.rises,b)-at(fitted.rises,a))/(b-a)*100,flat:(at(flat,b)-at(flat,a))/(b-a)*100});}
console.log('between-hairpin straights (m a-b, len, raw% -> flattened%):'); for (const r of rows) console.log(`${r.a.toFixed(0)}-${r.b.toFixed(0)} ${(r.b-r.a).toFixed(0)}m ${r.raw.toFixed(1)} -> ${r.flat.toFixed(1)}`);
writeFileSync('tools/scratch/turini/grade.json', JSON.stringify({ total, apexes, raw: sets.raw, flattened: sets.flattened, game: sets.game }));
