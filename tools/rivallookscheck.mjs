// rivallookscheck.mjs - node test of ?rivallooks (src/rivallooks.ts, game/gridlook.ts): every
// livery body has its colours, every pattern is painted, the sponsors are approved, fit their
// scene and are one of a trade, no road car wears one, a driver looks the same each time, and a
// dealt grid keeps clear of the player's colour. node tools/rivallookscheck.mjs
process.env.STICKERS = '1';
process.env.RIVALLOOKS = '1';
const R = await import('../src/rivallooks.ts');
const G = await import('../src/game/gridlook.ts');
const { AI_LIVERIES } = await import('../src/game/grid.ts');
const { DRIVER_NAMES, STREET_NAMES } = await import('../src/drivernames.ts');
const { PATTERN_NAMES } = await import('../src/render/colourparts.ts');
const { SPONSOR_BRANDS } = await import('../src/sponsors.ts');
const { setStickersOn, stickersInLooks } = await import('../src/stickers.ts');
setStickersOn(true);

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const TYPES = ['rookie', 'amateur', 'pro'], SCENES = ['street', 'banger', 'club', 'big'];
const names = [...DRIVER_NAMES, ...STREET_NAMES], bodies = AI_LIVERIES.map((each) => each[0]);
const brandOf = new Map(SPONSOR_BRANDS.map((brand) => [brand.id, brand]));
check('every livery body has its colours', bodies.every((body) => R.SCHEMES[body]?.length));

const patterns = new Set(), wrong = [], tiersAt = {}, counts = {};
for (const name of names) for (const type of TYPES) for (const scene of SCENES) {
  const body = bodies[R.favouritesOf(name, bodies.length)[0]];
  const dress = R.dressOf(name, type, scene, body);
  const again = R.dressOf(name, type, scene, body);
  if (JSON.stringify(dress) !== JSON.stringify(again)) wrong.push(name);
  const pattern = /,pat:(\w+)/.exec(dress.stickers)?.[1];
  if (pattern) patterns.add(pattern);
  const worn = Object.values(stickersInLooks(dress.stickers));
  const brands = [...new Set(worn)].map((id) => brandOf.get(id));
  if (brands.some((brand) => !brand?.approved)) wrong.push(name + ' brand');
  if (scene === 'street' && worn.length) wrong.push(name + ' road');
  if (type === 'rookie' && worn.length > 1) wrong.push(name + ' rookie');
  if (type === 'pro' && scene !== 'street' && brands.length < 3) wrong.push(name + ' pro');
  for (const brand of brands) (tiersAt[scene] ??= new Set()).add(brand?.tier);
  counts[type + ' ' + scene] = (counts[type + ' ' + scene] ?? 0) + brands.length / names.length;
}
check('looks: the same each time, approved brands, none on the road', !wrong.length,
  wrong.slice(0, 5).join(', '));
check('every pattern worn is painted, every one painted is worn', [...patterns].every((name) =>
  PATTERN_NAMES.includes(name)) && PATTERN_NAMES.every((name) => patterns.has(name)));
check('no big, tyre or top brand at a banger meeting', !['big', 'tyre', 'top'].some((tier) =>
  tiersAt.banger.has(tier)));
console.log('     sponsors a car: ' + Object.entries(counts).map(([key, mean]) =>
  key + ' ' + mean.toFixed(1)).join(', '));

const near = bodies.flatMap((body) => bodies.filter((yours) => G.colourDistance(body, yours)
  >= G.CLOSE_SHADES && names.some((name) => G.colourDistance(R.dressOf(name, 'pro', 'club', body,
  yours).trim, yours) < G.CLOSE_SHADES)).map((yours) => body + ' by ' + yours));
check('no second colour in a close shade of the player', !near.length, near.join(', '));

// grids of 20 over 40 deals, 10 models twice each, against every player colour in the table
let first = 0, dealt = 0, close = 0, yoursClose = 0;
for (let deal = 0; deal < 40; deal++) {
  const field = Array.from({ length: 20 }, (unused, i) =>
    names[(deal * 7 + i * 11) % names.length]);
  const models = field.map((unused, i) => 'model' + i % 10), yours = bodies[deal % bodies.length];
  const favourites = field.map((name) => R.favouritesOf(name, bodies.length));
  const looks = G.dealFavourites(models, favourites, bodies, yours);
  looks.forEach((look, i) => {
    dealt++;
    if (look === favourites[i][0]) first++;
    if (G.colourDistance(bodies[look], yours) < G.CLOSE_SHADES) yoursClose++;
    if (i >= 10 && G.colourDistance(bodies[look], bodies[looks[i - 10]]) < G.CLOSE_SHADES) close++;
  });
}
check('no rival in a close shade of the player', yoursClose === 0, yoursClose + ' of ' + dealt);
check('no two of a model in close shades', close === 0, close + ' pairs');
console.log(`     first favourite kept: ${(100 * first / dealt).toFixed(0)}% on a grid of 20`);
process.exit(failed ? 1 : 0);
