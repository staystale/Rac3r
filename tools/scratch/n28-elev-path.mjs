// n28-elev-path.mjs - heights along a lat/lon path (JSON [[lat, lon], ...]) every STEP real m:
// Open Topo Data (read-only, generic User-Agent). node tools/scratch/n28-elev-path.mjs <path.json> <dataset> <step m> <out.json>
import fs from 'node:fs';
const [pathFile, dataset, stepText, out] = process.argv.slice(2);
const STEP = Number(stepText), path = JSON.parse(fs.readFileSync(pathFile, 'utf8'));
const RAD = Math.PI / 180, R = 6371008.8;
const samples = [];
let carry = 0, along = 0;
for (let i = 1; i < path.length; i++) {
  const [a1, o1] = path[i - 1], [a2, o2] = path[i];
  const dy = (a2 - a1) * RAD * R, dx = (o2 - o1) * RAD * R * Math.cos(a1 * RAD), len = Math.hypot(dx, dy);
  for (let t = carry; t < len; t += STEP) samples.push({ s: along + t, lat: a1 + (a2 - a1) * t / len, lon: o1 + (o2 - o1) * t / len });
  carry = ((carry - len) % STEP + STEP) % STEP;
  along += len;
}
for (let i = 0; i < samples.length; i += 100) {
  const query = samples.slice(i, i + 100).map((s) => `${s.lat.toFixed(6)},${s.lon.toFixed(6)}`).join('|');
  let body = null;
  for (let attempt = 0; attempt < 3 && !(body && body.status === 'OK'); attempt++) {
    const res = await fetch(`https://api.opentopodata.org/v1/${dataset}?locations=${query}`, { headers: { 'User-Agent': 'map-tool/1.0' } });
    body = await res.json().catch(() => null);
    if (!(body && body.status === 'OK')) await new Promise((r) => setTimeout(r, 3000));
  }
  if (!(body && body.status === 'OK')) throw new Error(JSON.stringify(body).slice(0, 200));
  body.results.forEach((entry, k) => { samples[i + k].h = entry.elevation; });
  await new Promise((r) => setTimeout(r, 1200));
}
fs.writeFileSync(out, JSON.stringify(samples));
console.log(samples.length, 'length', Math.round(along), samples.filter((s, i) => i % 20 === 0).map((s) => `${Math.round(s.s)}:${s.h}`).join(' '));
