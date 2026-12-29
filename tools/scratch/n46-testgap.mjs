// n46-testgap.mjs - TEST MODE: the lap-time gap between the best and worst car of each class a Test
// field may be dealt from (CLASS row), as sold (the default: rivals at stock) and with EVEN PACE at
// NO LIMIT (game/testlimits.ts evenCapsOf), by the pace figures on tarmac.
//   node tools/scratch/n46-testgap.mjs
for (const name of ['storyevents', 'ownlimits', 'statlimits', 'onecard'])
  process.env[name.toUpperCase()] = '1';
const { CAR_CLASSES, canBeRival } = await import('../../src/carclass.ts');
const { evenCapsOf } = await import('../../src/game/testlimits.ts');
const { figureOf } = await import('../../src/story/ownlimits.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const WORTH = 0.096, STATS = ['engine', 'body', 'suspension', 'drivetrain'];
const top = Object.fromEntries(STATS.map((stat) => [stat, 10]));
let sumSold = 0, sumEven = 0, many = 0;
for (const carClass of CAR_CLASSES) {
  const pool = [...carClass.cars, ...(carClass.builds || [])].filter((id) => canBeRival(id) && stockLevels(id));
  if (pool.length < 3) continue;
  const rows = pool.map((id) => {
    const stock = stockLevels(id), caps = evenCapsOf(id, top, pool), even = { ...stock };
    for (const stat of STATS) even[stat] = Math.max(stock[stat], caps[stat]);
    return { id, sold: figureOf(id, stock, 'tarmac'), even: figureOf(id, even, 'tarmac') };
  }).filter((row) => row.sold > 0 && row.even > 0);
  const gap = (key) => { const fig = rows.map((row) => row[key]).sort((a, b) => b - a); return ((fig[0] / fig.at(-1)) ** WORTH - 1) * 100; };
  const sold = gap('sold'), even = gap('even');
  sumSold += sold; sumEven += even; many++;
  console.log((carClass.family + ' ' + (carClass.label ?? carClass.name ?? carClass.key ?? '')).padEnd(34), String(rows.length).padStart(3), 'cars | as sold', sold.toFixed(1).padStart(5) + '% | even pace', even.toFixed(1).padStart(5) + '%');
}
console.log(many, 'classes, mean gap as sold', (sumSold / many).toFixed(2), '% , with even pace', (sumEven / many).toFixed(2), '%');
