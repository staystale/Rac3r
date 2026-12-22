// gn-config.mjs - builds tools/venues/montreal.osm.json (what lies within reach of the lap, from
// the raw Overpass download gn-fetch.mjs wrote) and montreal.json (the osmvenue config) for the
// Circuit Gilles Villeneuve (Ile Notre-Dame, Montreal, the current GP layout, 4.361 km, clockwise).
// OSM maps the whole lap as ONE raceway way and the pit lane as another. Every other road is left
// out (as Zandvroom / Imolasses: service roads, the Casino avenue, cycleways, footways). Water kept:
// the Olympic Basin (a named way) and the St Lawrence (relation 1775822, with the islands as holes)
// cut to the lap's surroundings and written as one keyhole outline into the "extra" list.
//   node tools/scratch/gn-config.mjs <all.json>
// Run gn-extras.mjs after, then node tools/osmvenue.mjs tools/venues/montreal.json
import fs from 'node:fs';

const ORIGIN = [45.5057, -73.5260];
const CLIP = [-760, -1300, 860, 1300];
const REACH_M = 160;
const KEEP_M = 200;
// the circuit's mapped walls, fences and Armco within RAIL_M of the lap are its rails
const RAIL_M = 40;
// the St Lawrence is kept as far as this past the lap's bounding box (real m)
const RIVER_MARGIN_M = 250;
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toGame = (node) => [(node.lon - ORIGIN[1]) * mLon, -(node.lat - ORIGIN[0]) * mLat];
const toLatLon = ([x, y]) => ({ lat: +(ORIGIN[0] - y / mLat).toFixed(7),
  lon: +(ORIGIN[1] + x / mLon).toFixed(7) });
const LAP_ID = 136717490;
const PIT_ID = 413000959;
// the mapped pit lane runs 11-14 m beside the pit straight (its middle, nodes PIT_FIRST..PIT_LAST,
// is kept); its own ends, an entry spur that swings 35 m out and an exit that loops round the
// hairpin, kinked the lane (venueaudit, 45 and 37 degrees), so it is joined to the lap by a ramp of
// PIT_RAMP_M real m each end instead, as the system eases a lane's ends onto the road
const PIT_FIRST = Number(process.env.PIT_FIRST || 9);
const PIT_LAST = Number(process.env.PIT_LAST || 16);
const PIT_RAMP_IN_M = Number(process.env.PIT_RAMP_IN || 70);
const PIT_RAMP_OUT_M = Number(process.env.PIT_RAMP_OUT || 70);
const BASIN_ID = 129924946;
const RIVER_ID = 1775822;
// the Wall of Champions is a mapped wall way
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const lapWay = raw.elements.find((el) => el.id === LAP_ID);
for (const el of raw.elements) if (el.id === PIT_ID) el.tags.name = 'Pit Lane';
const lapPoints = lapWay.geometry.map(toGame);
/** The lap's point `metres` along it (real m from its start) and a game point's distance along it. */
const lapCum = [0];
for (let i = 1; i < lapPoints.length; i++)
  lapCum.push(lapCum[i - 1] + Math.hypot(lapPoints[i][0] - lapPoints[i - 1][0],
    lapPoints[i][1] - lapPoints[i - 1][1]));
const lapAt = (metres) => {
  const at = Math.max(1, lapCum.findIndex((value) => value >= metres));
  const frac = (metres - lapCum[at - 1]) / (lapCum[at] - lapCum[at - 1]);
  return [lapPoints[at - 1][0] + (lapPoints[at][0] - lapPoints[at - 1][0]) * frac,
    lapPoints[at - 1][1] + (lapPoints[at][1] - lapPoints[at - 1][1]) * frac];
};
const lapAlong = (point) => {
  let best = Infinity;
  let along = 0;
  for (let i = 1; i < lapPoints.length; i++) {
    const [ax, ay] = lapPoints[i - 1];
    const [bx, by] = lapPoints[i];
    const len2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
    const frac = Math.max(0, Math.min(1, ((point[0] - ax) * (bx - ax) + (point[1] - ay) * (by - ay)) / len2));
    const gap = Math.hypot(point[0] - ax - frac * (bx - ax), point[1] - ay - frac * (by - ay));
    if (gap < best) { best = gap; along = lapCum[i - 1] + frac * Math.sqrt(len2); }
  }
  return along;
};
const pitWay = raw.elements.find((el) => el.id === PIT_ID);
const laneMiddle = pitWay.geometry.slice(PIT_FIRST, PIT_LAST + 1);
const laneGame = [lapAt(lapAlong(toGame(laneMiddle[0])) - PIT_RAMP_IN_M), ...laneMiddle.map(toGame),
  lapAt(lapAlong(toGame(laneMiddle.at(-1))) + PIT_RAMP_OUT_M)];
pitWay.geometry = laneGame.map(toLatLon);
const xs = lapPoints.map((p) => p[0]);
const ys = lapPoints.map((p) => p[1]);
const BOX = [Math.min(...xs) - RIVER_MARGIN_M, Math.min(...ys) - RIVER_MARGIN_M,
  Math.max(...xs) + RIVER_MARGIN_M, Math.max(...ys) + RIVER_MARGIN_M];
const near = ([x, y]) => lapPoints.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 <= KEEP_M ** 2);
const inClip = ([x, y]) => x >= CLIP[0] && x <= CLIP[2] && y >= CLIP[1] && y <= CLIP[3];
const wanted = (el) => {
  const tags = el.tags || {};
  if (el.id === LAP_ID) return false;
  if (el.id === PIT_ID) return true;
  if (el.id === BASIN_ID) return true;
  if (tags.leisure === 'swimming_pool' || tags.amenity === 'parking_space') return false;
  if (tags.highway) return false;
  if (tags.natural === 'coastline' || tags.natural === 'beach' || tags.natural === 'wetland') return false;
  // water: only the basin (named, mapped as a closed way) and the St Lawrence below; the ponds,
  // the canal, the lagoon relation, the Lac des Regates / Lac des Cygnes relations and the
  // untagged natural=water ways are not confirmable at the lap and left out
  if (tags.natural === 'water' || tags.landuse === 'basin' || tags.waterway) return false;
  return true;
};
const geometryOf = (el) => el.geometry
  || (el.members || []).flatMap((member) => (member.geometry || []).filter(Boolean));
const kept = [];
for (const el of raw.elements) {
  if (!wanted(el)) continue;
  const points = geometryOf(el).map(toGame);
  if (points.some(inClip) && points.some(near)) kept.push(el);
}
kept.push(lapWay);

// ---- the St Lawrence: outer ring and island rings joined, cut to BOX, as one keyhole ----
const keyOf = (n) => `${n.lat.toFixed(7)},${n.lon.toFixed(7)}`;
function ringsOf(rel, role) {
  const parts = rel.members.filter((m) => m.role === role && m.geometry)
    .map((m) => m.geometry.filter(Boolean).slice());
  const rings = [];
  while (parts.length) {
    const ring = parts.shift();
    for (let joined = true; joined && keyOf(ring[0]) !== keyOf(ring.at(-1));) {
      joined = false;
      for (const [i, part] of parts.entries()) {
        if (keyOf(part[0]) === keyOf(ring.at(-1))) ring.push(...part.slice(1));
        else if (keyOf(part.at(-1)) === keyOf(ring.at(-1))) ring.push(...part.reverse().slice(1));
        else continue;
        parts.splice(i, 1);
        joined = true;
        break;
      }
    }
    if (keyOf(ring[0]) === keyOf(ring.at(-1))) rings.push(ring.map(toGame));
  }
  return rings;
}
/** Sutherland-Hodgman: a ring cut to one half plane. */
function cutRing(ring, inside, cross) {
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) out.push(cross(a, b));
  }
  return out;
}
const clipToBox = (ring) => {
  const [x0, y0, x1, y1] = BOX;
  const atX = (x) => (a, b) => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])];
  const atY = (y) => (a, b) => [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y];
  let out = cutRing(ring, (p) => p[0] >= x0, atX(x0));
  if (out.length) out = cutRing(out, (p) => p[0] <= x1, atX(x1));
  if (out.length) out = cutRing(out, (p) => p[1] >= y0, atY(y0));
  if (out.length) out = cutRing(out, (p) => p[1] <= y1, atY(y1));
  return out;
};
const river = raw.elements.find((el) => el.id === RIVER_ID);
const outer = ringsOf(river, 'outer').map(clipToBox).filter((ring) => ring.length > 2);
const inner = ringsOf(river, 'inner').map(clipToBox).filter((ring) => ring.length > 2);
// the rings one after the other, each closed, the bridge between them walked twice (an even-odd
// crossing pair at one spot: no water)
const keyhole = [];
for (const ring of [...outer, ...inner]) {
  if (keyhole.length) keyhole.push(keyhole[0]);
  keyhole.push(...ring, ring[0]);
}
keyhole.push(keyhole[0]);
const extra = [{ source: 'OSM relation 1775822 (the St Lawrence), its outer ring and islands cut to '
  + 'the lap\'s surroundings', tags: { natural: 'water', name: 'Saint Lawrence' },
pts: keyhole.map(toLatLon).map(({ lat, lon }) => [lat, lon]) }];

const meta = { version: raw.version, generator: `${raw.generator} (within reach of the lap)`,
  osm3s: raw.osm3s };
const header = Object.entries(meta).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
fs.writeFileSync('tools/venues/montreal.osm.json', `{\n${header.join('\n')}\n  "elements": [\n`
  + kept.map((el) => JSON.stringify(el)).join(',\n') + '\n]}\n');
const nearLap = (el, within) => (el.geometry || []).some((node) => {
  const [x, y] = toGame(node);
  return lapPoints.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 <= within ** 2);
});
const rails = kept.filter((el) => el.tags?.barrier && nearLap(el, RAIL_M)
  && ['guard_rail', 'wall', 'fence', 'tyres', 'retaining_wall'].includes(el.tags.barrier))
  .map((el) => el.id);
const names = { [LAP_ID]: 'Circuit', [PIT_ID]: 'Pit Lane' };
const previous = fs.existsSync('tools/venues/montreal.json')
  ? JSON.parse(fs.readFileSync('tools/venues/montreal.json', 'utf8')) : {};
const config = { osm: 'montreal.osm.json', out: 'src/world/levels/venues/montreal.ts',
  exportName: 'MONTREAL_VENUE', origin: ORIGIN, turnDeg: 0, clip: CLIP, reachM: REACH_M,
  skip: [], rails, traps: [], names, leaveOut: ['tunnels', 'homes'],
  extra: [...extra, ...(previous.extra || []).filter((item) => item.tags?.natural !== 'water')],
  layouts: { gp: { through: ['Circuit'], avoid: [] } } };
fs.writeFileSync('tools/venues/montreal.json', JSON.stringify(config, null, 2) + '\n');
console.log('elements kept', kept.length, 'of', raw.elements.length, 'rails', rails.length,
  'river outer', outer.length, 'inner', inner.length, 'keyhole points', keyhole.length);
