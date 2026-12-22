// gk-config.mjs - builds tools/venues/zandvoort.osm.json (what lies within reach of the lap, from
// the raw Overpass download gk-fetch.mjs wrote) and zandvoort.json (the osmvenue config) for
// Circuit Zandvoort (the Netherlands, the GP layout, 4.259 km, clockwise). OSM maps the circuit as
// raceway ways with the corner names; the mapped "Pitstraat" is the pit lane. The few short
// raceway links inside the circuit (the old chicane bypasses) are left out, and so is every
// other road (as Interlagoon: service tracks, fragments and town streets that end at nothing).
//   node tools/scratch/gk-config.mjs <all.json>
// Run gk-extras.mjs after, then node tools/osmvenue.mjs tools/venues/zandvoort.json
import fs from 'node:fs';

const ORIGIN = [52.3888, 4.5409];
const CLIP = [-500, -650, 1050, 800];
const REACH_M = 160;
const KEEP_M = 200;
// the circuit's mapped fences, walls and Armco within RAIL_M of the lap are its rails
const RAIL_M = 40;
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toGame = (node) => [(node.lon - ORIGIN[1]) * mLon, -(node.lat - ORIGIN[0]) * mLat];
// way id -> piece name, in driving order (clockwise) from the start straight
const LAP = [
  [1311522211, 'Start straight'], [1311522212, 'Tarzanbocht'], [1313671989, 'Tarzan exit'],
  [1311522213, 'Gerlach approach'], [1313671990, 'Gerlach approach 2'], [1311522214, 'Gerlachbocht'],
  [1311522215, 'Gerlach exit'], [1311522216, 'Hugenholtzbocht'], [1311522217, 'Hunserug'],
  [1311522218, 'Slotemakerbocht'], [1311566938, 'Slotemaker exit'], [1311566937, 'Scheivlak'],
  [1313671991, 'Scheivlak exit'], [1311566939, 'Hondenvlak'], [1313671992, 'Hondenvlak exit'],
  [1311566940, 'Mastersbocht'], [1311710253, 'Masters exit'], [24626850, 'Masters link'],
  [1311765615, 'Back straight'], [1311802779, 'Hans Ernst'], [1311822339, 'Hans Ernst exit'],
  [1311822340, 'Kumhobocht'], [1311822341, 'Kumho exit'], [1311879069, 'Arie Luyendykbocht'],
];
const PIT_ID = 38144527;
// raceways that are not the GP lap: the short links inside the circuit (the old chicane bypasses)
const SKIP = [23285808, 23285868, 24627114];
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const lapIds = new Set(LAP.map(([id]) => id));
const lapWays = raw.elements.filter((el) => lapIds.has(el.id));
if (lapWays.length !== LAP.length) throw new Error(`found ${lapWays.length} of ${LAP.length} ways`);
for (const el of raw.elements) if (el.id === PIT_ID) el.tags.name = 'Pit Lane';
const lapPoints = lapWays.flatMap((el) => el.geometry.map(toGame));
const near = ([x, y]) => lapPoints.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 <= KEEP_M ** 2);
const inClip = ([x, y]) => x >= CLIP[0] && x <= CLIP[2] && y >= CLIP[1] && y <= CLIP[3];
const skip = new Set(SKIP);
// every other road is left out (service tracks, fragments, paths, the town's streets); the pit
// lane (a raceway) stays; a footbridge stays
const wanted = (el) => {
  const tags = el.tags || {};
  if (skip.has(el.id) || lapIds.has(el.id)) return false;
  if (tags.leisure === 'swimming_pool' || tags.amenity === 'parking_space') return false;
  if (tags.highway && tags.highway !== 'raceway') return false;
  if (tags.natural === 'coastline' || tags.natural === 'beach') return false;
  // water: only the golf course's tagged water hazard is a pond the map confirms; the other
  // natural=water polygons (the 3dShapes import, no water=pond tag), the multipolygon lake and the
  // infiltration basin are left out (round 2: if in doubt, drop)
  if (tags.natural === 'water' && tags.golf !== 'water_hazard') return false;
  if (tags.landuse === 'basin') return false;
  return true;
};
const geometryOf = (el) => el.geometry
  || (el.members || []).flatMap((member) => member.geometry || []);
const kept = [];
for (const el of raw.elements) {
  if (!wanted(el)) continue;
  const points = geometryOf(el).map(toGame);
  if (points.some(inClip) && points.some(near)) kept.push(el);
}
kept.push(...lapWays);
const meta = { version: raw.version, generator: `${raw.generator} (within reach of the lap)`,
  osm3s: raw.osm3s };
const header = Object.entries(meta).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
fs.writeFileSync('tools/venues/zandvoort.osm.json', `{\n${header.join('\n')}\n  "elements": [\n`
  + kept.map((el) => JSON.stringify(el)).join(',\n') + '\n]}\n');
const nearLap = (el, within) => (el.geometry || []).some((node) => {
  const [x, y] = toGame(node);
  return lapPoints.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 <= within ** 2);
});
const rails = kept.filter((el) => el.tags?.barrier && nearLap(el, RAIL_M)
  && ['guard_rail', 'wall', 'fence', 'tyres'].includes(el.tags.barrier)).map((el) => el.id);
const names = Object.fromEntries(LAP.map(([id, name]) => [String(id), name]));
const previous = fs.existsSync('tools/venues/zandvoort.json')
  ? JSON.parse(fs.readFileSync('tools/venues/zandvoort.json', 'utf8')) : {};
const config = { osm: 'zandvoort.osm.json', out: 'src/world/levels/venues/zandvoort.ts',
  exportName: 'ZANDVOORT_VENUE', origin: ORIGIN, turnDeg: 0, clip: CLIP, reachM: REACH_M,
  skip: [], rails, traps: previous.traps || [], names, leaveOut: ['tunnels', 'homes'],
  extra: previous.extra || [],
  layouts: { gp: { through: LAP.map(([, name]) => name), avoid: [] } } };
fs.writeFileSync('tools/venues/zandvoort.json', JSON.stringify(config, null, 2) + '\n');
console.log('elements kept', kept.length, 'of', raw.elements.length, 'rails', rails.length);
