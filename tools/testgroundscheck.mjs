// testgroundscheck.mjs - COVERAGE of the grown test grounds (CLAUDE.md sim rule 12), with
// ?testgrounds2 on: every surface in SURFACES has a lane in the Surface Bowling Alley, plus the salt
// lake, water, oil, fuel and milk lanes; every kind of the loose-object tables (cones, stacks,
// animals, cars, debris, parts, stones, plants) is at a lane end, and every kind placed IS a
// collidable loose kind (nothing that is only decoration); the lanes keep the original spacing
// (11 m on a 14 m pitch); the kerb lane is drawn and ridged, the salt lake is the playa look; the liquids
// really lie as wear cells; The Rough Patch has every off-road surface, is at least twice the old
// area, and each sign's text matches the ground it stands by. Fails on any gap.
// node tools/testgroundscheck.mjs
process.env.TESTGROUNDS2 = '1';
const { DEBRIS, OBJ_REST, BROKEN, TOPPLES } = await import('../src/cones/coneConsts.ts');
const { SURFACES } = await import('../src/world/surfaces.ts');
const { ALLEY_LANES } = await import('../src/world/levels/testgrounds-alley.ts');
const { ROUGH_SIGNED_BUMPS, signText, northReachM } =
  await import('../src/world/levels/testgrounds-rough.ts');
const L = await import('../src/lab.ts');
const { solidsFromProps } = await import('../src/world/barriers.ts');
const { layersAt, clearWear, getCell, WEAR_CELL } = await import('../src/world/wear.ts');
const { layLevelLiquids } = await import('../src/world/levelliquids.ts');
// the ground a tyre starts on: a snow, packed snow or ice area is a cover over tarmac
const groundIdAt = (x, y) => layersAt(x, y).area || L.groundAt(x, y).surface.id;

let bad = 0;
const fail = (what) => { bad++; console.log('FAIL', what); };
const note = (what) => console.log('ok  ', what);

// ---- surfaces and the other grounds: one lane each
// (a lane named for a ground counts for it: the SALT LAKE lane is the salt lake's, its ground the
// crust's until ?saltsplit)
const laneSurfaces = ALLEY_LANES.flatMap((lane) => [lane.surface, lane.id]);
// (one water: WET TARMAC is the WATER lane's tarmac under its water, not a lane of its own)
// (WOOD is the Carstle's decks' ground only, ?carstle: the alley keeps its 24 lanes, its look as the
// original)
const noLane = Object.keys(SURFACES).filter((id) => !laneSurfaces.includes(id) && id !== 'wet'
  && id !== 'wood');
for (const id of noLane) fail('surface with no lane: ' + id);
if (!noLane.length) note(`every one of the ${Object.keys(SURFACES).length} surfaces has a lane`);
const LIQUIDS = ['oil', 'fuel', 'milk'];
for (const kind of LIQUIDS) {
  if (!ALLEY_LANES.some((lane) => lane.liquid === kind)) fail('no lane of the liquid ' + kind);
}
if (!ALLEY_LANES.some((lane) => lane.water)) fail('no lane of standing water');
if (!ALLEY_LANES.some((lane) => lane.playa)) fail('no salt lake lane');

// ---- kinds: the universe is every loose-object (collidable) table
// the loose objects with their own pictures (render/objects.ts), not all in a table
const LOOSE_OWN = ['cone', 'tyre', 'tyrestack', 'bale', 'sheep', 'cow', 'banger', 'caravan',
  'podium', 'chevron', 'flag', 'tapepost'];
const loose = new Set([...Object.keys(DEBRIS), ...Object.keys(OBJ_REST), ...TOPPLES,
  ...LOOSE_OWN].filter((kind) => !BROKEN.has(kind)));
const laneKinds = new Set(ALLEY_LANES.flatMap((lane) => lane.kinds));
const missing = [...loose].filter((kind) => !laneKinds.has(kind));
for (const kind of missing) fail('collidable kind with no lane: ' + kind);
for (const kind of laneKinds) {
  if (!loose.has(kind)) fail('placed kind that is not a collidable loose kind: ' + kind);
}
if (!missing.length) note(`${loose.size} collidable kinds, all at a lane end (${laneKinds.size} placed)`);

// ---- the built alley holds what the tables say
L.setLevel('bowling-alley');
const level = L.LEVEL;
const have = new Set((level.cones || []).map((obj) => obj.kind || 'cone'));
// (BILL'S SCRAP's bangers stand as real parked roster cars: the level's bays that name a car)
const scrapCars = (level.bays || []).filter((bay) => bay.carId).length;
if (scrapCars) have.add('banger');
note(`${scrapCars} scrap cars parked as real roster cars`);
for (const kind of laneKinds) if (!have.has(kind)) fail('kind in the lanes but not in the level: ' + kind);
if ((level.props || []).length || (level.barriers || []).length || (level.lamps || []).length) {
  fail('the alley holds props, lamps or barriers: only collidable loose things belong');
}
const zoneIds = new Set((level.zones || []).map((zone) => zone.lane));
for (const lane of ALLEY_LANES) if (!zoneIds.has(lane.id)) fail('lane with no zone: ' + lane.id);
// the original alley's spacing: lanes 11 m wide on a 14 m pitch (a 3 m separator between)
const zonesByY = [...level.zones].sort((one, two) => one.y - two.y);
let spacingBad = 0;
zonesByY.forEach((zone, i) => {
  if (zone.h !== 11) spacingBad++;
  if (i && Math.abs(zone.y - zonesByY[i - 1].y - 14) > 1e-6) spacingBad++;
});
if (spacingBad) fail(`${spacingBad} lanes off the original 11 m / 14 m spacing`);
else note(`${zonesByY.length} lanes, 11 m wide on a 14 m pitch, as the original alley`);
// the kerb lane is drawn (painted concrete) and carries the kerb bumps end to end; the salt lake
// is the continuous playa look
const kerbZone = level.zones.find((zone) => zone.lane === 'kerb');
const kerbBumps = level.bumps.filter((bump) => bump.kind === 'kerb');
const kerbSpan = kerbBumps.reduce((sum, bump) => sum + bump.len, 0);
if (!kerbZone?.art || kerbSpan < 480) {
  fail(`kerb lane not drawn end to end (art ${kerbZone?.art}, ${kerbSpan} m of kerb)`);
} else note(`kerb lane: ${kerbZone.art} with ${kerbSpan} m of red and white kerb`);
if (level.zones.find((zone) => zone.lane === 'saltlake')?.art !== 'playa') {
  fail('salt lake is not the playa look');
}
note(`alley level holds ${level.cones.length} loose objects, ${level.boards.length} boards, `
  + `${level.covers.length} water covers, `
  + `${level.liquids.length} liquid areas`);
// every lane is its own ground end to end
for (const lane of ALLEY_LANES) {
  let wrong = 0;
  for (let x = -240; x <= 240; x += 8) {
    const found = groundIdAt(x, lane.y);
    // a wet lane is a puddle cover over tarmac; standing water a cover over its tarmac
    const isPuddle = found === 'puddle' && (lane.id === 'wet' || lane.water);
    if (found !== lane.surface && !isPuddle) wrong++;
  }
  if (wrong) fail(`lane ${lane.id}: ${wrong} samples of another ground`);
}
// the liquids lie as the game's own cells: each lane's cells hold its liquid, its neighbours' none
clearWear();
layLevelLiquids();
const coverAt = (x, y) => getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), false)?.cover;
for (const lane of ALLEY_LANES) {
  // (a wet lane and the water lane are standing water: the cover 'wet')
  const wanted = lane.liquid || (lane.id === 'wet' || lane.water ? 'wet' : null);
  let wrong = 0;
  for (let x = -240; x <= 240; x += 16) {
    for (const dy of [-4, 0, 4]) if ((coverAt(x, lane.y + dy) || null) !== wanted) wrong++;
  }
  if (wrong) fail(`lane ${lane.id}: ${wrong} wear samples are not ${wanted}`);
}
if (!bad) note('oil, fuel and milk lanes hold their liquid in the wear cells, water and wet lanes '
  + 'their water, the other lanes none');
// the water lane is the scenery water cover (permanent, the game's own puddle)
const water = level.covers.filter((cover) => cover.cover === 'wet' && cover.water);
if (water.length !== ALLEY_LANES.filter((lane) => lane.water).length) fail('water cover count');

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
