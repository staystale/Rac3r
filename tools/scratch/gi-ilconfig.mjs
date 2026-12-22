// gi-ilconfig.mjs - builds tools/venues/interlagos.osm.json (what lies within reach of the lap, from
// the raw Overpass download) and interlagos.json (the osmvenue config) for the Autodromo Jose Carlos
// Pace (Interlagos, Sao Paulo). OSM maps the circuit as raceway ways with the corner numbers; the
// mapped "Pit Lane" is a long way that runs on round half the lap, so the lane is laid instead
// (gi-ilextras.mjs). Extra raceways (the karting track, the drag strip, an old Bico de Pato line)
// are left out.
//   node tools/scratch/gi-ilconfig.mjs <all.json>
// Run gi-ilextras.mjs after, then node tools/osmvenue.mjs tools/venues/interlagos.json
import fs from 'node:fs';

const ORIGIN = [-23.7036, -46.6997];
const CLIP = [-450, -950, 850, 500];
const REACH_M = 160;
const KEEP_M = 200;
// the circuit's mapped fences and walls within RAIL_M of the lap are its rails (the rest are the
// neighbours' property walls)
const RAIL_M = 40;
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toGame = (node) => [(node.lon - ORIGIN[1]) * mLon, -(node.lat - ORIGIN[0]) * mLat];
// way id -> piece name, in driving order (anticlockwise) from the foot of the Subida dos Boxes
const LAP = [
  [190164733, 'Pit straight'], [138567241, 'Reta principal'], [131439569, 'Senna S 1'],
  [189535473, 'Senna S 2'], [807691487, 'Senna S 3'], [138566995, 'Curva do Sol'],
  [138567001, 'Reta Oposta'], [138566996, 'Descida do Lago'], [807691486, 'Descida do Lago 2'],
  [138567000, 'Lago straight'], [138566997, 'Ferradura'], [138566994, 'Laranjinha'],
  [138567002, 'Pinheirinho approach'], [190164735, 'Esse'], [138566998, 'Pinheirinho'],
  [138566993, 'Bico de Pato'], [190164734, 'Mergulho'], [138566999, 'Mergulho exit'],
  [138567236, 'Juncao'], [189535472, 'Juncao 2'], [190164736, 'Juncao exit'], [138567242, 'Cafe'],
  [190164737, 'Cafe exit'], [138567239, 'Subida dos Boxes'], [138567234, 'Subida dos Boxes 2'],
];
// ways left out: the karting track, the drag strip and its pit lane, the circuit's own mapped
// "Pit Lane" (a long way over half the lap: laid again), a loose old line and a stub
const SKIP = [138424048, 138424049, 138424050, 138424051, 138424052, 138424053, 138424054,
  138424056, 138424057, 164060478, 164060479, 164060480, 542523197, 542523198, 542523199, 769110801,
  33779109, 638329117, 189535481, 191577955];
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const lapIds = new Set(LAP.map(([id]) => id));
const lapWays = raw.elements.filter((el) => lapIds.has(el.id));
if (lapWays.length !== LAP.length) throw new Error(`found ${lapWays.length} of ${LAP.length} ways`);
const lapPoints = lapWays.flatMap((el) => el.geometry.map(toGame));
const near = ([x, y]) => lapPoints.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 <= KEEP_M ** 2);
const inClip = ([x, y]) => x >= CLIP[0] && x <= CLIP[2] && y >= CLIP[1] && y <= CLIP[3];
// the one road kept: the avenue past the pits (a real continuous road); every other road in reach
// is a service track, a loose fragment or a town street that ends at nothing, so it is left out
const KEPT_ROAD = 'Avenida Interlagos';
const DROP_HIGHWAY = new Set(['footway', 'cycleway', 'path', 'steps', 'corridor', 'pedestrian']);
const skip = new Set(SKIP);
const wanted = (el) => {
  const tags = el.tags || {};
  if (skip.has(el.id) || lapIds.has(el.id)) return false;
  if (tags.leisure === 'swimming_pool' || tags.amenity === 'parking_space') return false;
  if (DROP_HIGHWAY.has(tags.highway) && !tags.bridge) return false;
  if (tags.highway && tags.name !== KEPT_ROAD) return false;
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
fs.writeFileSync('tools/venues/interlagos.osm.json', `{\n${header.join('\n')}\n  "elements": [\n`
  + kept.map((el) => JSON.stringify(el)).join(',\n') + '\n]}\n');
const nearLap = (el, within) => (el.geometry || []).some((node) => {
  const [x, y] = toGame(node);
  return lapPoints.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 <= within ** 2);
});
const rails = kept.filter((el) => el.tags?.barrier && nearLap(el, RAIL_M)).map((el) => el.id);
const names = Object.fromEntries(LAP.map(([id, name]) => [String(id), name]));
const previous = fs.existsSync('tools/venues/interlagos.json')
  ? JSON.parse(fs.readFileSync('tools/venues/interlagos.json', 'utf8')) : {};
const config = { osm: 'interlagos.osm.json', out: 'src/world/levels/venues/interlagos.ts',
  exportName: 'INTERLAGOS_VENUE', origin: ORIGIN, turnDeg: 0, clip: CLIP, reachM: REACH_M,
  skip: [], rails, traps: [], names, parks: true, treeNodes: true, leaveOut: ['tunnels', 'homes'],
  extra: previous.extra || [],
  layouts: { gp: { through: LAP.map(([, name]) => name), avoid: [] } } };
fs.writeFileSync('tools/venues/interlagos.json', JSON.stringify(config, null, 2) + '\n');
console.log('elements kept', kept.length, 'of', raw.elements.length, 'rails', rails.length);
