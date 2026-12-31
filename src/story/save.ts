// story/save.ts - THE STORY SAVE (?story, stage 1): its shape, the start money, reading one from
// anything (sanitise, migrate), the store and the main-menu GATE; the SAVE CODE is savecode.ts.
// Pure: no DOM, nothing read from the page, so node can test it (tools/storysavecheck.mjs). The
// storage key is its own, apart from the Test mode profile. docs/specs/story-stage1.md.
import { FIX } from '../core/fixes.ts';
import { cleanStickers } from '../stickers.ts';
import { paidField, toDeals } from './dealsave.ts';
import { toPending } from './pendingrun.ts';
import type { PendingRun } from './pendingrun.ts';
import type { DealsState } from './dealoffers.ts';
import type { CarStickers } from '../stickers.ts';
import { STAT_NAMES, stockLevels } from '../carlevels.ts';
import type { CarLevels } from '../carlevels.ts';
import { toEvents } from './eventsave.ts';
import { toChallenges } from './challengesave.ts';
import type { ChallengeRecord } from './challengesave.ts';
import type { EventRecord } from './eventsave.ts';
import { dentsField } from './hurtlook.ts';
import { ticketsField } from './tickets.ts';
import { readRep } from './repfloor.ts';
import { CARSTLE, CARSTLE_TRACKS, LADDER } from './homes.ts';
import { toCarstleBest } from './carstlebest.ts';
import type { CarstleBest } from './carstlebest.ts';
import { toCardsTold } from './cardssave.ts';
import type { CardsTold } from './cardssave.ts';

/** The five difficulties' ids (ai/traits.ts DIFFICULTIES), easiest first. */
export const STORY_DIFFS = ['mobile', 'game', 'realish', 'rich', 'real'] as const;
/** A Story difficulty id. */
export type StoryDiff = typeof STORY_DIFFS[number];

// pounds: the start money by difficulty (owner 11-22)
export const START_MONEY: Record<StoryDiff, number> = {
  mobile: 3000, game: 2200, realish: 1600, rich: 1200, real: 900 };

/** The licences a save may hold. */
export const LICENCES = ['driving', 'advanced', 'ards'] as const;

/** How many colours the licence's helmet and visor can be (menu/licencecard.ts holds the table). */
export const LICENCE_COLOURS = 8;

/** The driving licence's card (?licacc): the helmet and visor colour picks and the game day. */
export interface LicenceCard { helmet: number; visor: number; day: number }

/** The loan terms' ids (story/bank.ts holds the table), shortest first. */
export const TERM_IDS = ['short', 'medium', 'long'] as const;
/** A loan term's id. */
export type TermId = typeof TERM_IDS[number];

/** The loan held (?storybank): what is still owed, the share of each prize, events left. */
export interface StoryLoan {
  term: TermId; borrowed: number; owed: number; share: number; left: number;
}

/** A mortgage: what is still owed, the share of each prize it takes and the events it has left. */
export interface StoryMortgage { owed: number; share: number; left: number }

/** One line of the bank's payments list: words and pounds (minus is money out). */
export interface Payment { what: string; amount: number }

/** A used car's condition on a selling site (story/market.ts holds the prices and the looks). */
export const CONDITION_IDS = ['tired', 'fair', 'good', 'tidy'] as const;
/** A condition's id. */
export type ConditionId = typeof CONDITION_IDS[number];

/** A set of tyres: which tyre, and the wear of each (FL FR RL RR, 0-1). */
export interface TyreSet { tyre: string; wear: number[]; gift?: boolean }
// the most street offers a slot's record keeps (finished, paid)
const STREET_KEPT = 40;
// pounds: the most a car's owed repairs may read, and the parts it keeps hurt shares of
const OWED_TOP = 10_000_000, HURT_PARTS = 4;
// the most sets a pasted code may put on the rack: the biggest home's (story/homes.ts; the
// Carstle's with ?carstle)
const RACK_GUARD = FIX.carstle ? 150 : 100;

/**
 * One car you own (an instance: two of one model are two cars): its own id, its model, its
 * condition and its upgrade levels (1-10 each). Bought tyres (?storymoney): the set on the car
 * (none: the car's own factory set, unworn).
 */
export interface OwnedCar {
  id: string; carId: string; condition: ConditionId; levels: CarLevels; set?: TyreSet;
  /** the levels it was bought with, in STAT_NAMES order (short: it is in the save code), when
   * they are not its model's stock (story/carworth.ts) */
  came?: number[];
  /** ?storycosts: pounds still owed for repairs and fines (the car is locked), and which parts
   * were hurt (engine, body, suspension, quality: 0-1); dents: how it looks (hurtlook.ts) */
  owed?: number; hurt?: number[]; dents?: string;
  /** ?homecars: how many events it was taken out for (its parked look changes with each) */
  uses?: number;
  /** ?storypaint: its own paint (menu/storycars.ts storyDress): none saved yet = not taken from
   * the profile yet, {} = the car's own colours */
  paint?: OwnedPaint;
  /** ?deals: pounds paid where a sponsor's discount was used - 'car' for the car, 'engine3' for a
   * level of a part: nothing bought on a discount ever sells for more (story/carworth.ts) */
  paid?: Record<string, number>;
}

/** The colours of one owned car: body, second, third, rims (empty = stock) and the spokes. */
export interface OwnedPaint {
  paint?: string; trim?: string; third?: string; rims?: string; spokes?: string;
  stickers?: CarStickers;   // its own stickers (empty until a Story sponsor deal gives some)
}

/**
 * The selling sites' market (?flogger): the seed the adverts are drawn from, the adverts bought
 * ('slot.number@second' of the sale) and the adverts saved ('slot.number').
 */
export interface MarketState { seed: number; bought: string[]; saved: string[] }

/** The Story save. Name and race number stay in the profile (Settings). */
export interface StorySave {
  v: number;
  diff: StoryDiff;
  money: number;
  rep: number;
  licences: string[];
  owned: OwnedCar[];   // the cars you own: any number, a model any number of times
  done: string[];   // ids done: events (stage 2+) and Test Centre missions ('tc1' .. 'tc6')
  tried: boolean;   // started the Test Centre missions in Story
  started: boolean;   // the start (difficulty, name, number) was finished
  card?: LicenceCard;   // ?licacc: the driving licence's helmet picks and the day it was earned
  /** ?resultskept: a run whose results are showing (story/pendingrun.ts), until ACCEPT */
  pending?: PendingRun;
  loan?: StoryLoan;   // ?storybank: the one loan held, if any
  home?: string;   // ?homebuy: the id of the home you bought (story/homes.ts; none: the caravan)
  carstleTrack?: string;   // ?carstle: the Carstle's track, locked in with the buying (a, b or c)
  carstleBest?: CarstleBest;   // ?carstle: your best clean lap on it, and the car that did it
  mortgage?: StoryMortgage;   // ?homebuy: the mortgage held on it, if any (story/bank.ts)
  payments?: Payment[];   // ?storybank: the bank's payments, newest first (the last 30)
  // the car brought forward of a model you own more than once: car ids, at most one a model
  front?: string[];
  pick?: string;   // ?storyhub: the model the Story garage stands at home (Test mode's is apart)
  market?: MarketState;   // ?flogger: the selling sites' adverts (a seed and the clock)
  spum?: { day: number; bought: number[] };   // ?storymoney: today's part-worns already bought
  hw?: { done: number[] };   // ?storymoney: the highway offers finished (story/highwayrun.ts key)
  // ?streetraces: the street offers finished and paid (story/streetrace.ts key)
  street?: { done: number[]; paid: number[]; dealt?: number[] };
  // ?storyevents: the championships entered, by event id (story/eventsave.ts)
  events?: Record<string, EventRecord>;
  // ?challenges: the challenges tried, by id (story/challengesave.ts)
  challenges?: Record<string, ChallengeRecord>;
  rack?: TyreSet[];   // ?storymoney: the tyre sets used before, one rack for all cars, oldest first
  deals?: DealsState;   // ?deals: the sponsors' offers and the live deals (story/dealoffers.ts)
  stickers?: string[];   // ?stickers: the sponsor brands whose sticker a deal has given you
  // ?trophyset: the classes whose DIAMOND trophy is earned, for ever (story/diamond.ts)
  diamonds?: string[];
  tickets?: string[];   // ?ticketlog: the last police tickets, newest first (story/tickets.ts)
  // ?newevents: the events whose card was opened (no NEW ribbon), and what has been told as
  // unlocked: the highest rep and the licences it was told at (story/newevents.ts)
  opened?: string[];
  told?: Told;
  // ?owncards: the homes and sponsor offers their own cards have told (story/owncards.ts)
  cards?: CardsTold;
  warmer?: number;   // ?tyrewarmer: the tyre warmer bought, and the heat it is set to, C
  repBy?: Record<string, number>;   // ?tyrewarmer: the rep earned by kind of event (repbykind.ts)
}

/** What the unlock card has told: everything open at this rep with these licences. */
export interface Told { rep: number; licences: string[] }

/** What is kept on the device: the save and the device's own "backed out of Story" flag. */
export interface StoryStore { v: number; save: StorySave | null; backedOut: boolean }

export const SAVE_VERSION = 1;
export const STORE_KEY = 'carsim.story.v1';
// ?tyrewarmer: the heats a warmer is set to, C (COOL, WARM, HOT; story/warmer.ts names them)
export const WARMER_HEATS: readonly number[] = [30, 60, 90];
// the most any money or rep figure may be (pounds / points): a pasted code cannot hold more
const MAX_FIGURE = 99999999;
// the most ids a list may hold, and an id's shape
const MAX_LIST = 200;
const ID_SHAPE = /^[a-z0-9-]{1,40}$/;
/**
 * A fresh save at the start of Story.
 * @param diff the difficulty, locked for the save
 * @param licences licences carried over (a restart keeps them)
 * @returns the save
 */
export function newSave(diff: StoryDiff, licences: string[] = []): StorySave {
  return { v: SAVE_VERSION, diff, money: START_MONEY[diff], rep: 0, licences: [...licences],
    owned: [], done: [], tried: false, started: false };
}

/**
 * A restart: only the licences stay (and "tried", so the gate never closes again); the difficulty
 * may change and the start money follows it.
 * @param save the save before
 * @param diff the difficulty now
 * @returns the new save
 */
export function restartSave(save: StorySave, diff: StoryDiff): StorySave {
  const fresh = newSave(diff, save.licences);
  fresh.tried = save.tried;
  fresh.started = true;
  if (save.card) fresh.card = { ...save.card };
  return fresh;
}

const toCount = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value)
  ? Math.max(0, Math.min(MAX_FIGURE, Math.floor(value))) : 0);

// the most payments kept, the longest a payment's words may be
export const MAX_PAYMENTS = 30;
const MAX_WORDS = 32;
// the characters payment words may hold (they are written into the menu, so no markup)
const WORDS_SHAPE = /[^A-Za-z0-9 .,'+-]/g;

/**
 * Payment words as the list keeps them: only the allowed characters, trimmed, at most 32.
 * @param words any text
 * @returns the clean words
 */
export const cleanWords = (words: string): string =>
  words.replace(WORDS_SHAPE, '').trim().slice(0, MAX_WORDS);

/**
 * The loan from anything: a known term, whole numbers, a share of 1-100; nothing owed is no loan.
 * @param value the parsed value
 * @returns the loan, or undefined when it is not one
 */
function toMortgage(value: unknown): StoryMortgage | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  const owed = toCount(data.owed), share = toCount(data.share);
  if (owed < 1 || share < 1 || share > 100) return undefined;
  return { owed, share, left: Math.min(99, toCount(data.left)) };
}

function toLoan(value: unknown): StoryLoan | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  const term = TERM_IDS.find((entry) => entry === data.term);
  const owed = toCount(data.owed), share = toCount(data.share);
  if (!term || owed < 1 || share < 1 || share > 100) return undefined;
  return { term, borrowed: toCount(data.borrowed), owed, share,
    left: Math.min(99, toCount(data.left)) };
}

/**
 * The payments list from anything: newest first, capped, words cleaned, amounts whole pounds.
 * @param value the parsed value
 * @returns the payments (empty when it is not a list)
 */
function toPayments(value: unknown): Payment[] {
  if (!Array.isArray(value)) return [];
  const kept: Payment[] = [];
  for (const entry of value.slice(0, MAX_PAYMENTS)) {
    const data = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    const what = typeof data.what === 'string' ? cleanWords(data.what) : '';
    const amount = typeof data.amount === 'number' && Number.isFinite(data.amount)
      ? Math.max(-MAX_FIGURE, Math.min(MAX_FIGURE, Math.trunc(data.amount))) : 0;
    if (what && amount) kept.push({ what, amount });
  }
  return kept;
}

// the most adverts kept as bought or saved, and an advert's key shapes
// ('[site:]slot.number[@second]')
const MAX_BOUGHT = 60, MAX_SAVED = 16;
const SAVED_SHAPE = /^(?:[a-z]{1,12}:)?(?:s\d{1,2}~)?\d{1,2}\.\d{1,6}$/;
const BOUGHT_SHAPE = /^(?:[a-z]{1,12}:)?(?:s\d{1,2}~)?\d{1,2}\.\d{1,6}@\d{1,11}$/;

/**
 * The market state from anything: a whole seed, adverts keyed in the shapes above.
 * @param value the parsed value
 * @returns the market, or undefined when it is not one
 */
function toMarket(value: unknown): MarketState | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  const keep = (list: unknown, shape: RegExp, most: number): string[] => (Array.isArray(list)
    ? [...new Set(list.filter((item): item is string => typeof item === 'string'
      && shape.test(item)))].slice(0, most) : []);
  return { seed: toCount(data.seed), bought: keep(data.bought, BOUGHT_SHAPE, MAX_BOUGHT),
    saved: keep(data.saved, SAVED_SHAPE, MAX_SAVED) };
}

/** One level of a car from anything: a whole 1-10, else 0 (not a level). */
const toLevel = (level: unknown): number => (typeof level === 'number' && Number.isFinite(level)
  ? Math.min(10, Math.max(1, Math.round(level))) : 0);

/**
 * One car's condition and levels from anything: a known condition and every level a whole 1-10;
 * what is missing is the car's stock, in good condition (a save from before the Flogger).
 * @param carId the car's model
 * @param value the parsed value (may be anything)
 * @returns the condition and levels
 */
function toCondition(carId: string, value: unknown):
  Pick<OwnedCar, 'condition' | 'levels' | 'came'> {
  const data = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const came: unknown[] = Array.isArray(data.came) ? data.came : [];
  const bought = Object.fromEntries(STAT_NAMES.map((stat, i) => [stat, came[i]]));
  return { condition: CONDITION_IDS.find((each) => each === data.condition) ?? 'good',
    levels: toLevels(carId, data.levels), ...cameField(carId, toLevels(carId, bought)) };
}

/** A car's levels from anything: a missing or bad one is the model's stock. */
function toLevels(carId: string, value: unknown): CarLevels {
  const raw = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const stock = stockLevels(carId), levels = {} as CarLevels;
  for (const stat of STAT_NAMES) levels[stat] = toLevel(raw[stat]) || stock?.[stat] || 5;
  return levels;
}

/** The levels a car was bought with, kept only when they are not its model's stock. */
function cameField(carId: string, levels: CarLevels): { came?: number[] } {
  const stock = stockLevels(carId);
  return stock && STAT_NAMES.some((stat) => levels[stat] !== stock[stat])
    ? { came: STAT_NAMES.map((stat) => levels[stat]) } : {};
}

/**
 * A tyre set from anything: a tyre id and four wear figures clamped to 0-1.
 * @param value the parsed value
 * @returns the set, or undefined when it is not one
 */
function toSet(value: unknown): TyreSet | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  if (typeof data.tyre !== 'string' || !ID_SHAPE.test(data.tyre)) return undefined;
  const raw = Array.isArray(data.wear) ? data.wear : [];
  const wear = [0, 1, 2, 3].map((i) => {
    const each = Number(raw[i]);
    return Number.isFinite(each) ? Math.round(Math.min(1, Math.max(0, each)) * 1000) / 1000 : 0;
  });
  return data.gift === true ? { tyre: data.tyre, wear, gift: true } : { tyre: data.tyre, wear };
}

/**
 * SPUM's record of today's buys from anything: the Story day and the places bought (0-3).
 * @param value the parsed value
 * @returns the record, or undefined when it is not one
 */
function toSpum(value: unknown): StorySave['spum'] {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  const bought = Array.isArray(data.bought) ? [...new Set(data.bought.filter(
    (place): place is number => Number.isInteger(place) && place >= 0 && place < 8))] : [];
  return { day: toCount(data.day), bought: bought.slice(0, 8) };
}

/**
 * The highway offers finished, from anything (an old save's day count is dropped).
 * @param value the parsed record
 * @returns the record, or undefined
 */
function toHw(value: unknown): StorySave['hw'] {
  if (!value || typeof value !== 'object') return undefined;
  const done = (value as Record<string, unknown>).done;
  if (!Array.isArray(done)) return undefined;
  return { done: done.filter((key): key is number => Number.isInteger(key) && key >= 0)
    .slice(-MAX_LIST) };
}

/**
 * The street offers finished and paid from anything.
 * @param value the parsed record
 * @returns the record, or undefined
 */
function toStreet(value: unknown): StorySave['street'] {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  const keys = (list: unknown): number[] => (Array.isArray(list) ? list : []).filter(
    (key): key is number => Number.isInteger(key) && key >= 0).slice(-STREET_KEPT);
  // (dealt: offer key, then the rep its field was dealt at, in pairs)
  const dealt = keys(data.dealt);
  return { done: keys(data.done), paid: keys(data.paid),
    ...(dealt.length >= 2 ? { dealt: dealt.slice(0, dealt.length - (dealt.length % 2)) } : {}) };
}

/**
 * The set on a car as a field to spread into it (none when there is none).
 * @param value the parsed set
 * @returns the field
 */
const setField = (value: unknown): { set?: TyreSet } => {
  const set = toSet(value);
  return set ? { set } : {};
};

/**
 * The times a car was used, from anything: nothing unless a positive whole number.
 * @param data the parsed car
 * @returns the field
 */
function usesField(data: Record<string, unknown>): { uses?: number } {
  const uses = typeof data.uses === 'number' ? Math.min(USES_TOP, Math.floor(data.uses)) : 0;
  return uses > 0 ? { uses } : {};
}

/**
 * An owned car's paint from anything: each colour a short text, else left out.
 * @param data the parsed car
 * @returns the field (none: nothing saved)
 */
function paintField(data: Record<string, unknown>): { paint?: OwnedPaint } {
  if (!data.paint || typeof data.paint !== 'object') return {};
  const raw = data.paint as Record<string, unknown>, paint: OwnedPaint = {};
  for (const key of PAINT_KEYS) {
    const value = raw[key];
    if (typeof value === 'string' && value.length <= PAINT_TEXT_MAX) paint[key] = value;
  }
  if (raw.stickers) paint.stickers = cleanStickers(raw.stickers);
  return { paint };
}

/**
 * The repairs a car still owes, from anything: nothing unless a positive sum was owed.
 * @param data the parsed car
 * @returns the fields
 */
function owedField(data: Record<string, unknown>): Pick<OwnedCar, 'owed' | 'hurt' | 'dents'> {
  const owed = typeof data.owed === 'number' && data.owed > 0 ? Math.min(OWED_TOP,
    Math.round(data.owed)) : 0;
  if (!owed) return {};
  const hurt = (Array.isArray(data.hurt) ? data.hurt : []).slice(0, HURT_PARTS)
    .map((part) => (typeof part === 'number' ? Math.min(1, Math.max(0, part)) : 0));
  return { owed, hurt, ...dentsField(data.dents) };
}

/**
 * The shared tyre rack from anything: at most RACK_GUARD sets, the newest kept.
 * @param value the parsed rack
 * @returns the sets, oldest first
 */
const toRack = (value: unknown): TyreSet[] => (Array.isArray(value) ? value : []).slice(-RACK_GUARD)
  .map(toSet).filter((each): each is TyreSet => !!each);

// the most cars a save holds: a guard so a pasted code cannot be made huge, not a play limit
const MAX_OWNED = 500;
// the most uses a car counts (the saved number stays small)
const USES_TOP = 99999;
// the colours an owned car keeps (OwnedPaint), each a short text: a #rrggbb, empty, or a spoke name
export const PAINT_KEYS = ['paint', 'trim', 'third', 'rims', 'spokes'] as const;
const PAINT_TEXT_MAX = 16;

/** @returns a car id not in the set ('c1', 'c2' ...) */
function freshCarId(used: Set<string>): string {
  let number = used.size + 1;
  while (used.has('c' + number)) number++;
  return 'c' + number;
}

/**
 * The cars owned from anything. A save from before instances listed model ids with a fleet of
 * conditions and levels beside it: each id becomes one car, its fleet entry carried over.
 * @param value the parsed owned list
 * @param fleet the parsed old fleet (model id -> condition and levels), if any
 * @returns the cars, each with an id of its own
 */
function toOwned(value: unknown, fleet: unknown): OwnedCar[] {
  if (!Array.isArray(value)) return [];
  const oldFleet = (fleet && typeof fleet === 'object' ? fleet : {}) as Record<string, unknown>;
  const cars: OwnedCar[] = [], used = new Set<string>();
  for (const entry of value.slice(0, MAX_OWNED)) {
    const isOld = typeof entry === 'string';
    const data = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    const carId = isOld ? entry : data.carId;
    if (typeof carId !== 'string' || !ID_SHAPE.test(carId)) continue;
    let carUid = typeof data.id === 'string' && ID_SHAPE.test(data.id) ? data.id : '';
    if (!carUid || used.has(carUid)) carUid = freshCarId(used);
    used.add(carUid);
    cars.push({ id: carUid, carId, ...toCondition(carId, isOld ? oldFleet[carId] : data),
      ...setField(data.set), ...owedField(data), ...usesField(data),
      ...paintField(data), ...paidField(data) });
  }
  return cars;
}

/**
 * Adds a car to the save: a car of its own, whatever else of the model is owned.
 * @param save the save, changed in place
 * @param carId the model
 * @param condition its condition
 * @param levels its levels (copied)
 * @returns the car
 */
export function addOwnedCar(save: StorySave, carId: string, condition: ConditionId,
  levels: CarLevels): OwnedCar {
  const car = { id: freshCarId(new Set(save.owned.map((each) => each.id))), carId, condition,
    levels: { ...levels }, ...cameField(carId, levels), ...(FIX.storypaint ? { paint: {} } : {}) };
  save.owned.push(car);
  return car;
}

/**
 * Your car of a model: the one brought forward, else the first bought.
 * @param save the save
 * @param carId the model
 * @returns the owned car, or undefined
 */
export function carOfModel(save: StorySave, carId: string): OwnedCar | undefined {
  const cars = save.owned.filter((car) => car.carId === carId);
  return cars.find((car) => save.front?.includes(car.id)) ?? cars[0];
}

/**
 * Brings a car forward: it is the one of its model the garage, the home and a race use.
 * @param save the save, changed in place
 * @param car the owned car
 */
export function bringForward(save: StorySave, car: OwnedCar): void {
  const others = save.owned.filter((each) => each.carId === car.carId).map((each) => each.id);
  save.front = [...(save.front ?? []).filter((each) => !others.includes(each)), car.id];
}

/** @returns the models you own, each once, in the order bought */
export const ownedModels = (save: StorySave): string[] => [...new Set(save.owned.map(
  (car) => car.carId))];

/**
 * The model the Story garage stands at home: the pick when still owned, else the first owned.
 * @param save the save
 * @returns the model id, or null (no car)
 */
export function homeModel(save: StorySave): string | null {
  const models = ownedModels(save);
  return save.pick && models.includes(save.pick) ? save.pick : models[0] ?? null;
}

const toIds = (value: unknown, allowed?: readonly string[]): string[] => {
  if (!Array.isArray(value)) return [];
  const kept = value.filter((entry): entry is string => typeof entry === 'string'
    && (allowed ? allowed.includes(entry) : ID_SHAPE.test(entry)));
  return [...new Set(kept)].slice(0, MAX_LIST);
};

/**
 * A licence card from anything: both picks a whole index of the colour table, the day a whole
 * number of game days.
 * @param value the parsed value
 * @returns the card, or undefined when it is not one
 */
function toCard(value: unknown): LicenceCard | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  const isPick = (pick: unknown): pick is number => typeof pick === 'number'
    && Number.isInteger(pick) && pick >= 0 && pick < LICENCE_COLOURS;
  if (!isPick(data.helmet) || !isPick(data.visor)) return undefined;
  return { helmet: data.helmet, visor: data.visor, day: toCount(data.day) };
}

/**
 * The home and its mortgage from anything (a mortgage is kept only with a home).
 * @param data the parsed save
 * @returns the fields that are present
 */
function homeFields(data: Record<string, unknown>):
  Pick<StorySave, 'home' | 'mortgage' | 'carstleTrack' | 'carstleBest'> {
  const home = LADDER.slice(1).find((entry) => entry.id === data.home)?.id;
  const mortgage = home ? toMortgage(data.mortgage) : undefined;
  // (a track only with the Carstle, and the Carstle only with a track: neither is kept alone)
  const track = CARSTLE_TRACKS.find((key) => key === data.carstleTrack);
  const isCarstle = home === CARSTLE.id && !!track;
  const best = isCarstle ? toCarstleBest(data.carstleBest) : undefined;
  return { ...(home && (home !== CARSTLE.id || isCarstle) ? { home } : {}),
    ...(mortgage && (home !== CARSTLE.id || isCarstle) ? { mortgage } : {}),
    ...(isCarstle ? { carstleTrack: track } : {}),
    ...(best ? { carstleBest: best } : {}) };
}

/**
 * Rebuilds a save from anything: every field is checked and clamped, unknown keys dropped.
 * @param raw the parsed value
 * @returns the clean save, or null when it is not a save at all (no valid difficulty)
 */
export function sanitise(raw: unknown): StorySave | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  const diff = STORY_DIFFS.find((entry) => entry === data.diff);
  if (!diff) return null;
  const card = toCard(data.card), loan = toLoan(data.loan), payments = toPayments(data.payments);
  const owned = toOwned(data.owned, data.fleet), market = toMarket(data.market);
  const rack = toRack(data.rack), spum = toSpum(data.spum), runsToday = toHw(data.hw);
  // (the ARDS licence needs the driving one; no other id of the test is kept)
  const held = toIds(data.licences, LICENCES);
  const licences = held.includes('driving') ? held : held.filter((one) => one !== 'ards');
  const done = toIds(data.done).filter((one) => !one.startsWith('ards')
    || ARDS_PARTS.includes(one) || one === ARDS_FEE_MARK);
  const pick = typeof data.pick === 'string' && owned.some((car) => car.carId === data.pick)
    ? data.pick : undefined;
  return { v: SAVE_VERSION, diff, money: toCount(data.money), rep: readRep(data.rep, toCount),
    licences, owned, done,
    tried: data.tried === true, started: data.started === true,
    ...(card ? { card } : {}), ...(loan ? { loan } : {}), ...pendingField(data),
    ...(payments.length ? { payments } : {}), ...(pick ? { pick } : {}),
    ...homeFields(data),
    ...(market ? { market } : {}), ...(rack.length ? { rack } : {}),
    ...(spum ? { spum } : {}), ...(runsToday ? { hw: runsToday } : {}),
    ...laterFields(data, owned) };
}

/**
 * The pending run of a save, when it holds a whole one.
 * @param data the parsed save
 * @returns the field, or nothing
 */
function pendingField(data: Record<string, unknown>): Pick<StorySave, 'pending'> {
  const pending = toPending(data.pending);
  return pending ? { pending } : {};
}

/**
 * The save's later optional fields from anything: the street offers, the stickers, the cars
 * brought forward.
 * @param data the parsed save
 * @param owned its cars
 * @returns the fields that are present
 */
function laterFields(data: Record<string, unknown>, owned: OwnedCar[]):
  Pick<StorySave, 'street' | 'deals' | 'stickers' | 'front' | 'events' | 'diamonds' | 'tickets'
  | 'opened'
  | 'told' | 'cards' | 'challenges' | 'warmer' | 'repBy'> {
  const street = toStreet(data.street), stickers = toIds(data.stickers);
  const events = toEvents(data.events), diamonds = toIds(data.diamonds);
  const challenges = toChallenges(data.challenges), deals = toDeals(data.deals);
  const front = toIds(data.front).filter((each) => owned.some((car) => car.id === each));
  return { ...(front.length ? { front } : {}), ...ticketsField(data.tickets),
    ...newEventsFields(data), ...warmerFields(data),
    ...(toCardsTold(data.cards) ? { cards: toCardsTold(data.cards) } : {}),
    ...(street ? { street } : {}), ...(events ? { events } : {}),
    ...(challenges ? { challenges } : {}), ...(deals ? { deals } : {}),
    ...(stickers.length ? { stickers } : {}), ...(diamonds.length ? { diamonds } : {}) };
}

/**
 * The ?tyrewarmer fields from anything: the heat of a warmer bought (one of the three) and the rep
 * earned by kind of event.
 * @param data the parsed save
 * @returns the fields that are present
 */
function warmerFields(data: Record<string, unknown>): Pick<StorySave, 'warmer' | 'repBy'> {
  const heat = typeof data.warmer === 'number' && WARMER_HEATS.includes(data.warmer)
    ? data.warmer : undefined;
  const entries = data.repBy && typeof data.repBy === 'object' && !Array.isArray(data.repBy)
    ? Object.entries(data.repBy as Record<string, unknown>).filter(([kind]) =>
      /^[a-z]{1,12}$/.test(kind)).slice(0, 16).map(([kind, rep]): [string, number] =>
      [kind, toCount(rep)]) : [];
  return { ...(heat !== undefined ? { warmer: heat } : {}),
    ...(entries.length ? { repBy: Object.fromEntries(entries) } : {}) };
}

/**
 * The ?newevents lists from anything: the events opened and what has been told (both kept when
 * present, even empty: an empty list says "a new career", a missing one "an old save").
 * @param data the parsed save
 * @returns the fields that are present
 */
function newEventsFields(data: Record<string, unknown>): Pick<StorySave, 'opened' | 'told'> {
  const told = data.told && typeof data.told === 'object' ? data.told as Record<string, unknown>
    : null;
  return { ...(Array.isArray(data.opened) ? { opened: toIds(data.opened) } : {}),
    ...(told ? { told: { rep: readRep(told.rep, toCount),
      licences: toIds(told.licences, LICENCES) } } : {}) };
}

/** The mission whose pass earns the driving licence: the driving test. */
export const DRIVING_TEST_ID = 'tc5';

// ?ardstest: the ARDS test's three parts and the mark that its fee is paid (all in save.done)
export const ARDS_PARTS = ['ards1', 'ards2', 'ards3'], ARDS_FEE_MARK = 'ards-fee';

/**
 * Records a passed mission in the save; the driving test also earns the driving licence. A
 * licence and a done mission are never taken back (a later failure never reaches here).
 * @param save the save, changed in place
 * @param missionId the mission passed
 * @param cardDay ?licacc: the game day to write on the licence card (null: no card is made)
 * @returns the licence was earned just now
 */
export function recordMissionPass(save: StorySave, missionId: string,
  cardDay: number | null = null): boolean {
  if (!ID_SHAPE.test(missionId)) return false;
  if (!save.done.includes(missionId) && save.done.length < MAX_LIST) save.done.push(missionId);
  const isEarned = missionId === DRIVING_TEST_ID && !save.licences.includes('driving');
  if (isEarned) save.licences.push('driving');
  if (isEarned && cardDay !== null) save.card = { helmet: 0, visor: 0, day: toCount(cardDay) };
  return isEarned;
}

/** Older save shapes upgraded one version at a time (none yet: version 1 is the first). */
const MIGRATIONS: Record<number, (old: Record<string, unknown>) => Record<string, unknown>> = {};

/**
 * Brings a parsed save up to this version.
 * @param raw the parsed value
 * @returns the save, or why not
 */
export function migrate(raw: unknown): { save: StorySave } | { why: 'shape' | 'old' | 'newer' } {
  if (!raw || typeof raw !== 'object') return { why: 'shape' };
  let data = raw as Record<string, unknown>;
  let version = typeof data.v === 'number' ? Math.floor(data.v) : 0;
  if (version < 1) return { why: 'old' };
  if (version > SAVE_VERSION) return { why: 'newer' };
  while (version < SAVE_VERSION) {
    const step = MIGRATIONS[version];
    if (!step) return { why: 'old' };
    data = step(data);
    version++;
  }
  const save = sanitise(data);
  return save ? { save } : { why: 'shape' };
}

/** @returns an empty store (no save) */
export const emptyStore = (): StoryStore => ({ v: 1, save: null, backedOut: false });

/**
 * Reads the store, tolerant of anything: bad JSON, the wrong shape, no storage = no save.
 * @param storage localStorage, or anything with getItem (null: none)
 * @returns the store
 */
export function readStore(storage: { getItem: (key: string) => string | null } | null): StoryStore {
  try {
    const raw = JSON.parse(storage?.getItem(STORE_KEY) || 'null') as Record<string, unknown>;
    if (!raw || typeof raw !== 'object') return emptyStore();
    const found = raw.save ? migrate(raw.save) : null;
    return { v: 1, save: found && 'save' in found ? found.save : null,
      backedOut: raw.backedOut === true };
  } catch {
    return emptyStore();
  }
}

/**
 * Writes the store (quietly nothing when storage is missing or full).
 * @param storage localStorage, or anything with setItem (null: none)
 * @param store the store
 */
export function writeStore(storage: { setItem: (key: string, value: string) => void } | null,
  store: StoryStore): void {
  try {
    storage?.setItem(STORE_KEY, JSON.stringify(store));
  } catch { /* private window or full: the in-memory store carries on */ }
}

/** What the main menu does with TEST MODE. */
export type Gate = 'open' | 'tc-only' | 'locked';

/**
 * The TEST MODE gate (owner 12-14): locked until Story's driving test is tried or Story backed out
 * of; then the Test Centre only until the licence; after it everything.
 * @param storyOn the ?story switch
 * @param store the story store
 * @returns the gate
 */
export function gateOf(storyOn: boolean, store: StoryStore): Gate {
  if (!storyOn) return 'open';
  if (store.save?.licences.includes('driving')) return 'open';
  if (store.save?.tried || store.backedOut) return 'tc-only';
  return 'locked';
}
