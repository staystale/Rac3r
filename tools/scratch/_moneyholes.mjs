// _moneyholes.mjs - foreman's refurb check: can a Story car be turned into money without racing?
// node tools/scratch/_moneyholes.mjs (pure, no browser)
process.env.STORY = process.env.STORYHUB = process.env.STORYBANK = process.env.STORYMONEY = '1';
process.env.FLOGGER = process.env.CUSTOMLOCK = process.env.STORYCOSTS = '1';
const market = await import('../../src/story/market.ts');
const sell = await import('../../src/story/sell.ts');
const parts = await import('../../src/story/upgradebuy.ts');
const tyres = await import('../../src/story/tyrebuy.ts');
const { STAT_NAMES, LEVEL_MIN, LEVEL_MAX, stockLevels } = await import('../../src/carlevels.ts');
const { ROSTER } = await import('../../src/cars.ts');
const nameOf = (id) => ROSTER.find((row) => row.id === id)?.name ?? id;
const ads = [];
for (let seed = 1; seed <= 60; seed++) for (let day = 0; day < 5; day++)
  ads.push(...market.listingsAt('flogger', { seed: seed * 7919, bought: [], saved: [] },
    1767225600 + 86400 * (20 + day)));
const rows = ads.map((ad) => {
  const car = { id: 'a', carId: ad.carId, condition: ad.condition, levels: { ...ad.levels } };
  const whole = sell.offerFor(car);
  let strip = 0;
  for (const stat of STAT_NAMES) strip += parts.partQuote(ad.carId, stat, ad.levels[stat], LEVEL_MIN).pounds;
  const set = tyres.setValue(tyres.setOnCar(car));
  const bare = sell.offerFor({ ...car, levels: Object.fromEntries(STAT_NAMES.map((s) => [s, LEVEL_MIN])) });
  // best single level bought then sold with the car
  let flip = -Infinity, flipWords = '';
  for (const stat of STAT_NAMES) for (let to = ad.levels[stat] + 1; to <= LEVEL_MAX; to++) {
    const cost = parts.partQuote(ad.carId, stat, ad.levels[stat], to).pounds;
    const gain = sell.offerFor({ ...car, levels: { ...car.levels, [stat]: to } }) - whole - cost;
    if (gain > flip) { flip = gain; flipWords = `${stat} ${ad.levels[stat]}->${to} cost ${cost}`; }
  }
  return { ad, whole, strip, set, bare, stripProfit: strip + bare - ad.price,
    tyreProfit: set - tyres.setPrice('pre-spun') + whole - ad.price, flip, flipWords, resale: whole - ad.price };
});
const pct = (list) => (100 * list.length / rows.length).toFixed(0) + ' %';
console.log('adverts', rows.length);
console.log('resell as is at a profit:', pct(rows.filter((r) => r.resale > 0)));
console.log('strip parts to level 1 then sell the shell at a profit:', pct(rows.filter((r) => r.stripProfit > 0)));
console.log('upgrade one part then sell at a profit on that part:', pct(rows.filter((r) => r.flip > 0)));
console.log('shell worth less than whole car:', pct(rows.filter((r) => r.bare < r.whole)));
const show = (title, key, extra) => { console.log('\n' + title);
  for (const r of [...rows].sort((a, b) => b[key] - a[key]).filter((r, i, all) => all.findIndex((x) => x.ad.carId === r.ad.carId) === i).slice(0, 6))
    console.log(' ', nameOf(r.ad.carId), r.ad.condition, 'price', r.ad.price, extra(r)); };
show('BEST STRIP', 'stripProfit', (r) => `parts ${r.strip} + shell ${r.bare} = profit ${r.stripProfit}`);
show('BEST FLIP', 'flip', (r) => `${r.flipWords}, gain ${r.flip}`);
const early = rows.filter((r) => r.ad.price <= 3000 && r.stripProfit > 0);
console.log('\naffordable at the richest start (3000):', early.length, 'median profit',
  early.map((r) => r.stripProfit).sort((a, b) => a - b)[early.length >> 1]);
const first = rows[0].ad, owing = { owned: [{ id: 'x', carId: first.carId, condition: first.condition,
  levels: first.levels, owed: 900, hurt: [1, 1, 1, 1] }], money: 0, payments: [] };
console.log('car owing 900 sells for', sell.sellCar(owing, 'x', nameOf(first.carId)), '| whole car offer', rows[0].whole, '| money after', owing.money);
