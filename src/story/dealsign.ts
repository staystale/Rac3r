// story/dealsign.ts - SIGNING A DEAL (?deals; owner 12-24): one live deal per KIND of sponsor (not
// two tyre brands, no other limit on live deals); a deal that asks for a sticker needs a free
// sticker spot or replaces the sticker there, WARNED first; a deal with no sticker (a maker's,
// an insurer's) needs no spot. This round signing only unlocks the brand's sticker and writes the
// deal down: the signing bonus, the pay, the discounts and the breaking come next. No DOM.
import { DEAL_TYPES, rowOf } from './dealdata.ts';
import type { DealsState, LiveDeal, Offer } from './dealoffers.ts';
import { creditBroken } from './dealloyalty.ts';
import { grantSticker } from './stickerdeals.ts';
import { STICKER_SPOTS } from '../stickers.ts';
import type { CarStickers } from '../stickers.ts';
import { BONUS_AGAIN_SHARE, signingBonus } from './dealvalue.ts';
import { brandShort } from './dealwords.ts';
import type { StorySave } from './save.ts';

/** What signing an offer would do, said before it is done. */
export interface SignPlan {
  ok: boolean;
  why: string;   // why not, in words ('' when ok)
  needsSpot: boolean;   // the deal asks for a sticker on a spot
  replaces: LiveDeal | null;   // a live deal of the same kind that ends (a rival brand's)
  spotBrand: string;   // the sticker now on the chosen spot ('' none)
  endsDeal: LiveDeal | null;   // a live deal of another kind that loses its sticker spot
  warnings: string[];
}

/** @returns the words for a brand (its name, or its id) */
const nameOfBrand = (brandId: string): string => brandShort(brandId);

/** @returns the spots a car has free now */
export const freeSpots = (stickers: CarStickers): string[] =>
  STICKER_SPOTS.filter((spot) => !stickers[spot.id]).map((spot) => spot.id);

/**
 * What signing would do.
 * @param state the deals state
 * @param offer the offer to sign
 * @param stickers the stickers on the car that wears them now
 * @param spot the spot chosen ('' when the deal needs none)
 * @returns the plan (never changes anything)
 */
export function planSign(state: DealsState, offer: Offer, stickers: CarStickers,
  spot: string): SignPlan {
  const type = DEAL_TYPES[offer.code];
  const row = rowOf(offer.brand);
  const plan: SignPlan = { ok: true, why: '', needsSpot: type.stickerSpot, replaces: null,
    spotBrand: '', endsDeal: null, warnings: [] };
  if (!row || row.kind === 'place' || !state.offers.some((each) => each.id === offer.id)) {
    return { ...plan, ok: false, why: 'This offer is gone.' };
  }
  plan.replaces = state.live.find((each) => each.kind === row.kind) ?? null;
  if (plan.replaces) {
    plan.warnings.push('Signing ' + nameOfBrand(offer.brand) + ' ends your '
      + nameOfBrand(plan.replaces.brand) + ' deal.');
  }
  if (!plan.needsSpot) return plan;
  if (!STICKER_SPOTS.some((each) => each.id === spot)) {
    return { ...plan, ok: false, why: 'Pick a spot for the sticker.' };
  }
  plan.spotBrand = stickers[spot as keyof CarStickers] ?? '';
  const holder = state.live.find((each) => each.spot === spot && each !== plan.replaces);
  plan.endsDeal = holder ?? null;
  if (plan.spotBrand && plan.spotBrand !== offer.brand) {
    plan.warnings.push(holder ? 'The ' + nameOfBrand(plan.spotBrand) + ' sticker comes off, '
      + 'and your ' + nameOfBrand(holder.brand) + ' deal ends.' : 'The '
      + nameOfBrand(plan.spotBrand) + ' sticker comes off.');
  }
  return plan;
}

/** @returns the brand has had a deal before (it ended, or events were raced under it) */
export const seenBefore = (state: DealsState, brand: string): boolean => state.ended.some(
  (each) => each.brand === brand) || state.done.some((each) => each.brand === brand);

/**
 * Ends a live deal (it is written to the ended list: its sponsor stays away for a while).
 * @param state the deals state, changed in place
 * @param deal the deal
 * @param day the Story day
 * @param broken it ended by the player breaking it (the result list notes it)
 */
export function endDeal(state: DealsState, deal: LiveDeal, day: number, broken: boolean): void {
  state.live = state.live.filter((each) => each !== deal);
  state.ended = [...state.ended, { brand: deal.brand, day, grade: deal.grade,
    isBroken: broken }].slice(-60);
  if (broken) {
    state.results = [...state.results, 'broken' as const].slice(-10);
    creditBroken(state, deal.brand);
  }
}

/**
 * Signs an offer: the deal goes live, the brand's sticker is unlocked and, for a deal that
 * asks for a sticker, worn on the spot. What the plan said would end ends. No money moves yet.
 * @param save the Story save (the sticker is unlocked in it)
 * @param state the deals state, changed in place
 * @param offerId the offer
 * @param stickers the car's stickers, changed in place (the spot)
 * @param spot the spot ('' for none)
 * @param day the Story day
 * @param rep the player's rep (the signing bonus is of its win base)
 * @param carUid the owned car that wears the sticker (when the deal asks for one)
 * @returns the live deal, or null (the plan said no)
 */
export function signDeal(save: StorySave, state: DealsState, offerId: string,
  stickers: CarStickers, spot: string, day: number, rep: number, carUid = ''): LiveDeal | null {
  const offer = state.offers.find((each) => each.id === offerId);
  if (!offer) return null;
  const plan = planSign(state, offer, stickers, spot);
  const row = rowOf(offer.brand);
  if (!plan.ok || !row) return null;
  if (plan.replaces) endDeal(state, plan.replaces, day, false);
  if (plan.endsDeal && plan.endsDeal !== plan.replaces) endDeal(state, plan.endsDeal, day, false);
  const deal: LiveDeal = { id: offer.id, brand: offer.brand, kind: row.kind, code: offer.code,
    param: offer.param, grade: offer.grade, variant: offer.variant, value: offer.value,
    second: offer.second, left: offer.length, length: offer.length, signedDay: day,
    spot: plan.needsSpot ? spot : '', car: plan.needsSpot ? carUid : '', km: 0, strikes: 0,
    taken: 0,    bonusDue: Math.round(signingBonus(rep, offer.grade, offer.brand)
      * (seenBefore(state, offer.brand)
      ? BONUS_AGAIN_SHARE : 1)), earned: 0 };
  state.offers = state.offers.filter((each) => each.id !== offerId);
  state.live.push(deal);
  grantSticker(save, offer.brand);
  if (plan.needsSpot) stickers[spot as keyof CarStickers] = offer.brand;
  return deal;
}
