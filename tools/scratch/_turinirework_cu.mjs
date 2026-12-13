import { fitted, dists } from './_turinirework_geo.mjs';
import { picture } from './turini/rework/pics.mjs';
const [a, b, name] = [+process.argv[2], +process.argv[3], process.argv[4]];
const d = dists(fitted.road); const seg = fitted.road.filter((_, i) => d[i] >= a - 60 && d[i] <= b + 60);
const xs = seg.map(p=>p[0]), ys=seg.map(p=>p[1]); const pad=40;
let bb={x0:Math.min(...xs)-pad,x1:Math.max(...xs)+pad,y0:Math.min(...ys)-pad,y1:Math.max(...ys)+pad};
picture(`tools/scratch/turini/rework/${name}.png`, [fitted.road], { w: 1000, h: 1000, bbox: bb, limit: 22, labelEvery: 100, fs:3, tick:3, every: +(process.env.TICK||100) });
console.log(JSON.stringify(bb));
