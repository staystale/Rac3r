// fw-apconfig.mjs - builds tools/venues/albertpark.osm.json (what lies within reach of the lap, from
// the raw Overpass downloads) and albertpark.json (the osmvenue config) for Albert Park, Melbourne.
// OSM maps the circuit as ordinary park roads (Aughtie Drive, Lakeside Drive, Albert Road Drive and
// Ross Gregory Drive, no raceway ways), so the lap is "roadRace" pieces, as Moanaco's.
//   node tools/scratch/fw-apconfig.mjs <highways.json> <features.json>
// The lap's last gap, a 36 m link where Aughtie Drive meets its one-way car park stubs, is one extra
// raceway way between the two roads' own end nodes. Run fw-apextras.mjs after, then osmvenue.
import fs from 'node:fs';

const ORIGIN = [-37.8497, 144.9690];
const CLIP = [-900, -1500, 1100, 700];
const REACH_M = 150;
const KEEP_M = 220;
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toGame = (node) => [(node.lon - ORIGIN[1]) * mLon, -(node.lat - ORIGIN[0]) * mLat];
// way id -> piece name, in driving order (clockwise round the lake) from the pit straight
const LAP = [
  [784076847, 'Pit straight'], [987030977, 'Pit exit'], [784076843, 'Turn 1'],
  [784076839, 'Albert Park straight'], [987030969, 'Turn 3'], [784076845, 'Fangio bend'],
  [784077758, 'Aughtie north'], [987030966, 'Aughtie north 2'], [784083210, 'Albert Road Drive'],
  [987030982, 'Albert Road Drive 2'], [1050371045, 'Lakeside hairpin approach'],
  [1013633268, 'Lakeside hairpin'], [1013633269, 'Lakeside north'], [1050342733, 'Lakeside north 2'],
  [1021617920, 'Lakeside north 3'], [1021617874, 'Lakeside north 4'], [15856988, 'Lakeside Drive'],
  [987030967, 'Lakeside Drive 2'], [987030968, 'Lakeside Drive 3'], [784071296, 'Lakeside Drive 4'],
  [979723479, 'Lakeside Drive 5'], [979723477, 'Lakeside Drive 6'], [1253159342, 'Lakeside Drive 7'],
  [979723478, 'Lakeside Drive 8'], [1126808201, 'Lakeside Drive 9'], [987030972, 'Lakeside Drive 10'],
  [987030985, 'Ross Gregory Drive'], [987030974, 'Final chicane'], [987030973, 'Final chicane 2'],
];
const LINK = 'Aughtie link';
// roads left out: a service road that dead-ends on the pit straight's north end (a loose spur
// beside the pit lane) and Albert Road Drive South (a stub at the map's north-west edge)
const SKIP = [26831103, 616254549, 616254550, 616254551, 1021617964, 1324887393];
const highways = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const features = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const lapIds = new Set(LAP.map(([id]) => id));
const lapWays = highways.elements.filter((el) => lapIds.has(el.id));
if (lapWays.length !== LAP.length) throw new Error(`found ${lapWays.length} of ${LAP.length} ways`);
const byId = new Map(lapWays.map((el) => [el.id, el]));
// the link: from the end of Fangio bend to the start of Aughtie north
const linkFrom = byId.get(784076845).geometry.at(-1);
const linkTo = byId.get(784077758).geometry[0];
const linkWay = { type: 'way', id: 'link', tags: { highway: 'raceway', sport: 'motor', name: LINK },
  geometry: [linkFrom, linkTo] };
const lapPoints = [...lapWays, linkWay].flatMap((el) => el.geometry.map(toGame));
const near = ([x, y]) => lapPoints.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 <= KEEP_M ** 2);
const inClip = ([x, y]) => x >= CLIP[0] && x <= CLIP[2] && y >= CLIP[1] && y <= CLIP[3];
const DROP_HIGHWAY = new Set(['footway', 'cycleway', 'path', 'steps', 'corridor']);
const wanted = (el) => {
  const tags = el.tags || {};
  if (tags.amenity === 'parking_space' || tags.railway) return false;
  if (DROP_HIGHWAY.has(tags.highway) && !tags.bridge) return false;
  if (lapIds.has(el.id)) return false;
  return true;
};
const geometryOf = (el) => el.geometry
  || (el.members || []).flatMap((member) => member.geometry || []);
const kept = [];
const seen = new Set();
for (const source of [features, highways]) {
  for (const el of source.elements) {
    if (seen.has(`${el.type}${el.id}`) || !wanted(el)) continue;
    const geometry = el.type === 'node' ? [el] : geometryOf(el);
    const points = geometry.map(toGame);
    if (!points.some(inClip) || !points.some(near)) continue;
    seen.add(`${el.type}${el.id}`);
    kept.push(el);
  }
}
kept.push(...lapWays, linkWay);
const meta = { version: highways.version, generator: `${highways.generator} (within reach of the lap)`,
  osm3s: highways.osm3s };
const header = Object.entries(meta).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
fs.writeFileSync('tools/venues/albertpark.osm.json', `{\n${header.join('\n')}\n  "elements": [\n`
  + kept.map((el) => JSON.stringify(el)).join(',\n') + '\n]}\n');
const names = Object.fromEntries(LAP.map(([id, name]) => [String(id), name]));
names.link = LINK;
const through = [...LAP.map(([, name]) => name)];
through.splice(through.indexOf('Aughtie north'), 0, LINK);
const previous = fs.existsSync('tools/venues/albertpark.json')
  ? JSON.parse(fs.readFileSync('tools/venues/albertpark.json', 'utf8')) : {};
const config = { osm: 'albertpark.osm.json', out: 'src/world/levels/venues/albertpark.ts',
  exportName: 'ALBERTPARK_VENUE', origin: ORIGIN, turnDeg: 0, clip: CLIP, reachM: REACH_M,
  roadRace: LAP.map(([id]) => id), skip: SKIP, rails: [], traps: [], names, parks: true,
  treeNodes: true, leaveOut: ['tunnels', 'homes'], extra: previous.extra || [],
  layouts: { gp: { through, avoid: [] } } };
fs.writeFileSync('tools/venues/albertpark.json', JSON.stringify(config, null, 2) + '\n');
console.log('elements kept', kept.length, 'of', highways.elements.length + features.elements.length);
