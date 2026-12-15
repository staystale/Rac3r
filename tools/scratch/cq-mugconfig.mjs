// cq-mugconfig.mjs - builds tools/venues/mugello.osm.json (the ways within the clip, plus the two
// woods) and mugello.json (the osmvenue config) from the raw Overpass downloads.
// node tools/scratch/cq-mugconfig.mjs <all ways.json> <woods relations.json>
import fs from 'node:fs';
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ORIGIN = [43.9970, 11.3707], CLIP = [-800, -750, 800, 750];
const mLat = 111320, mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toGame = (n) => [(n.lon - ORIGIN[1]) * mLon, -(n.lat - ORIGIN[0]) * mLat];
const inClip = ([x, y]) => x >= CLIP[0] && x <= CLIP[2] && y >= CLIP[1] && y <= CLIP[3];
const kept = raw.elements.filter((el) => el.geometry && el.geometry.some((n) => inClip(toGame(n))));
// the woods: relation 9849812 (east of the circuit) and 17460046 (the big forest, its rings
// that reach the clip)
kept.push(...JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).elements);
for (const el of kept) if (el.id === 197788411) el.tags.name = 'Pit Lane';
const osm = { version: raw.version, generator: raw.generator + ' (the ways within the venue clip kept)',
  osm3s: raw.osm3s, elements: kept };
fs.writeFileSync('tools/venues/mugello.osm.json', '{\n' + Object.entries(osm).filter(([k]) => k !== 'elements')
  .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n') + '\n  "elements": [\n'
  + kept.map((el) => JSON.stringify(el)).join(',\n') + '\n]}\n');
// the loop's raceways, named: the corners by their OSM names (the game's Italian originals are
// the map's), the unnamed joins as p<id>
const SKIP = [339812262, 339812263, 355791355, 355791356, 355791358, 612264998];
const raceways = kept.filter((el) => el.tags?.highway === 'raceway' && el.id !== 197788411
  && !SKIP.includes(el.id));
const names = {};
for (const el of raceways) names[String(el.id)] = el.tags.short_name || `p${el.id}`;
names['197788411'] = 'Pit Lane';
const through = raceways.filter((el) => el.tags.short_name).map((el) => el.tags.short_name);
const config = { osm: 'mugello.osm.json', out: 'src/world/levels/venues/mugello.ts',
  exportName: 'MUGELLO_VENUE', origin: ORIGIN, turnDeg: 0, clip: CLIP, reachM: 180,
  skip: SKIP, rails: [], traps: [], names, extra: [], layouts: { gp: { through, avoid: [] } } };
fs.writeFileSync('tools/venues/mugello.json', JSON.stringify(config, null, 2) + '\n');
console.log('ways kept', kept.length, 'raceways', raceways.length);
