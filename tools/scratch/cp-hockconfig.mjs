// cp-hockconfig.mjs - builds tools/venues/hockenheim.osm.json (the ways within the clip) and
// hockenheim.json (the osmvenue config) from the raw Overpass download.
// node tools/scratch/cp-hockconfig.mjs <raw all.json> [forest.json]
import fs from 'node:fs';
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ORIGIN = [49.3295, 8.5742], CLIP = [-900, -650, 900, 650];
const mLat = 111320, mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toGame = (n) => [(n.lon - ORIGIN[1]) * mLon, -(n.lat - ORIGIN[0]) * mLat];
const inClip = ([x, y]) => x >= CLIP[0] && x <= CLIP[2] && y >= CLIP[1] && y <= CLIP[3];
const kept = raw.elements.filter((el) => el.geometry && el.geometry.some((n) => inClip(toGame(n))));
// the Schwetzinger Hardt (the forest round the circuit, OSM relation 2165864): its outer rings
// run along the circuit's fence, so the forest stands outside it
if (process.argv[3]) kept.push(...JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).elements.filter((el) => el.id === 2165864));
// the pit lane's English name, as the other venues' tag it (osmvenue.mjs reads pit lanes by it)
for (const el of kept) if (el.id === 15446020) el.tags.name = 'Pit Lane';
const osm = { version: raw.version, generator: raw.generator + ' (the ways within the venue clip kept)',
  osm3s: raw.osm3s, elements: kept };
fs.writeFileSync('tools/venues/hockenheim.osm.json', '{\n' + Object.entries(osm).filter(([k]) => k !== 'elements')
  .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n') + '\n  "elements": [\n'
  + kept.map((el) => JSON.stringify(el)).join(',\n') + '\n]}\n');
const NAMES = {
  117568832: 'Suedkurve', 117568833: 'Pit straight', 117568830: 'Ravenol 1', 1386056979: 'Ravenol 2',
  117568831: 'Ravenol exit', 117570493: 'Bernie Ecclestone', 446193573: 'Einfahrt Parabolika',
  117570506: 'Parabolika', 117570503: 'Spitzkehre approach', 117570502: 'Spitzkehre',
  117570507: 'Back straight', 15444543: 'Back straight end', 117570511: 'Mobil 1',
  117570513: 'Mobil 1 exit', 117570496: 'Sachs', 117570499: 'Motodrom entry',
  15446020: 'Pit Lane',
};
const through = [117568832, 117568833, 117568830, 1386056979, 117568831, 117570493, 446193573,
  117570506, 117570503, 117570502, 117570507, 15444543, 117570511, 117570513, 117570496,
  117570499].map((id) => NAMES[id]);
const SKIP_RACE = [22940941, 31318810, 446193574, 446193575, 446193576, 446193577, 1416119746,
  256789036, 339948104];
const near = (el) => el.geometry.some((n) => inClip(toGame(n)));
const rails = kept.filter((el) => ['guard_rail', 'wall'].includes(el.tags?.barrier) && near(el))
  .map((el) => el.id);
const config = { osm: 'hockenheim.osm.json', out: 'src/world/levels/venues/hockenheim.ts',
  exportName: 'HOCKENHEIM_VENUE', origin: ORIGIN, turnDeg: 0, clip: CLIP, reachM: 180,
  skip: SKIP_RACE, rails, traps: [],
  names: Object.fromEntries(Object.entries(NAMES).map(([id, name]) => [String(id), name])),
  extra: [], layouts: { gp: { through, avoid: [] } } };
fs.writeFileSync('tools/venues/hockenheim.json', JSON.stringify(config, null, 2) + '\n');
console.log('ways kept', kept.length, 'rails', rails.length);
