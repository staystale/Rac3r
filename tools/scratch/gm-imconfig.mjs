// gm-imconfig.mjs - builds tools/venues/imola.osm.json (what lies within reach of the lap, from
// the raw Overpass download) and imola.json (the osmvenue config) for the Autodromo Enzo e Dino
// Ferrari (Imola, Italy), the current Grand Prix layout. OSM maps the circuit as raceway ways with
// the corner numbers and the pit lane; the Variante Bassa chicane ways (the other layout's line)
// are left out. Every other road is dropped (as Interlagoon did).
//   node tools/scratch/gm-imconfig.mjs <all.json>
// Run gm-imextras.mjs after, then node tools/osmvenue.mjs tools/venues/imola.json
import fs from 'node:fs';

const ORIGIN = [44.3440, 11.7140];
const CLIP = [-1400, -560, 1350, 1300];
const REACH_M = 160;
const KEEP_M = 200;
// the circuit's mapped fences and walls within RAIL_M of the lap are its rails
const RAIL_M = 40;
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toGame = (node) => [(node.lon - ORIGIN[1]) * mLon, -(node.lat - ORIGIN[0]) * mLat];
// way id -> piece name, in driving order (anticlockwise) from the pit straight
const LAP = [
  [1021771403, 'Pit straight'], [1025616645, 'Start straight'], [1025616644, 'Tamburello approach'],
  [1025616638, 'Tamburello 1'], [1025616639, 'Tamburello 2'], [1021771405, 'Tamburello 3'],
  [1021771398, 'Villeneuve straight'], [1025616640, 'Villeneuve 1'], [1021771397, 'Villeneuve 2'],
  [1021771396, 'Tosa approach'], [1021771395, 'Tosa'], [1025616642, 'Tosa exit'],
  [1021771394, 'Piratella climb'], [1025616643, 'Piratella approach'], [1025616641, 'Piratella 1'],
  [7920430, 'Piratella 2'], [1021771393, 'Acque Minerali approach'],
  [1025616657, 'Acque Minerali 1'], [1021771400, 'Acque Minerali 2'],
  [1025616656, 'Acque Minerali 3'], [1021771399, 'Alta straight'], [1021771402, 'Gresini 1'],
  [1025616655, 'Gresini 2'], [1025616653, 'Alta exit'], [1025616654, 'Rivazza approach'],
  [1021771401, 'Rivazza descent'], [1025616652, 'Rivazza 1 entry'], [1025616651, 'Rivazza 1'],
  [1025616650, 'Rivazza 2'], [1021771404, 'Rivazza 3'], [1025616648, 'Rivazza exit'],
  [1025616649, 'Pit straight approach'],
];
// ways left out: the Variante Bassa chicane (the other layout's way past the pit straight)
const SKIP = [176764793, 1025616646, 1025616647];
const PIT_LANE_ID = 196368195;
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const lapIds = new Set(LAP.map(([id]) => id));
const lapWays = raw.elements.filter((el) => lapIds.has(el.id));
if (lapWays.length !== LAP.length) throw new Error(`found ${lapWays.length} of ${LAP.length} ways`);
const lapPoints = lapWays.flatMap((el) => el.geometry.map(toGame));
const near = ([x, y]) => lapPoints.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 <= KEEP_M ** 2);
const inClip = ([x, y]) => x >= CLIP[0] && x <= CLIP[2] && y >= CLIP[1] && y <= CLIP[3];
// no road kept: the park avenue (Viale dei Colli) runs into the infield and ends at nothing once
// the map is clipped, the rest are service tracks, loose fragments and town streets, so every
// non-raceway road is left out (as Interlagoon's were)
const DROP_HIGHWAY = new Set(['footway', 'cycleway', 'path', 'steps', 'corridor', 'pedestrian']);
// water kept: the river Santerno and the pond / reservoir beside the circuit (not the works' basins)
const DROP_WATER = new Set(['wastewater', 'basin', 'canal']);
const skip = new Set(SKIP);
const wanted = (el) => {
  const tags = el.tags || {};
  if (skip.has(el.id) || lapIds.has(el.id)) return false;
  if (tags.leisure === 'swimming_pool' || tags.amenity === 'parking_space') return false;
  if (DROP_HIGHWAY.has(tags.highway) && !tags.bridge) return false;
  if (tags.highway && tags.highway !== 'raceway') return false;
  if (tags.natural === 'water' && DROP_WATER.has(tags.water)) return false;
  return true;
};
const geometryOf = (el) => el.geometry
  || (el.members || []).flatMap((member) => member.geometry || []);
const kept = [];
for (const el of raw.elements) {
  if (!wanted(el)) continue;
  const points = (el.type === 'node' ? [el] : geometryOf(el)).map(toGame);
  if (points.some(inClip) && points.some(near)) kept.push(el);
}
kept.push(...lapWays);
const meta = { version: raw.version, generator: `${raw.generator} (within reach of the lap)`,
  osm3s: raw.osm3s };
const header = Object.entries(meta).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
fs.writeFileSync('tools/venues/imola.osm.json', `{\n${header.join('\n')}\n  "elements": [\n`
  + kept.map((el) => JSON.stringify(el)).join(',\n') + '\n]}\n');
const nearLap = (el, within) => (el.geometry || []).some((node) => {
  const [x, y] = toGame(node);
  return lapPoints.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 <= within ** 2);
});
const rails = kept.filter((el) => el.tags?.barrier && nearLap(el, RAIL_M)).map((el) => el.id);
const names = Object.fromEntries(LAP.map(([id, name]) => [String(id), name]));
names[String(PIT_LANE_ID)] = 'Pit Lane';
const previous = fs.existsSync('tools/venues/imola.json')
  ? JSON.parse(fs.readFileSync('tools/venues/imola.json', 'utf8')) : {};
const config = { osm: 'imola.osm.json', out: 'src/world/levels/venues/imola.ts',
  exportName: 'IMOLA_VENUE', origin: ORIGIN, turnDeg: 0, clip: CLIP, reachM: REACH_M,
  skip: [], rails, traps: [], names, parks: true, treeNodes: true, leaveOut: ['tunnels', 'homes'],
  extra: previous.extra || [],
  layouts: { gp: { through: LAP.map(([, name]) => name), avoid: [] } } };
fs.writeFileSync('tools/venues/imola.json', JSON.stringify(config, null, 2) + '\n');
console.log('elements kept', kept.length, 'of', raw.elements.length, 'rails', rails.length);
