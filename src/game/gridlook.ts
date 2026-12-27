// game/gridlook.ts - ONE MODEL TWICE ON A GRID (?moreevents; owner 12-26: a model may appear more
// than once only when the cars LOOK different: other colours, other race numbers). The deal
// repeats a model only when every model of the pool is already on the grid (uniqueModels), and a
// repeat gets a livery whose body colour is well away from the other cars of its model and not
// worn by any car on the grid (dealLooks). Race numbers are already one each (grid.ts aiNumbers).
// Pure functions: node tests them (tools/moreeventscheck.mjs).
import { roadIdOf } from '../raceversions.ts';

// two body colours closer than this (redmean distance, 0 to about 765) are close shades: grey and
// white, red and orange, yellow and lime are 160 or less apart; the 12 liveries a big grid uses
// are at least 106 apart
export const CLOSE_SHADES = 125;

/**
 * The distance between two #rrggbb colours (the redmean weighting, near what the eye sees).
 * @param one a colour
 * @param two another
 * @returns the distance
 */
export function colourDistance(one: string, two: string): number {
  const [red1, green1, blue1] = [1, 3, 5].map((start) => parseInt(one.slice(start, start + 2), 16));
  const [red2, green2, blue2] = [1, 3, 5].map((start) => parseInt(two.slice(start, start + 2), 16));
  const mean = (red1 + red2) / 2;
  return Math.sqrt((2 + mean / 256) * (red1 - red2) ** 2 + 4 * (green1 - green2) ** 2
    + (2 + (255 - mean) / 256) * (blue1 - blue2) ** 2);
}

/**
 * A dealt field with no model twice while the pool has a model left that is not on the grid.
 * @param dealt the dealt cars (roster ids and build keys), by slot
 * @param pool the cars the field is dealt from
 * @param fixed the slots dealt on purpose (front runners): kept unless they repeat each other
 * @returns the field
 */
export function uniqueModels(dealt: string[], pool: string[], fixed: number[] = []): string[] {
  const out = dealt.slice(), seen = new Set<string>();
  const keep = new Set(fixed.filter((slot) => {
    const model = roadIdOf(dealt[slot] ?? '');
    return model && !seen.has(model) && !!seen.add(model);
  }));
  const spare = pool.filter((car) => !dealt.some((each) => roadIdOf(each) === roadIdOf(car)));
  for (let slot = 0; slot < out.length; slot++) {
    if (keep.has(slot)) continue;
    const model = roadIdOf(out[slot]);
    if (seen.has(model) && spare.length) {
      const next = spare.shift() as string;
      out[slot] = next;
      seen.add(roadIdOf(next));
    } else seen.add(model);
  }
  return out;
}

// ?rivallooks: how many cars of a grid may wear one body colour, and how near two paints are to
// count as one (the table's two purples are 65 apart, its two blues 68)
const MOST_ALIKE = 2, SAME_PAINT = 70;

/**
 * The livery of each car from its driver's favourites (?rivallooks): the first that is no close
 * shade of the player's car or of another of its model, on at most MOST_ALIKE cars; with none left,
 * the one furthest from its model's others.
 * @param models the road id of each car, by slot
 * @param favourites each driver's livery indexes, its favourite first
 * @param bodies the liveries' body colours
 * @param yours the player's body colour
 * @returns the livery index by slot
 */
export function dealFavourites(models: string[], favourites: number[][], bodies: string[],
  yours: string): number[] {
  const looks: number[] = [];
  models.forEach((model, slot) => {
    const same = looks.filter((unused, other) => models[other] === model)
      .map((look) => bodies[look]);
    const gap = (index: number): number => Math.min(...same.map((body) => colourDistance(
      bodies[index], body)), colourDistance(bodies[index], yours));
    const isFree = (index: number): boolean => gap(index) >= CLOSE_SHADES
      && looks.filter((look) => colourDistance(bodies[look], bodies[index]) < SAME_PAINT).length
        < MOST_ALIKE;
    looks.push(favourites[slot].find(isFree)
      ?? favourites[slot].reduce((best, index) => (gap(index) > gap(best) ? index : best)));
  });
  return looks;
}

/**
 * The livery (an index into the liveries) of each car: its own slot's, unless its model is already
 * on the grid in a close shade, when it takes the free livery furthest from its model's others.
 * @param models the road id of each car, by slot
 * @param bodies the liveries' body colours
 * @returns the livery index by slot
 */
export function dealLooks(models: string[], bodies: string[]): number[] {
  const looks = models.map((model, slot) => slot % bodies.length);
  const taken = new Set(looks.slice(0, bodies.length));
  models.forEach((model, slot) => {
    const same = models.slice(0, slot).map((other, found) => (other === model ? found : -1))
      .filter((found) => found >= 0);
    const gap = (index: number): number => Math.min(...same.map((found) => colourDistance(
      bodies[index], bodies[looks[found]])));
    if (!same.length || gap(looks[slot]) >= CLOSE_SHADES) return;
    let best = looks[slot];
    for (let index = 0; index < bodies.length; index++) {
      if (!taken.has(index) && gap(index) > gap(best)) best = index;
    }
    taken.add(best);
    looks[slot] = best;
  });
  return looks;
}
