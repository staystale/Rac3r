// n28-fetch-haruna.mjs - raw Overpass download for the Mount Haruna road (read-only, generic
// User-Agent): every highway way in the box. node tools/scratch/n28-fetch-haruna.mjs <out.json>
import fs from 'node:fs';
const BBOX = '36.450,138.840,36.530,138.950';
const query = `[out:json][timeout:120];(way["highway"](${BBOX}););out geom;`;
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
