import * as L from '../../src/lab.ts';
L.setLevel('turini'); const sub = L.LEVEL.subtrack; const f = (d) => { const p = L.onTrack(sub, d, 0, {}); return L.LEVEL.climb(d, p.x, p.y, 0); };
const a = +process.argv[2], b = +process.argv[3]; const out = []; for (let d = a; d <= b; d += 5) out.push(d + ':' + ((f(d + 5) - f(d)) / 5 * 100).toFixed(0) + '%/h' + f(d).toFixed(1)); console.log(out.join(' '));
