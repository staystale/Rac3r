// story/challenge.ts - THE CHALLENGE (?challenges; owner 12-27): a bonus 1 on 1 against the next
// rank up. This is only what the CARD tells: who you meet, in what car, for what. Nothing here
// starts a race or saves anything. Every figure is a PROPOSAL for the owner. Pure: no save, no DOM.
import { RANKS, rankOf } from './ranks.ts';
import type { Rank } from './ranks.ts';
import { payoutOf } from './payout.ts';
import { repAt } from './streetrace.ts';
import { classMates } from '../carclass.ts';
import { roadIdOf } from '../raceversions.ts';
import type { CarLevels } from '../carlevels.ts';

// a challenge pays this many times the first prize of a street race of two at your rep
const PAY_TIMES = 2;
// and gives this many times the rep of the hardest street win (repAt: win 10, up to 1.5 times)
const REP_TIMES = 2;
// pounds: the prize is rounded to this
const PAY_ROUND = 5;

/** What the card tells. */
export interface Challenge {
  rival: Rank;   // the next rank up: the one you meet
  pay: number;   // pounds for the win
  rep: number;   // rep for the win
  carId: string;   // the rival's car: your class, not your model when the class has another
}

/**
 * The rival's car: one of your car's class that is not your model, steady for a rep (so a card
 * does not change cars when opened twice); your own model when it is the only one of its class.
 * @param carId your car's model
 * @param levels your car's levels
 * @param rep your rep
 * @returns a roster id
 */
export function rivalCarOf(carId: string, levels: CarLevels, rep: number): string {
  const own = roadIdOf(carId);
  const mates = [...new Set(classMates(carId, levels).map(roadIdOf))]
    .filter((mate) => mate !== own);
  return mates.length ? mates[rep % mates.length] : own;
}

/**
 * The challenge for a player.
 * @param rep the player's rep
 * @param carId the car you would race
 * @param levels its levels
 * @returns the card's facts (null: you are at the top rank, there is none above you)
 */
export function challengeOf(rep: number, carId: string, levels: CarLevels): Challenge | null {
  const next = RANKS[RANKS.findIndex((rank) => rank.name === rankOf(rep)) + 1];
  if (!next) return null;
  return { rival: next.name as Rank, carId: rivalCarOf(carId, levels, rep),
    pay: Math.round(payoutOf(rep, 2).ladder[0] * PAY_TIMES / PAY_ROUND) * PAY_ROUND,
    rep: repAt(1, 2, 1) * REP_TIMES };
}
