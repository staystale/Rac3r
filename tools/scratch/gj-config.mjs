// gj-config.mjs - builds tools/venues/redbullring.osm.json (the ways within the clip) and
// redbullring.json (the osmvenue config) for the Red Bull Ring (Spielberg, Austria) from a raw
// Overpass download (highways, barriers, buildings, woods, parking, leisure; out geom).
//   node tools/scratch/gj-config.mjs <raw all.json>
// Then gj-traps.mjs (the gravel traps), then osmvenue: node tools/osmvenue.mjs tools/venues/redbullring.json
import fs from 'node:fs';

const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ORIGIN = [47.2197, 14.7647];
const CLIP = [-1150, -950, 750, 400];
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toGame = (n) => [(n.lon - ORIGIN[1]) * mLon, -(n.lat - ORIGIN[0]) * mLat];
const inClip = ([x, y]) => x >= CLIP[0] && x <= CLIP[2] && y >= CLIP[1] && y <= CLIP[3];
const DROP = (el) => el.tags?.leisure === 'swimming_pool';
const kept = raw.elements.filter((el) => el.geometry && !DROP(el)
  && el.geometry.some((n) => inClip(toGame(n))));
// the pit lane's English name, as the other venues tag it (osmvenue.mjs reads pit lanes by it)
for (const el of kept) if (el.id === 289111668) el.tags.name = 'Pit Lane';
const meta = { version: raw.version, generator: `${raw.generator} (the ways within the venue clip kept)`,
  osm3s: raw.osm3s };
fs.writeFileSync('tools/venues/redbullring.osm.json', '{\n'
  + Object.entries(meta).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')
  + '\n  "elements": [\n' + kept.map((el) => JSON.stringify(el)).join(',\n') + '\n]}\n');
// the lap in driving order from the start straight (clockwise): the straight, Turn 1, the climb,
// Remus, the Schonberg straight, Schlossgold, Rauch, Wurth, the long straight, Rindt, Red Bull Mobile
const NAMES = {
  822592410: 'Start straight', 822592403: 'Niki Lauda Kurve', 822592404: 'Climb to Remus',
  347958266: 'Remus', 822592398: 'Schoenberg straight', 822592399: 'Schlossgold',
  822592400: 'Schlossgold exit', 822592401: 'Rauch', 822592402: 'Rauch exit',
  822592405: 'Wuerth', 822592406: 'Wuerth straight', 822592407: 'Rindt', 822592408: 'Rindt exit',
  822592409: 'Red Bull Mobile', 289111668: 'Pit Lane',
};
const LAP = [822592410, 822592403, 822592404, 347958266, 822592398, 822592399, 822592400, 822592401,
  822592402, 822592405, 822592406, 822592407, 822592408, 822592409];
// raceways that are not the GP lap: the Sudschleife, the MotoGP long-lap loop and chicane, the
// motocross courses and the loose links between them
const lapIds = new Set([...LAP, 289111668]);
const SKIP = raw.elements.filter((el) => el.tags?.highway === 'raceway' && !lapIds.has(el.id)
  && kept.includes(el)).map((el) => el.id);
// map ways the venue audit flags (a tyre row in a stand, a service road ending in nothing or
// doubled behind the pits): left out, found with gj-near.mjs
const LEFT_OUT = [1187843388, 1187845230, 118398759, 380480403, 262847502, 262847503, 1187847638,
  703209832];
SKIP.push(...LEFT_OUT);
const near = (el) => el.geometry.some((n) => inClip(toGame(n)));
const rails = kept.filter((el) => ['guard_rail', 'wall', 'fence', 'tyres'].includes(el.tags?.barrier)
  && near(el)).map((el) => el.id);
// (the gravel traps written by gj-traps.mjs stay)
const previous = fs.existsSync('tools/venues/redbullring.json')
  ? JSON.parse(fs.readFileSync('tools/venues/redbullring.json', 'utf8')) : {};
const config = { osm: 'redbullring.osm.json', out: 'src/world/levels/venues/redbullring.ts',
  exportName: 'REDBULLRING_VENUE', origin: ORIGIN, turnDeg: 0, clip: CLIP, reachM: 200,
  skip: SKIP, rails, traps: [],
  names: Object.fromEntries(Object.entries(NAMES).map(([id, name]) => [String(id), name])),
  extra: previous.extra || [], layouts: { gp: { through: LAP.map((id) => NAMES[id]), avoid: [] } } };
fs.writeFileSync('tools/venues/redbullring.json', JSON.stringify(config, null, 2) + '\n');
console.log('ways kept', kept.length, 'skipped raceways', SKIP.length, 'rails', rails.length);
