// _plancost.mjs LEVEL - ms for one ground change on the racing line: the re-read, then 14 cars' plans
import '../lib/seedrandom.mjs';
import * as Lab from '../../src/lab.ts';
import { WEATHER } from '../../src/world/weather.ts';
import { racingLine, profileOf } from '../../src/ai/line.ts';
import { ROSTER, applyTyre } from '../../src/cars.ts';
const levelId = process.argv[2] || 'pembreezyrx';
Lab.setLevel(levelId);
const line = racingLine(Lab.LEVEL), cars = ROSTER.slice(0, 14).map((car) => applyTyre(car, 'semi-slick'));
const took = { read: [], plans: [] };
let sum = 0;
for (let round = 0; round < 60; round++) {
  WEATHER.epoch++;
  if (line.surfaces) line.surfaces[3] = undefined;   // (one point changed: the plans are made again)
  const start = performance.now();
  sum += profileOf(line, cars[0])[5];
  const read = performance.now();
  for (const car of cars.slice(1)) sum += profileOf(line, car).reduce((all, one) => all + one, 0);
  took.read.push(read - start);
  took.plans.push(performance.now() - read);
}
const mid = (list) => list.sort((one, two) => one - two)[list.length >> 1].toFixed(2);
console.log(levelId, 'points', line.n, 'cars', cars.length, 'first car + re-read', mid(took.read),
  'ms, the other 13 plans', mid(took.plans), 'ms, sum', sum.toFixed(6));
