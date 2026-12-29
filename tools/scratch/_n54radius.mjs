// _n54radius.mjs <level> <from> <to> - the radius (9 m chord) of the owner's line, EXPERT's driven line and the racing line (plain, share 1) in a stretch
import { L, prepLevel, ownerRows } from './_n54lib.mjs';
import { racingLine } from '../../src/ai/line.ts';
import fs from 'node:fs';
const [levelId, from, to] = process.argv.slice(2);
const lv = prepLevel(levelId), st = lv.st;
const pointAt = (s) => { let lo = 0, hi = st.pts.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (st.pts[mid].dist <= s) lo = mid; else hi = mid; } return st.pts[lo]; };
const xy = (s, lat) => { const p = pointAt(s); return [p.x + p.nx * lat, p.y + p.ny * lat]; };
const radiusOf = (lats, m, span = +(process.env.SPAN || 4)) => { const a = xy(m - span, lats[m - span]), b = xy(m, lats[m]), c = xy(m + span, lats[m + span]);
  const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), ac = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const cross = Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); return cross < 1e-9 ? 1e5 : ab * bc * ac / (2 * cross); };
const own = ownerRows().find((r) => r.time === 64.383).prof.lat;
const ai = Object.values(JSON.parse(fs.readFileSync('C:/Users/Admin/Desktop/G/_ailaps1229b/ai.json')))[0].ranks.find((r) => r.rank === 'EXPERT').prof.lat;
const asLat = (line) => Array.from({ length: Math.ceil(lv.total) }, (_, m) => line.pts[Math.round(m / line.sp) % line.n].off);
const plain = asLat(racingLine(L.LEVEL)), linked = asLat(racingLine(L.LEVEL, null, 1));
const stat = (name, lats) => { const rs = []; for (let m = +from; m <= +to; m++) rs.push(radiusOf(lats, m)); rs.sort((x, y) => x - y);
  console.log(name.padEnd(14), 'R min', rs[0].toFixed(0), 'p10', rs[Math.floor(rs.length * 0.1)].toFixed(0), 'median', rs[rs.length >> 1].toFixed(0), 'speed cap at 12 m/s2 for p10', (Math.sqrt(12 * rs[Math.floor(rs.length * 0.1)]) * 3.6).toFixed(0), 'km/h'); };
console.log('stretch', from, to);
stat('owner', own); stat('EXPERT driven', ai); stat('plain line', plain); stat('linked line 1', linked);
