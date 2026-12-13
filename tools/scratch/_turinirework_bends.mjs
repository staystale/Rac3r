import { bends, road as oldRoad, d as oldD, H as oldH } from './_turinirework_signs.mjs';
import { dists } from './_turinirework_geo.mjs';
import { readFileSync } from 'node:fs';
const neu = JSON.parse(readFileSync('tools/scratch/turini/rework/road-new.json', 'utf8')).road, d = dists(neu);
const hd=(r,i)=>{const n=r[Math.min(r.length-1,i+1)],p=r[Math.max(0,i-1)];return Math.atan2(n[1]-p[1],n[0]-p[0]);};
const H=[hd(neu,0)]; for(let i=1;i<neu.length;i++){let dh=hd(neu,i)-hd(neu,i-1);dh=Math.atan2(Math.sin(dh),Math.cos(dh));H.push(H[i-1]+dh);}
const f=(b)=>b.map(o=>o.d+(o.deg>0?'R':'L')+Math.abs(o.deg)).join(' ');
console.log('OLD', f(bends())); console.log('NEW', f(bends(neu,d,H)));
