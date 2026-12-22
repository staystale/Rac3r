// makercheck.mjs - THE CAR MAKERS (src/makers.ts) against the roster (tools/verify.mjs): every
// roster car has exactly one maker and it is a MAKERS row; every race version takes its road
// car's maker; every maker's emblem is a sponsor brand, and every maker whose art is approved has
// its sticker and board files; every maker sponsor brand is a maker. Exit 1 on a gap; the counts
// are printed.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { ROSTER } = await import('../src/cars.ts');
const { MAKERS } = await import('../src/makers.ts');
const { SPONSOR_BRANDS } = await import('../src/sponsors.ts');
const { RACE_VERSIONS, roadIdOf } = await import('../src/raceversions.ts');
const { rallyRowOf } = await import('../src/carlevels.ts');

const art = (file) => fileURLToPath(new URL(`../assets/sponsors/${file}`, import.meta.url));
const problems = [];
const makerById = new Map();
for (const maker of MAKERS) {
  if (makerById.has(maker.id)) problems.push(`maker ${maker.id}: listed twice`);
  makerById.set(maker.id, maker);
}

const carsOf = new Map(MAKERS.map((maker) => [maker.id, 0]));
for (const car of ROSTER) {
  if (typeof car.maker !== 'string' || !makerById.has(car.maker)) {
    problems.push(`car ${car.id}: maker ${JSON.stringify(car.maker)} is no maker`);
  } else carsOf.set(car.maker, carsOf.get(car.maker) + 1);
}
const roadOf = new Map(ROSTER.map((car) => [car.id, car]));
for (const key of Object.keys(RACE_VERSIONS)) {
  const road = roadOf.get(roadIdOf(key)), race = rallyRowOf(key);
  if (!road) problems.push(`race version ${key}: no road car ${roadIdOf(key)}`);
  else if (race && race.maker !== road.maker) {
    problems.push(`race version ${key}: maker ${race.maker}, its road car's ${road.maker}`);
  }
}

let withArt = 0, withFiles = 0;
for (const maker of MAKERS) {
  if (maker.emblem === null) {
    if (!maker.name) problems.push(`maker ${maker.id}: no emblem and no name`);
    continue;
  }
  const brand = SPONSOR_BRANDS.find((row) => row.id === maker.emblem);
  if (!brand) {
    problems.push(`maker ${maker.id}: emblem ${maker.emblem} is not a sponsor brand`);
    continue;
  }
  withArt++;
  if (!brand.approved) continue;
  const missing = ['sticker', 'board']
    .filter((kind) => !existsSync(art(`${brand.id}-${kind}.png`)));
  if (missing.length) problems.push(`maker ${maker.id}: no ${missing.join(' or ')} file`);
  else withFiles++;
}
for (const brand of SPONSOR_BRANDS) {
  if (brand.tier === 'maker' && !MAKERS.some((maker) => maker.emblem === brand.id)) {
    problems.push(`sponsor brand ${brand.id} (a maker) is no maker's emblem`);
  }
}

const idle = MAKERS.filter((maker) => carsOf.get(maker.id) === 0).map((maker) => maker.id);
console.log(`makers: ${ROSTER.length} cars, ${MAKERS.length} makers (${withArt} with an emblem, `
  + `${withFiles} with approved art and its two files, ${MAKERS.length - withArt} without), `
  + `${Object.keys(RACE_VERSIONS).length} race versions`
  + (idle.length ? `; no car: ${idle.join(', ')}` : ''));
for (const problem of problems) console.log(`MAKER ${problem}`);
process.exit(problems.length ? 1 : 0);
