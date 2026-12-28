// story/rankcars.ts - THE BETTER DRIVERS HAVE THE BETTER CARS (?statlimits; owner 12-28: "I'd have
// thought pros or semi pros would win these races even from the back"): in a graded event a PRO and
// above is dealt from the best fifth of the event's cars, a SEMI-PRO from the best two fifths, each
// built up to the event's limit, which is the player's own (story/events.ts limitOf): no power over
// it, no other dial. ROOKIES and AMATEURS keep the cars and builds of story/fieldblend.ts. Seeded
// by the season: the same cars in every round of it.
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
 * @param pool the event's cars
 * @returns the field: those drivers are its front runners, their cars built to the limit
 */
export function withRankCars(front: AiFront, field: readonly BlendDriver[],
  pool: readonly string[]): AiFront {
  const shareOf = (place: number) => RANK_CARS[field[place].rank ?? 'ROOKIE'] ?? 0;
  const slots = field.map((unused, place) => place).filter(shareOf)
    .sort((one, two) => field[two].point - field[one].point || one - two);
  const seen = new Set<string>();
  const ranked = pool.filter(canBeRival).map((entry) => ({ entry,
    most: carRangeOf(front, entry)?.[1] ?? 0 })).sort((one, two) => two.most - one.most)
    .map(({ entry }) => entry).filter((entry) => !seen.has(roadIdOf(entry))
      && !!seen.add(roadIdOf(entry)));
  if (!slots.length || !ranked.length) return front;
  // (one car fewer than there are: game/grid.ts takes the player's own model out of the list)
  const many = Math.max(1, ranked.length - 1);
  return { ...front, slots, quick: ranked, pick: pickCars(slots.map(shareOf), many, front.pick[0]),
    aims: front.aims?.map((aim, place) => (slots.includes(place) ? Infinity : aim)) };
}
