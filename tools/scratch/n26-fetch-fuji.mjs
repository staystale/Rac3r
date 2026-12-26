// n26-fetch-fuji.mjs - raw Overpass download for Fuji Speedway (read-only, generic User-Agent).
//   node tools/scratch/n26-fetch-fuji.mjs <out.json>
import fs from 'node:fs';
const BBOX = '35.350,138.900,35.390,138.950';
const query = `[out:json][timeout:120];(way["highway"](${BBOX});way["barrier"](${BBOX});`
  + `way["building"](${BBOX});way["natural"](${BBOX});way["landuse"](${BBOX});way["leisure"](${BBOX});`
  + `way["amenity"](${BBOX});way["surface"](${BBOX});way["man_made"](${BBOX});`
  + `relation["natural"](${BBOX});relation["landuse"](${BBOX});relation["leisure"](${BBOX}););out geom;`;
for (let attempt = 0; attempt < 3; attempt++) {
  const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST',
    headers: { 'User-Agent': 'map-tool/1.0', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'data=' + encodeURIComponent(query), signal: AbortSignal.timeout(150000) }).catch((e) => ({ ok: false, status: String(e) }));
  if (res.ok) {
    const body = await res.text();
    fs.writeFileSync(process.argv[2], body);
    console.log('ok', body.length, JSON.parse(body).elements.length);
    process.exit(0);
  }
  console.log('attempt', attempt, res.status);
  await new Promise((r) => setTimeout(r, 20000));
}
process.exit(1);
