// rivallookscheck.mjs - node test of ?rivallooks (src/rivallooks.ts, game/gridlook.ts):
// every rival's look can be made by the player for the same car (the paint shop's and rims
// screen's colours, the sticker editor's spots and brands: liverypicks.ts), pros wear three
// contrasting colours, no road car wears a sponsor, a driver looks the same each time, and a dealt
// grid keeps clear of the player's colour with no two cars alike. node tools/rivallookscheck.mjs
// node tools/rivallookscheck.mjs ranks: the six ranks (?ranklooks); no argument: the three types
const ranked = process.argv[2] === 'ranks';
for (const name of [...(ranked ? ['RANKLOOKS'] : []), 'STICKERS', 'RIVALLOOKS', 'MORECIRCUITS', 'STORYEVENTS', 'STORY', 'ARDS',
  'MOREEVENTS', 'STREETRACES', 'LAGUNASECA', 'HARUNAPASS', 'MORECLIMBS', 'IMOLA', 'ZANDVOORT',
  'REDBULLRING', 'INTERLAGOS', 'EARLYEVENTS', 'REPLADDER', 'FRONTRUNNERS', 'RIVALMIX2']) {
  process.env[name] = '1';
}
const R = await import('../src/rivallooks.ts');
const { PAINT_PICKS, RIM_PICKS, SPOKE_PICKS, spotsOnCar } = await import('../src/liverypicks.ts');
const { colourDistance, CLOSE_SHADES } = await import('../src/game/gridlook.ts');
const G = await import('../src/game/grid.ts');
const { game, shared } = await import('../src/game/state.ts');
const { PALETTE, applyLivery, spec: makeSpec } = await import('../src/cars.ts');
const { rimColour } = await import('../src/carpaint.ts');
const { DRIVER_NAMES, STREET_NAMES } = await import('../src/drivernames.ts');
const S = await import('../src/stickers.ts');
const E = await import('../src/story/events.ts');
const { kindsByRep } = await import('../src/story/rivalmix2.ts');
const { roadIdOf } = await import('../src/raceversions.ts');
const { setActiveLevel } = await import('../src/world/state.ts');
S.setStickersOn(true);

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const TYPES = ['rookie', 'amateur', 'pro'], SCENES = ['street', 'banger', 'club', 'big'];
const names = [...DRIVER_NAMES, ...STREET_NAMES];
while (names.length < 200) names.push('Driver ' + names.length);
const events = E.EVENTS.filter((each) => each.rivals && each.venues.length);
const cars = [...new Set(events.flatMap((event) => E.poolOf(event).map(roadIdOf)))];
const wearable = new Set(S.wearableBrands().map((brand) => brand.id));

/**
 * What a drawn car wears that the player could not pick for it.
 * @param spec the car's spec, painted
 * @param carId its road id
 * @returns the parts (empty: the shop can make it)
 */
function notInShop(spec, carId) {
  const out = ['paint', 'trim', 'third'].filter((part) => !PAINT_PICKS.includes(spec[part]));
  const rims = RIM_PICKS.find((pick) => (rimColour(pick)
    ?? applyLivery(makeSpec(carId), null).rim) === spec.rim);
  if (rims === undefined) out.push('rim ' + spec.rim);
  if (!SPOKE_PICKS.includes(spec.spokes)) out.push('spokes ' + spec.spokes);
  const stickers = S.stickersInLooks(spec.stickers), spots = spotsOnCar(carId).map(({ id }) => id);
  for (const [spot, brand] of Object.entries(stickers)) {
    if (!spots.includes(spot) || !wearable.has(brand)) out.push(spot + ' ' + brand);
  }
  // (the marks hold nothing beside what the editor would write)
  if (spec.stickers !== S.stickerLooks(stickers)) out.push('marks ' + spec.stickers);
  // the shop's own function, given those picks, paints the same car
  const made = applyLivery(makeSpec(carId), { paint: spec.paint, trim: spec.trim, third: spec.third,
    rims, spokes: spec.spokes, stickers });
  for (const part of ['paint', 'trim', 'third', 'rim', 'spokes', 'stickers']) {
    if (made[part] !== spec[part]) out.push('made ' + part);
  }
  return out;
}

const RANKS = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
const SIZE = { local: 1, national: 2, big: 3, tyre: 3, top: 4, maker: 0 };
const { SPONSOR_BRANDS } = await import('../src/sponsors.ts');
const { climbOfSkill } = await import('../src/story/careerramp.ts');
const { rankAt } = await import('../src/story/ranks.ts');
const { RIM_FINISH } = await import('../src/carpaint.ts');
const { visibleSpotsOf } = await import('../src/stickervisible.ts');

/** The six ranks (?ranklooks): STICKERS tell the rank (filled spots 0 to 5, one more each rank,
 * bigger brands), PAINT does not (every rank varied), every look makeable, the same each time. */
function rankChecks() {
  const sizeOf = (id) => SIZE[SPONSOR_BRANDS.find((each) => each.id === id).tier];
  const withScreen = cars.filter((carId) => spotsOnCar(carId).length === 5);
  const bad = { shop: new Set(), same: new Set(), ladder: new Set(), big: new Set(),
    scene: new Set(), colours: new Set() };
  const mean = Object.fromEntries(RANKS.map((rank) => [rank, { count: 0, size: 0, n: 0,
    bonnet: 0, schemes: {}, shiny: 0, colours: 0 }]));
  let looks = 0;
  for (const name of names) for (const [at, rank] of RANKS.entries()) {
    const counts = new Set();
    for (const scene of SCENES) {
      const body = R.favouritesOf(name, rank, scene)[0];
      const rival = { name, type: rank, scene, carId: withScreen[0] };
      const livery = R.liveryOf(rival, body);
      if (JSON.stringify(livery) !== JSON.stringify(R.liveryOf(rival, body))) bad.same.add(name);
      const worn = Object.values(livery.stickers);
      counts.add(worn.length);
      const shown = visibleSpotsOf(rival.carId);
      if (worn.length !== Math.min(at, shown.length)) bad.ladder.add(rank + ' ' + worn.length);
      if (worn.some((id) => sizeOf(id) > [0, 1, 2, 3, 3, 4][at])) bad.big.add(rank + ' ' + worn);
      const row = mean[rank];
      if (scene === 'club') {
        row.count += worn.length;
        row.size += worn.reduce((sum, id) => sum + sizeOf(id), 0) / Math.max(1, worn.length);
        row.bonnet += livery.stickers.bonnet ? sizeOf(livery.stickers.bonnet) : 0;
        row.n++;
        const key = [body, livery.trim, livery.third].join();
        row.schemes[key] = (row.schemes[key] ?? 0) + 1;
        if ([livery.trim, livery.third].some((each) => [RIM_FINISH.gold, RIM_FINISH.chrome]
          .includes(each))) row.shiny++;
        row.colours += new Set([body, livery.trim, livery.third]).size;
      }
      const all = [...new Set([body, livery.trim, livery.third])];
      for (const [i, one] of all.entries()) for (const two of all.slice(i + 1)) {
        if (colourDistance(one, two) < CLOSE_SHADES) bad.colours.add(rank + ' ' + all);
      }
      for (const carId of cars) {
        const dressed = R.liveryOf({ ...rival, carId }, body), seen = visibleSpotsOf(carId);
        const spots = Object.keys(dressed.stickers);
        // (one more spot that SHOWS on the car each rank, the best ones first)
        if (spots.length !== Math.min(at, seen.length)
          || !spots.every((spot) => seen.slice(0, at).includes(spot))) {
          bad.ladder.add(carId + ' ' + rank + ' ' + spots);
        }
        const spec = applyLivery(makeSpec(carId), dressed);
        const missing = notInShop(spec, carId);
        looks++;
        if (missing.length) bad.shop.add(carId + ' ' + missing.join(' '));
      }
    }
    // the scene never changes how many
    if (counts.size > 1) bad.scene.add(name + ' ' + rank + ' ' + [...counts]);
  }
  check(looks + ' ranked looks: all can be made in the shop', !bad.shop.size,
    [...bad.shop].slice(0, 4).join('; '));
  check('the same each time', !bad.same.size, [...bad.same].slice(0, 4).join(', '));
  check('STRICT LADDER: one more spot that SHOWS on the car at each rank (0 to 5, a shape with '
    + 'four ends at four), at every scene incl. the road',
    !bad.ladder.size && !bad.scene.size, [...bad.ladder, ...bad.scene].slice(0, 5).join('; '));
  check('brands never above the rank size (rookie none, local, national, big, big, top)',
    !bad.big.size, [...bad.big].slice(0, 4).join('; '));
  check('colours of one car well apart', !bad.colours.size, [...bad.colours].slice(0, 4).join(';'));
  const rows = RANKS.map((rank) => mean[rank]);
  console.log('     by rank: ' + RANKS.map((rank, i) => rank + ' spots '
    + (rows[i].count / rows[i].n).toFixed(1) + ' bonnet size ' + (rows[i].bonnet / rows[i].n)
      .toFixed(1) + ' shiny ' + (100 * rows[i].shiny / rows[i].n).toFixed(0) + '% colours '
    + (rows[i].colours / rows[i].n).toFixed(1)).join('; '));
  check('the bonnet brand grows with the rank', rows.every((row, i) => !i || row.bonnet / row.n
    >= rows[i - 1].bonnet / rows[i - 1].n - 0.01));
  check('gold and chrome more often the higher the rank', rows.every((row, i) => !i
    || row.shiny >= rows[i - 1].shiny));
  // variety: the commonest body-and-colours scheme of a rank, as a share of its drivers
  const commonest = rows.map((row) => Math.max(...Object.values(row.schemes)) / row.n);
  check('paint varied at every rank: the commonest scheme is under 10% of a rank',
    commonest.every((share) => share < 0.1), commonest.map((each) => (100 * each).toFixed(1))
      .join('% ') + '%');
  const street = names.slice(0, 60).map((name) => R.liveryOf({ name, type: 'PRO',
    scene: 'street', carId: cars[0] }, R.favouritesOf(name, 'PRO', 'street')[0]));
  check('a street PRO wears stickers', street.every((each) => Object.keys(each.stickers).length));
  // skill to rank by the same cuts: rises with skill, the floor a rookie, the ceiling a pro
  for (let diff = 0; diff <= 4; diff++) {
    let last = -1, ok = true;
    for (let skill = 0; skill <= 1; skill += 0.02) {
      const at = RANKS.indexOf(rankAt(climbOfSkill(diff, skill)));
      if (at < last) ok = false;
      last = at;
    }
    check('difficulty ' + diff + ': skill to rank never falls as skill rises, ends '
      + rankAt(climbOfSkill(diff, 1)), ok && rankAt(climbOfSkill(diff, 0.0)) === 'ROOKIE');
  }
}
if (ranked) rankChecks();

const wrong = new Set(), notShop = new Set(), counts = {};
let looks = 0;
for (const name of names) for (const type of TYPES) for (const scene of SCENES) {
  const body = R.favouritesOf(name, type)[0];
  for (const carId of cars) {
    const livery = R.liveryOf({ name, type, scene, carId }, body);
    const parts = notInShop(applyLivery(makeSpec(carId), livery), carId);
    if (parts.length) notShop.add(carId + ' ' + parts.join(' '));
    looks++;
  }
  const rival = { name, type, scene, carId: cars[0] }, livery = R.liveryOf(rival, body);
  if (JSON.stringify(livery) !== JSON.stringify(R.liveryOf(rival, body))) wrong.add(name);
  const worn = Object.values(livery.stickers), brands = new Set(worn).size;
  if (scene === 'street' && worn.length) wrong.add('road');
  if (type === 'rookie' && worn.length > 1) wrong.add('rookie stickers');
  if (type === 'pro' && scene !== 'street' && worn.length !== 5) wrong.add('pro spots ' + name);
  counts[type + ' ' + scene] = (counts[type + ' ' + scene] ?? 0) + brands / names.length;
}
check(looks + ' looks (' + names.length + ' names, ' + cars.length + ' cars of ' + events.length
  + ' events): all can be made in the shop', !notShop.size, [...notShop].slice(0, 4).join('; '));
check('the same each time, no sponsors on the road, a sticker on every spot of a pro', !wrong.size,
  [...wrong].slice(0, 5).join(', '));
console.log('     sponsors a car: ' + Object.entries(counts).map(([key, mean]) =>
  key + ' ' + mean.toFixed(1)).join(', '));

// every body colour, against every colour of the player's
const flat = new Set(), near = new Set();
for (const body of PALETTE) for (const name of names) for (const yours of ['', ...PALETTE]) {
  const rival = { name, type: 'pro', scene: 'club', carId: cars[0] };
  const { trim, third } = R.liveryOf(rival, body, yours);
  if (Math.min(colourDistance(body, trim), colourDistance(body, third),
    colourDistance(trim, third)) < CLOSE_SHADES) flat.add([body, trim, third].join(' '));
  if (yours && colourDistance(body, yours) >= CLOSE_SHADES
    && colourDistance(trim, yours) < CLOSE_SHADES) near.add(body + ' by ' + yours);
}
check("a pro's three colours are well apart", !flat.size, [...flat].join('; '));
check('no second colour in a close shade of the player', !near.size, [...near].join(', '));

// every event's grid as the game deals and dresses it, eight deals each
setActiveLevel({ id: 'stub' });
shared.aiCarMode = 'class';
const bad = new Set();
let first = 0, dealt = 0, twins = 0;
for (const event of events) for (let seed = 1; seed <= 8; seed++) {
  const yours = PALETTE[(seed * 5) % PALETTE.length];
  game.car = { spec: { id: 'fiester-mk7', num: 7, paint: yours }, levels: null };
  shared.aiPool = E.poolOf(event);
  // (?ranklooks: no ranks dealt, so each is read from its driver's skill)
  shared.aiTypes = ranked ? null : R.typesOfField(kindsByRep(event, event.rep + 30, seed), []);
  shared.aiDiff = 2;
  const deal = G.dealFieldAgain(event.rivals, seed * 7919);
  const worn = deal.liveries;
  deal.driverNames.forEach((name, i) => {
    if (shared.aiTypes && worn[i].paint === R.favouritesOf(name, shared.aiTypes[i])[0]) first++;
    const parts = notInShop(applyLivery(makeSpec(deal.ids[i]), worn[i]), deal.ids[i]);
    if (parts.length) bad.add(event.id + ' not in the shop: ' + parts.join(' '));
  });
  if (ranked) {
    const bonnets = worn.map((each) => each.stickers.bonnet).filter(Boolean);
    if (bonnets.some((brand) => bonnets.filter((each) => each === brand).length > 2)) {
      bad.add(event.id + ' a bonnet brand on three cars');
    }
  }
  if (ranked && worn.filter((each) => [each.trim, each.third].some((colour) => [RIM_FINISH.gold, RIM_FINISH.chrome].includes(colour))).length > Math.ceil(worn.length / 5)) bad.add(event.id + ' too much gold');
  worn.forEach((livery, i) => {
    dealt++;
    if (colourDistance(livery.paint, yours) < CLOSE_SHADES) bad.add(event.id + ' in your colour');
    worn.slice(0, i).forEach((other, at) => {
      const gap = colourDistance(livery.paint, other.paint);
      if (deal.ids[at] === deal.ids[i] && gap < CLOSE_SHADES) bad.add(event.id + ' twin models');
      if (gap) return;
      twins++;
      if (livery.trim === other.trim && livery.third === other.third
        && JSON.stringify(livery.stickers) === JSON.stringify(other.stickers)) {
        bad.add(event.id + ' two alike');
      }
    });
  });
}
check(dealt + ' rivals on ' + events.length * 8 + ' grids: none in your colour, no two alike',
  !bad.size, [...bad].slice(0, 5).join('; '));
console.log(`     first favourite kept: ${(100 * first / dealt).toFixed(0)}%; pairs in one body `
  + `colour: ${twins}`);
process.exit(failed ? 1 : 0);
