// gj-near.mjs - which OSM ways of the Red Bull Ring map pass within R real m of a game-m spot
// (the venue audit's coordinates; game m = real m * share 0.5 about the map origin).
//   node tools/scratch/gj-near.mjs <x> <y> [R real m, default 25]
import fs from 'node:fs';

const ORIGIN = [47.2197, 14.7647];
const SHARE = 0.5 * 4318 / 4305;
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toReal = (n) => [(n.lon - ORIGIN[1]) * mLon, -(n.lat - ORIGIN[0]) * mLat];
const [gx, gy] = [Number(process.argv[2]), Number(process.argv[3])];
const radius = Number(process.argv[4] || 25);
const at = [gx / SHARE, gy / SHARE];
const osm = JSON.parse(fs.readFileSync('tools/venues/redbullring.osm.json', 'utf8'));
for (const el of osm.elements) {
  const pts = (el.geometry || []).map(toReal);
  const gap = Math.min(...pts.map(([x, y]) => Math.hypot(x - at[0], y - at[1])));
  if (gap <= radius) console.log(el.id, Math.round(gap), JSON.stringify(el.tags || {}).slice(0, 110));
}
