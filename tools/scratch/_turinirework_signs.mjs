// signed hairpin list from the UNWRAPPED heading (the wrapped window flips near 180 deg)
import { fitted, dists } from './_turinirework_geo.mjs';
export const road = fitted.road, d = dists(road);
const hd=(i)=>{const n=road[Math.min(road.length-1,i+1)],p=road[Math.max(0,i-1)];return Math.atan2(n[1]-p[1],n[0]-p[0]);};
export const H=[hd(0)]; for(let i=1;i<road.length;i++){let dh=hd(i)-hd(i-1);dh=Math.atan2(Math.sin(dh),Math.cos(dh));H.push(H[i-1]+dh);}
export function bends(road_=road, d_=d, H_=H, win=40, minDeg=100) {
  const turn=[];let lo=0,hi=0;for(let i=0;i<road_.length;i++){while(d_[i]-d_[lo]>win/2)lo++;while(hi<road_.length-1&&d_[hi]-d_[i]<win/2)hi++;turn.push(H_[hi]-H_[lo]);}
  const out=[];for(let i=1;i<road_.length-1;i++){if(Math.abs(turn[i])*57.3>minDeg&&Math.abs(turn[i])>=Math.abs(turn[i-1])&&Math.abs(turn[i])>Math.abs(turn[i+1])){if(out.length&&d_[i]-out[out.length-1].d<30)continue;out.push({i,d:Math.round(d_[i]),deg:Math.round(turn[i]*57.3)});}}
  return out; }
if (process.argv[1].endsWith('_turinirework_signs.mjs')) console.log(bends().map(o=>o.d+(o.deg>0?'R':'L')+Math.abs(o.deg)).join(' '));
