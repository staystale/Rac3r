// n46-street.mjs - STREET RACES at low rep: the player has the class only, the rivals are built to
// classTops (story/events.ts: the class's best stock level + the rep's levels). For each road class
// and car: the figure the player's strongest legal build has against the figure of the rivals' top
// build of the same car (>1: the player can out-upgrade a rival in the same car), at rep 0, 50, 100.
//   node tools/scratch/n46-street.mjs
for (const name of ['storyevents', 'statlimits', 'onecard', 'clearcards', 'eventlimit', 'clearlimits',
  'allblend', 'fieldblend', 'rivalmix2', 'careerramp', 'frontrunners']) process.env[name.toUpperCase()] = '1';
const { CAR_CLASSES, racingClassOf, canBeRival } = await import('../../src/carclass.ts');
const { classTops } = await import('../../src/story/events.ts');
const { figureOf, raisedUnder } = await import('../../src/story/ownlimits.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const STATS = ['engine', 'body', 'suspension', 'drivetrain'];
const free = Object.fromEntries(STATS.map((stat) => [stat, 10]));
for (const rep of [0, 50, 100]) {
  const ratios = [];
  for (const carClass of CAR_CLASSES.filter((each) => each.family === 'road')) {
    const mates = [...carClass.cars, ...(carClass.builds || [])].filter((id) => canBeRival(id) && stockLevels(id));
    if (mates.length < 2) continue;
    const tops = classTops(mates, rep);
    for (const id of mates) {
      const inClass = (levels) => racingClassOf(id, levels) === carClass;
      const player = raisedUnder(id, 'tarmac', free, Infinity, inClass), rival = raisedUnder(id, 'tarmac', tops, Infinity, inClass);
      if (player && rival) ratios.push((figureOf(id, player, 'tarmac') / figureOf(id, rival, 'tarmac')) ** 0.096 - 1);
    }
  }
  ratios.sort((one, two) => one - two);
  const pct = (value) => (value * 100).toFixed(1) + '%';
  console.log('rep', rep, 'cars', ratios.length, 'player over a rival in the same car, lap time: mean', pct(ratios.reduce((sum, each) => sum + each, 0) / ratios.length), 'middle', pct(ratios[ratios.length >> 1]), 'most', pct(ratios.at(-1)));
}
