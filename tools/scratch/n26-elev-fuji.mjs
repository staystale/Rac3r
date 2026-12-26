// n26-elev-fuji.mjs - heights along the Fudji drift lap (SRTM 30 m via Open Topo Data, read-only,
// generic User-Agent): samples the layout every 50 real m. node tools/scratch/n26-elev-fuji.mjs <out.json>
import fs from 'node:fs';
import { FUJIDRIFT_VENUE as data } from '../../src/world/levels/venues/fujidrift.ts';
const ORIGIN = [35.3717, 138.9270];
const mLat = 111320, mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const pts = [];
for (const [name, dir] of data.layouts.drift) {
  const piece = data.pieces.find((entry) => entry.name === name);
  const line = dir > 0 ? piece.pts : piece.pts.slice().reverse();
  pts.push(...line);
}
const samples = [];
let carry = 0;
for (let i = 1; i < pts.length; i++) {
  const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay);
  for (let t = carry; t < len; t += 50) samples.push([ax + (bx - ax) * t / len, ay + (by - ay) * t / len]);
  carry = ((carry - len) % 50 + 50) % 50;
}
const loc = (point) => `${(ORIGIN[0] - point[1] / mLat).toFixed(6)},${(ORIGIN[1] + point[0] / mLon).toFixed(6)}`;
const heights = [];
for (let i = 0; i < samples.length; i += 100) {
  const query = samples.slice(i, i + 100).map(loc).join('|');
  let body = null;
  for (let attempt = 0; attempt < 3 && !(body && body.status === 'OK'); attempt++) {
    const res = await fetch(`https://api.opentopodata.org/v1/srtm30m?locations=${query}`,
      { headers: { 'User-Agent': 'map-tool/1.0' } });
    body = await res.json().catch(() => null);
    if (!(body && body.status === 'OK')) await new Promise((r) => setTimeout(r, 3000));
  }
  if (!(body && body.status === 'OK')) throw new Error(JSON.stringify(body).slice(0, 200));
  heights.push(...body.results.map((entry) => entry.elevation));
}
fs.writeFileSync(process.argv[2], JSON.stringify(samples.map((point, i) =>
  ({ x: +point[0].toFixed(1), y: +point[1].toFixed(1), h: heights[i] }))));
console.log(samples.length, Math.min(...heights), Math.max(...heights));
