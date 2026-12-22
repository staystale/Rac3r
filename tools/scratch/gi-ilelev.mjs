// gi-ilelev.mjs - heights along the Interlagos lap (SRTM 30 m via Open Topo Data, read-only):
// samples the layout every 100 real m and writes lap-sample heights.
// node tools/scratch/gi-ilelev.mjs <out.json>
import fs from 'node:fs';
import { lapLine, ORIGIN, STEP_M } from './gi-illap.mjs';

const mLat = 111320, mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const every = Math.round(100 / STEP_M);
const samples = lapLine().filter((_, i) => i % every === 0);
const loc = (p) => `${(ORIGIN[0] - p[1] / mLat).toFixed(6)},${(ORIGIN[1] + p[0] / mLon).toFixed(6)}`;
const heights = [];
for (let i = 0; i < samples.length; i += 100) {
  const q = samples.slice(i, i + 100).map(loc).join('|');
  const body = await (await fetch(`https://api.opentopodata.org/v1/srtm30m?locations=${q}`,
    { headers: { 'User-Agent': 'map-tool/1.0' }, signal: AbortSignal.timeout(60000) })).json();
  if (body.status !== 'OK') throw new Error(JSON.stringify(body).slice(0, 200));
  heights.push(...body.results.map((r) => r.elevation));
}
fs.writeFileSync(process.argv[2], JSON.stringify(samples.map((p, i) => ({ x: +p[0].toFixed(1), y: +p[1].toFixed(1), h: heights[i] }))));
console.log(samples.length, Math.min(...heights), Math.max(...heights));

