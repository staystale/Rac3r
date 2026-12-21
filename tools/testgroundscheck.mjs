// testgroundscheck.mjs - COVERAGE of the grown test grounds (CLAUDE.md sim rule 12), with
// ?testgrounds2 on: every surface in SURFACES has a lane in the Surface Bowling Alley, and every
// kind a car can hit (the loose-object tables, the solid props, the lamps, the barrier kinds, the
// crash tables) is in a lane, in the prop yard, or on YARD_EXEMPT with a reason; the level really
// holds what its tables say; The Rough Patch has every off-road surface, is at least twice the
// old area, and each sign's text matches the ground it stands by. Fails on any gap.
// node tools/testgroundscheck.mjs
import { readFileSync } from 'node:fs';

process.env.TESTGROUNDS2 = '1';
const { BIG_HIT_CHANCE } = await import('../src/physics/punctures.ts');
const { DEBRIS, OBJ_REST, BROKEN } = await import('../src/cones/coneConsts.ts');
const { CRASH_MATERIAL } = await import('../src/crashmaterials.ts');
const { SURFACES } = await import('../src/world/surfaces.ts');
const { ALLEY_LANES } = await import('../src/world/levels/testgrounds-alley.ts');
const { YARD_KINDS, YARD_EXEMPT } = await import('../src/world/levels/testgrounds-yard.ts');
const { ROUGH_SIGNED_BUMPS, signText, northReachM } =
  await import('../src/world/levels/testgrounds-rough.ts');
const L = await import('../src/lab.ts');
const { solidsFromProps } = await import('../src/world/barriers.ts');
const { layersAt } = await import('../src/world/wear.ts');
// the ground a tyre starts on: a snow, packed snow or ice area is a cover over tarmac
const groundIdAt = (x, y) => layersAt(x, y).area || L.groundAt(x, y).surface.id;

let bad = 0;
const fail = (what) => { bad++; console.log('FAIL', what); };
const note = (what) => console.log('ok  ', what);

// ---- surfaces: one lane each
const laneIds = ALLEY_LANES.map((lane) => lane.id);
const noLane = Object.keys(SURFACES).filter((id) => !laneIds.includes(id));
for (const id of noLane) fail('surface with no lane: ' + id);
if (!noLane.length) note(`every one of the ${Object.keys(SURFACES).length} surfaces has a lane`);

// ---- kinds: the universe is every table a car's hit can name
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const types = read('../src/world/types.ts');
const barrierKinds = [...(/export type BarrierKind = ([^;]*);/.exec(types)?.[1] ?? '')
  .matchAll(/'([a-z]+)'/g)].map((match) => match[1]);
// the solid prop kinds: every case / kind test of world/barriers.ts's solid builders
const solidsSource = read('../src/world/barriers.ts');
const solidKinds = [...solidsSource.matchAll(/case '([a-z]+)'/g)].map((match) => match[1])
  .concat([...solidsSource.matchAll(/prop\.kind === '([a-z]+)'/g)].map((match) => match[1]));
// the loose objects with their own pictures (render/objects.ts), not all in a table
const LOOSE_OWN = ['cone', 'tyre', 'tyrestack', 'bale', 'sheep', 'cow', 'banger', 'caravan',
  'podium', 'chevron', 'flag', 'tapepost'];
const universe = new Set([...Object.keys(BIG_HIT_CHANCE), ...barrierKinds, ...solidKinds,
  ...Object.keys(DEBRIS), ...Object.keys(OBJ_REST), ...Object.keys(CRASH_MATERIAL), ...LOOSE_OWN]);
const laneKinds = new Set(ALLEY_LANES.flatMap((lane) => lane.kinds));
const placed = new Set([...laneKinds, ...YARD_KINDS]);
const exempt = new Set([...Object.keys(YARD_EXEMPT), ...BROKEN]);
const missing = [...universe].filter((kind) => !placed.has(kind) && !exempt.has(kind));
for (const kind of missing) fail('kind with no lane, spot or exemption: ' + kind);
for (const kind of Object.keys(YARD_EXEMPT)) {
  if (!universe.has(kind)) fail('exempt kind that is in no table (stale): ' + kind);
  if (placed.has(kind)) fail('kind both placed and exempt: ' + kind);
}
for (const kind of placed) if (!universe.has(kind)) fail('placed kind in no table: ' + kind);
if (!missing.length) {
  note(`${universe.size} kinds: ${laneKinds.size} in lanes, ${YARD_KINDS.length} in the yard, `
    + `${exempt.size} exempt with a reason`);
}

// ---- the built alley holds what the tables say
L.setLevel('bowling-alley');
const level = L.LEVEL, alleySolids = solidsFromProps(level.props || []);
const have = new Set([...(level.cones || []).map((obj) => obj.kind || 'cone'),
  ...(level.props || []).map((prop) => prop.kind), ...(level.lamps || []).map((lamp) => lamp.kind),
  ...(level.barriers || []).map((barrier) => barrier.kind)]);
for (const kind of placed) if (!have.has(kind)) fail('kind in the tables but not in the level: ' + kind);
const zoneIds = new Set((level.zones || []).map((zone) => zone.lane));
for (const id of laneIds) if (!zoneIds.has(id)) fail('lane with no zone: ' + id);
note(`alley level holds ${level.cones.length} loose objects, ${level.props.length} props, `
  + `${level.lamps.length} lamps, ${level.barriers.length} barriers, ${level.boards.length} boards`);
// every lane is its own surface end to end
for (const lane of ALLEY_LANES) {
  let wrong = 0;
  for (let x = -240; x <= 240; x += 8) {
    const found = groundIdAt(x, lane.y);
    // a wet lane is a puddle cover over tarmac
    if (found !== lane.id && !(lane.id === 'wet' && found === 'puddle')) wrong++;
  }
  if (wrong) fail(`lane ${lane.id}: ${wrong} samples of another surface`);
}

// no solid, lamp or barrier point stands in a lane (the lanes' band, with the lane's half width)
const laneTop = Math.min(...ALLEY_LANES.map((lane) => lane.y)) - 5.5;
const laneBottom = Math.max(...ALLEY_LANES.map((lane) => lane.y)) + 5.5;
const inLanes = (x, y, reach) => y + reach > laneTop && y - reach < laneBottom && x > -250 && x < 250;
let inside = 0;
for (const solid of alleySolids) if (inLanes(solid.x, solid.y, solid.r || 0)) inside++;
for (const lamp of level.lamps || []) if (inLanes(lamp.x, lamp.y, 1)) inside++;
for (const barrier of level.barriers || [])
  for (const [x, y] of barrier.pts) if (inLanes(x, y, 0)) inside++;
if (inside) fail(`${inside} solids, lamps or barrier points stand in a lane`);
else note(`${alleySolids.length} solids, ${level.lamps.length} lamps and every barrier point are clear of the lanes`);

// ---- the rough patch
L.setLevel('rough-patch');
const rough = L.LEVEL;
const bounds = rough.bounds, area = (bounds.x1 - bounds.x0) * (bounds.y1 - bounds.y0);
const OLD_AREA = 520 * 210;
if (area < 2 * OLD_AREA) fail(`rough patch only ${(area / OLD_AREA).toFixed(2)}x the old area`);
else note(`rough patch ${bounds.x1 - bounds.x0} x ${bounds.y1 - bounds.y0} m = ${area} m2, `
  + `${(area / OLD_AREA).toFixed(2)}x the old ${OLD_AREA}`);
const WANTED = ['grass', 'grassShort', 'grassLong', 'bush', 'mud', 'thickMud', 'sand', 'gravel',
  'dirt', 'salt', 'snow', 'packedSnow', 'ice'];
const seen = new Set();
for (let x = bounds.x0 + 10; x <= bounds.x1 - 10; x += 3)
  for (let y = bounds.y0 + 20; y <= bounds.y1 - 10; y += 3) seen.add(groundIdAt(x, y));
for (const id of WANTED) if (!seen.has(id)) fail('rough patch has no ' + id);
note('rough patch grounds: ' + [...seen].sort().join(' '));
// a sign for each signed bump, its text the ground's own height
const TOL_M = 0.8;
let signs = 0;
for (const bump of ROUGH_SIGNED_BUMPS) {
  const sign = rough.props.find((prop) => prop.kind === 'board' && prop.x === bump.x
    && prop.y < bump.y && bump.y - prop.y < 80);
  if (!sign) { fail(`no sign at ${bump.kind} ${bump.x},${bump.y}`); continue; }
  signs++;
  const reach = northReachM(bump);
  let actual;
  if (bump.kind === 'ramp' || bump.kind === 'table') {
    let top = -Infinity;
    for (let along = -bump.len / 2; along <= bump.len / 2; along += 1)
      top = Math.max(top, L.heightAt(bump.x + along, bump.y));
    actual = top - L.heightAt(bump.x - bump.len / 2 - 4, bump.y);
  } else {
    let ring = 0;
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      ring += L.heightAt(bump.x + Math.cos(angle) * reach, bump.y + Math.sin(angle) * reach);
    }
    actual = L.heightAt(bump.x, bump.y) - ring / steps;
  }
  const quoted = Number(sign.label.replace(/[^0-9.\-]/g, ''));
  const sameSign = (quoted < 0) === (actual < 0);
  if (!sameSign || Math.abs(Math.abs(actual) - Math.abs(quoted)) > TOL_M) {
    fail(`sign "${sign.label}" at ${bump.kind} ${bump.x},${bump.y}: the ground reads ${actual.toFixed(2)} m`);
  }
  if (sign.label !== signText(Number(quoted))) fail('sign text not canonical: ' + sign.label);
}
// the signs (solid boards) stand off the dirt roads and off every other hill's footprint
const roads = rough.zones.filter((zone) => zone.surface.id === 'dirt');
let badSigns = 0;
for (const solid of solidsFromProps(rough.props || [])) {
  const onRoad = roads.some((zone) => Math.abs(solid.x - zone.x) < zone.w / 2 + solid.r
    && Math.abs(solid.y - zone.y) < zone.h / 2 + solid.r);
  const onBump = rough.bumps.some((bump) => bump.kind !== 'washboard' && bump.x !== solid.x
    && Math.hypot(solid.x - bump.x, solid.y - bump.y) < Math.sqrt(bump.reach2) - 2);
  if (onRoad || onBump) { badSigns++; console.log('     sign at', solid.x, solid.y, onRoad ? 'on a road' : 'on a hill'); }
}
if (badSigns) fail(`${badSigns} signs stand on a road or a hill`);
note(`${signs} of ${ROUGH_SIGNED_BUMPS.length} signed hills, dips and jumps have a sign that `
  + `matches the ground within ${TOL_M} m`);
console.log(bad ? `testgroundscheck: ${bad} FAIL` : 'testgroundscheck: OK');
process.exit(bad ? 1 : 0);
