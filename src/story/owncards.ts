// story/owncards.ts - WHICH NEWS GETS ITS OWN CARD (?owncards; owner 12-29): a home that has opened
// for sale, and the sponsor offers that arrived, each told once on a card of their own after the
// events card. What was told is kept in the save (save.cards): the homes, and the last offers'
// ids (capped). A save without it starts with what is already there counted as told, so an old
// save opens without a flood; a card never shown stays waiting, so a SHOW ME that leaves the home
// loses nothing. No DOM: node tests it (tools/newevents.mjs).
import { FIX } from '../core/fixes.ts';
import { DEAL_MIN_REP } from './dealdata.ts';
import { HOMES, LADDER } from './homes.ts';
import { OFFERS_KEPT } from './cardssave.ts';
import { GUIDES } from './guides.ts';
import type { Guide } from './guides.ts';
import { homeOfSave } from './homebuy.ts';
import { ensureLists } from './newevents.ts';
import { balanceRep } from './repfloor.ts';
import type { Home } from './homes.ts';
import type { DealsState, Offer } from './dealoffers.ts';
import type { StorySave } from './save.ts';

/** @returns the homes (not the start home) whose rep the save has reached */
const reachedHomes = (rep: number): Home[] => HOMES.slice(1).filter((each) => balanceRep(rep)
  >= each.rep);

/**
 * Makes the lists of a save that has none: the homes open at the rep told, and the offers waiting,
 * count as told (a new career has neither, so everything that comes is told).
 * @param save the save, changed in place
 * @returns the lists are there (false: ?owncards is off)
 */
export function ensureCards(save: StorySave): boolean {
  if (!FIX.owncards || !ensureLists(save)) return false;
  save.cards ??= { homes: reachedHomes(save.told!.rep).map((each) => each.id),
    offers: (save.deals?.offers ?? []).map((each) => each.id).slice(-OFFERS_KEPT) };
  return true;
}

/**
 * The homes that have opened for sale and not been told, told from now on. A home no bigger than
 * the one owned is marked told and not given (it is no news).
 * @param save the save, changed in place
 * @returns the homes, smallest first (none: nothing to tell)
 */
export function takeHomes(save: StorySave | null | undefined): Home[] {
  if (!save || !FIX.homebuy || !ensureCards(save)) return [];
  const told = save.cards!.homes, fresh = reachedHomes(save.rep).filter((each) =>
    !told.includes(each.id));
  save.cards!.homes = [...told, ...fresh.map((each) => each.id)];
  const owned = LADDER.indexOf(homeOfSave(save));
  return fresh.filter((each) => LADDER.indexOf(each) > owned);
}

/**
 * The how-to cards of the home you own that have not been told, told from now on (one a guide, in
 * its order). A save made before guides existed has told none: a player who already owns such a
 * home is told once.
 * @param save the save, changed in place
 * @returns the guides (none: nothing to tell)
 */
export function takeGuides(save: StorySave | null | undefined): Guide[] {
  if (!save || !FIX.homegarage || !FIX.homebuy || !ensureCards(save)) return [];
  const told = save.cards!.guides ?? [], homeId = homeOfSave(save).id;
  const fresh = GUIDES.filter((each) => each.homes.includes(homeId) && !told.includes(each.id));
  if (!fresh.length) return [];
  save.cards!.guides = [...told, ...fresh.map((each) => each.id)];
  return fresh;
}

/**
 * The sponsor offers waiting that have not been told, told from now on. Telling is no sight of the
 * offer: the ribbon under MORE stays until its page is opened.
 * @param save the save, changed in place
 * @param state the deals state (made, with today's roll, by the caller)
 * @returns the offers, oldest first (none: nothing to tell)
 */
export function takeOffers(save: StorySave | null | undefined, state: DealsState): Offer[] {
  if (!save || !FIX.deals || save.rep < DEAL_MIN_REP || !ensureCards(save)) return [];
  const told = save.cards!.offers, fresh = state.offers.filter((each) => !told.includes(each.id));
  save.cards!.offers = [...told, ...fresh.map((each) => each.id)].slice(-OFFERS_KEPT);
  return fresh;
}

/**
 * The headline of the home card.
 * @param count how many homes
 * @returns the words
 */
export const homeTitle = (count: number): string => (count === 1 ? 'NEW HOME ON THE MARKET!'
  : count + ' NEW HOMES ON THE MARKET!');

/**
 * The headline of the sponsor card.
 * @param count how many offers
 * @returns the words
 */
export const offerTitle = (count: number): string => (count === 1 ? 'NEW SPONSOR OFFER!'
  : count + ' NEW SPONSOR OFFERS!');
