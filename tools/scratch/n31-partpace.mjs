// n31-partpace.mjs - WHAT SUSPENSION AND DRIVETRAIN ARE WORTH, from n30-carpace.mjs's rows (STEPS
// 0,2,3,4,5): the lap each car gained alone, as so many times the power to weight on tarmac
// (story/carpace.ts figures: a lap is quicker by the figure to the power 0.096), against the grip
// its SUSPENSION levels gave it and the DRIVETRAIN levels. The middle car by ground.
//   node tools/scratch/n31-partpace.mjs ROWS.txt
import { readFileSync } from 'node:fs';
const GROUNDS = { 'brands-snatch-indy': 'tarmac', 'castle-cum': 'tarmac', knobhill: 'mixed', 'grass-track': 'loose', killder: 'loose' };
const rows = readFileSync(process.argv[2], 'utf8').split('\n').filter((line) => line.startsWith('ROW {')).map((line) => JSON.parse(line.slice(4))).filter((row) => row.lap);
const sorted = (list) => list.slice().sort((one, two) => one - two), part = (list, share) => sorted(list)[Math.min(list.length - 1, Math.floor(list.length * share))];
const LAP = 0.096, NAMES = { 2: 'SUSPENSION 10', 3: 'SUSPENSION +2', 4: 'DRIVETRAIN 7', 5: 'DRIVETRAIN 10' };
const say = (list, digits = 2) => ['0.25', '0.5', '0.75'].map((share) => part(list, +share).toFixed(digits)).join(' / ');
for (const ground of ['tarmac', 'mixed', 'loose']) for (const step of [2, 3, 4, 5]) {
  const all = rows.filter((row) => row.raised === step && GROUNDS[row.track] === ground && (row.more.suspension > 0 || row.more.drivetrain > 0)).map((row) => {
    const stock = rows.find((each) => each.id === row.id && each.track === row.track && !each.raised);
    return stock && { ...row.more, gain: Math.log(stock.lap / row.lap) };
  }).filter(Boolean);
  for (const same of [true, false]) {
    const some = all.filter((each) => each.drive === same);
    if (!some.length) continue;
    const isGrip = step < 4, worth = some.map((each) => each.gain / LAP / (isGrip ? Math.log(each.grip) : each.drivetrain));
    console.log(ground, NAMES[step], same ? '' : '(drive changed)', 'cars', some.length, '| lap gain % quarter/middle/three quarters', say(some.map((each) => each.gain * 100)), isGrip ? '| grip x ' + say(some.map((each) => each.grip)) + ' | figure = grip to the power' : '| figure ln a level', say(worth));
  }
}
