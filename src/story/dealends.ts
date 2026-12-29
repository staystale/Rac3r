// story/dealends.ts - THE ENDS A DEAL HAS AT HOME (?deals): a sticker painted over or moved, a car
// sold. The ends of a race (a condition broken, a bust, the deal run out) are in dealpay.ts. Each
// end is told once on SPONSORS in a few words. No DOM.
import { endWithNews } from './dealpay.ts';
import { brandShort } from './dealwords.ts';
import type { StorySave } from './save.ts';
import { STICKER_SPOTS } from '../stickers.ts';
import type { CarStickers } from '../stickers.ts';

/**
 * A car's stickers changed (the STICKERS screen): a deal whose sticker moved to another spot goes
 * with it, one whose sticker is gone ends.
 * @param save the Story save
 * @param carUid the owned car's id
 * @param worn the stickers the car wears now
 * @param day the Story day
 */
export function syncSpots(save: StorySave, carUid: string, worn: CarStickers, day: number): void {
  const state = save.deals;
  if (!state) return;
  for (const deal of [...state.live].filter((each) => each.car === carUid && each.spot)) {
    if (worn[deal.spot as keyof CarStickers] === deal.brand) continue;
    const moved = STICKER_SPOTS.find((spot) => worn[spot.id] === deal.brand);
    if (moved) deal.spot = moved.id;
    else endWithNews(state, deal, day, 'ENDED, ITS STICKER CAME OFF', false);
  }
}

/**
 * The deals that would end if a car wore these stickers: their sponsors' names, for the warning.
 * @param save the Story save
 * @param carId the car's model id
 * @param worn the stickers to be worn
 * @returns the names (none: nothing ends)
 */
export function dealsLostBy(save: StorySave | null, carId: string, worn: CarStickers): string[] {
  const car = save?.owned.find((each) => each.carId === carId);
  if (!save?.deals || !car) return [];
  return save.deals.live.filter((deal) => deal.car === car.id && deal.spot
    && !STICKER_SPOTS.some((spot) => worn[spot.id] === deal.brand)).map((deal) => brandShort(
    deal.brand));
}

/**
 * A car was sold: the deals that rode on its stickers end.
 * @param save the Story save
 * @param carUid the owned car's id
 * @param day the Story day
 */
export function carSold(save: StorySave, carUid: string, day: number): void {
  const state = save.deals;
  if (!state) return;
  for (const deal of [...state.live].filter((each) => each.car === carUid)) {
    endWithNews(state, deal, day, 'ENDED, THE CAR WAS SOLD', false);
  }
}
