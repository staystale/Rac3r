// n28-chain-haruna.mjs - finds the road from Lake Haruna down to Ikaho in the OSM data (Gunma
// prefectural roads 33 / 15 / 155) as the shortest path over those ways, lists its ways in
// order, its length, heights ends and every hairpin. node tools/scratch/n28-chain-haruna.mjs
import fs from 'node:fs';
const osm = JSON.parse(fs.readFileSync('tools/venues/haruna.osm.json', 'utf8'));
const REFS = new Set(['33', '15', '155', '126']);
const ways = osm.elements.filter((e) => e.tags && REFS.has(e.tags.ref) && e.geometry);
const key = (n) => `${n.lat.toFixed(7)},${n.lon.toFixed(7)}`;
const R = 111320, LAT0 = 36.49, mLon = R * Math.cos(LAT0 * Math.PI / 180);
const xy = (n) => [(n.lon - 138.9) * mLon, (n.lat - LAT0) * R];
const adj = new Map();
const add = (a, b, w, d) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push({ to: b, way: w, d }); };
const nodes = new Map();
for (const way of ways) for (let i = 1; i < way.geometry.length; i++) {
  const a = way.geometry[i - 1], b = way.geometry[i];
  const [ax, ay] = xy(a), [bx, by] = xy(b), d = Math.hypot(bx - ax, by - ay);
  nodes.set(key(a), a); nodes.set(key(b), b);
  add(key(a), key(b), way.id, d); add(key(b), key(a), way.id, d);
}
const nearest = (lat, lon) => { let best = null, bd = Infinity; for (const [k, n] of nodes) { const d = Math.hypot(...xy({ lat, lon }).map((v, i) => v - xy(n)[i])); if (d < bd) { bd = d; best = k; } } return [best, bd]; };
const [from, d1] = nearest(+process.argv[2], +process.argv[3]), [to, d2] = nearest(+process.argv[4], +process.argv[5]);
console.log('ends', from, Math.round(d1), 'm off;', to, Math.round(d2), 'm off');
const dist = new Map([[from, 0]]), prev = new Map(), done = new Set();
for (;;) {
  let here = null; for (const [k, v] of dist) if (!done.has(k) && (here === null || v < dist.get(here))) here = k;
  if (here === null || here === to) break;
  done.add(here);
  for (const e of adj.get(here) || []) { const v = dist.get(here) + e.d; if (v < (dist.get(e.to) ?? Infinity)) { dist.set(e.to, v); prev.set(e.to, { k: here, way: e.way }); } }
}
const path = []; for (let k = to; k !== from; k = prev.get(k).k) path.unshift({ k, way: prev.get(k).way });
path.unshift({ k: from, way: null });
console.log('length m', Math.round(dist.get(to)), 'nodes', path.length);
const order = []; for (const p of path) if (p.way && order.at(-1) !== p.way) order.push(p.way);
console.log('ways', JSON.stringify(order));
fs.writeFileSync('tools/scratch/n28-haruna-path.json', JSON.stringify(path.map((p) => { const n = nodes.get(p.k); return [n.lat, n.lon]; })));
// hairpins: heading change over 5 m steps
const pts = path.map((p) => xy(nodes.get(p.k)));
const res = []; let acc = 0; res.push(pts[0]);
for (let i = 1; i < pts.length; i++) { const [ax, ay] = res.at(-1), [bx, by] = pts[i]; const d = Math.hypot(bx - ax, by - ay); if (d >= 5) res.push(pts[i]); }
let s = 0, turn = 0, start = 0; const hp = [];
const heads = res.slice(1).map((p, i) => Math.atan2(p[1] - res[i][1], p[0] - res[i][0]));
for (let i = 1; i < heads.length; i++) { let dh = heads[i] - heads[i - 1]; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; if (Math.abs(dh) > 0.02) { if (Math.sign(dh) === Math.sign(turn)) turn += dh; else { if (Math.abs(turn) > 2) hp.push([start, i, turn]); turn = dh; start = i; } } else if (Math.abs(turn) > 2 && false) {} }
if (Math.abs(turn) > 2) hp.push([start, heads.length, turn]);
console.log('turns over 115 deg:', hp.map(([a, b, t]) => `${a * 5}-${b * 5} m ${(t * 180 / Math.PI).toFixed(0)}deg @${res[a].map((v) => Math.round(v)).join(',')}`).join(' | '));
