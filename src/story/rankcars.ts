// story/rankcars.ts - THE BETTER DRIVERS HAVE THE BETTER CARS (?statlimits; owner 12-28: "I'd have
// thought pros or semi pros would win these races even from the back"): in a graded event a PRO and
// above is dealt from the best fifth of the event's cars, a SEMI-PRO from the best two fifths, each
// built part of the way from the field's middle stock car to what it can be at the event's limit,
// which is the player's own (story/events.ts limitOf): a little early, where a stock car must stay
// in the race, all of it at the top. No power over the limit, no other dial. ROOKIES and AMATEURS
// keep the cars and builds of story/fieldblend.ts. Seeded by the season: the same cars all season.
import { canBeRival } from '../carclass.ts';
import { carRangeOf } from '../game/aiupgrades.ts';
import type { AiFront } from '../game/aiupgrades.ts';
import { roadIdOf } from '../raceversions.ts';
import type { BlendDriver } from './fieldblend.ts';
import type { Rank } from './ranks.ts';
import { seededRandom } from './storyday.ts';

// the share of the event's cars, quickest first, each rank is dealt from (no row: as the rest)
export const RANK_CARS: Partial<Record<Rank, number>> = { 'SEMI-PRO': 0.4, PRO: 0.2, VETERAN: 0.2,
  EXPERT: 0.2 };

// how far those cars are built by the rep the field is for: the share of the way (on the pace
// figure) from the middle stock car to the car's own most; straight lines between the rows, flat
// past the last. Measured: at .3 a PRO ends no nearer the front than in any car, and with all of
// it early a stock car is out of the race
export const RANK_BUILD: { rep: number; share: number }[] = [{ rep: 0, share: 0.55 },
  { rep: 250, share: 0.6 }, { rep: 700, share: 0.7 }, { rep: 900, share: 1 }];
// how far over that a car may be as it leaves the shop and still be dealt (1 % of a lap)
const OVER_AIM = 1.1;

/**
 * The share of the way the better drivers' cars are built.
 * @param rep the rep the field is for
 * @returns the share, 0 to 1
 */
export function rankBuildAt(rep: number): number {
  const rows = RANK_BUILD, last = rows[rows.length - 1];
  const held = Math.min(last.rep, Math.max(rows[0].rep, rep));
  const index = Math.max(1, rows.findIndex((row) => held <= row.rep));
  const low = rows[index - 1], high = rows[index];
  return low.share + (high.share - low.share) * (held - low.rep) / (high.rep - low.rep);
}

/**
 * Which cars the better drivers take, best driver first: one of its rank's share of the list that
 * nobody has yet, else the next best one left; a car comes twice only once all are taken.
 * @param shares each driver's share of the list, best driver first
 * @param many the cars in the list
 * @param seed the season's number
 * @returns each driver's place in the list
 */
export function pickCars(shares: readonly number[], many: number, seed: number): number[] {
  const random = seededRandom(seed), taken: number[] = [];
  return shares.map((share) => {
    const round = Math.floor(taken.length / many) * many, now = taken.slice(round);
    const free = Array.from({ length: many }, (unused, car) => car)
      .filter((car) => !now.includes(car));
    const own = free.filter((car) => car < Math.max(1, Math.ceil(share * many)));
    const car = own.length ? own[Math.floor(random() * own.length)] : free[0];
    taken.push(car);
    return car;
  });
}

/**
 * A graded field with its better drivers in the event's better cars.
 * @param front the field (withGradedCars)
 * @param field the drivers (blendOfField)
 * @param cars the event's cars
 * @param cars.pool their ids
 * @param cars.low the middle stock car's figure
 * @param cars.rep the rep the field is for
 * @returns the field: those drivers are its front runners
 */
export function withRankCars(front: AiFront, field: readonly BlendDriver[],
  { pool, low, rep }: { pool: readonly string[]; low: number; rep: number }): AiFront {
  const shareOf = (place: number) => RANK_CARS[field[place].rank ?? 'ROOKIE'] ?? 0;
  const slots = field.map((unused, place) => place).filter(shareOf)
    .sort((one, two) => field[two].point - field[one].point || one - two);
  const seen = new Set<string>(), share = rankBuildAt(rep);
  const aimOf = (most: number) => low * Math.max(1, most / low) ** share;
  const ranked = pool.filter(canBeRival).map((entry) => ({ entry,
    range: carRangeOf(front, entry) ?? [0, 0] }))
    .filter(({ range }) => range[0] <= aimOf(range[1]) * OVER_AIM)
    .sort((one, two) => two.range[1] - one.range[1])
    .filter(({ entry }) => !seen.has(roadIdOf(entry)) && !!seen.add(roadIdOf(entry)));
  if (!slots.length || !ranked.length) return front;
  // (one car fewer than there are: game/grid.ts takes the player's own model out of the list)
  const many = Math.max(1, ranked.length - 1);
  const pick = pickCars(slots.map(shareOf), many, front.pick[0]), aims = front.aims?.slice();
  slots.forEach((place, order) => {
    if (aims) aims[place] = aimOf(ranked[pick[order]].range[1]);
  });
  return { ...front, slots, quick: ranked.map(({ entry }) => entry), pick, aims };
}
