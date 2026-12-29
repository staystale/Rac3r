// story/market.ts - THE SELLING SITES' MARKET (?flogger; docs/specs/story-requirements.md section
// 4): ONE system for every place that sells cars, used or new; a place is a row of SITES (its car
// pool, its
// condition mix, how many adverts at a time, how long each lasts). Nothing is stored but a seed:
// each site slot holds one advert after another, every advert's car, condition, spec, price and
// life drawn from (seed, slot, number), its start the end of the one before - so the same seed and
// the same time always give the same adverts, in any session, and the SAVE CODE carries them.
// An advert bought ends at the moment it was bought (a new one starts in its slot at once).
// No DOM and no clock read here (the caller passes the time), so node tests it
// (tools/storysavecheck.mjs). Every number is a PROPOSAL for the owner to change.
import { lcg, hash2d } from '../core/random.ts';
import { CAR_CLASSES } from '../carclass.ts';
import { carValueOf } from '../upgradeprice.ts';
import { ROSTER } from '../cars.ts';
import { LEVEL_MAX, LEVEL_MIN, STAT_NAMES, stockLevels } from '../carlevels.ts';
import { FIX } from '../core/fixes.ts';
import { APPROVED_USED, NEW_PRICES, SITES } from './sitedata.ts';
import { fitsOpenAtStep, leanCars, leanOf, roleOf } from './careerlean.ts';
import type { Career, SlotRole } from './careerlean.ts';
import type { Site } from './sitedata.ts';
import { moveMoney } from './bank.ts';
import { carQuote, noteCarPaid } from './cardeal.ts';
import type { CarLevels } from '../carlevels.ts';
import { addOwnedCar } from './save.ts';
import type { ConditionId, MarketState, StorySave } from './save.ts';

/** How a condition prices and wears a car, in the words the advert shows. */
interface ConditionSpec {
  name: string;
  price: [number, number];   // the share of the car's USED price (car-values.md), low and high
  quality: [number, number];   // QUALITY levels from the car's stock, low and high (worn: minus)
}

// ?customlock: BODY levels off the car's stock by condition, low and high (a worn body keeps the
// looks - PAINT, STICKERS - locked until it is upgraded); the better conditions keep their stock
const BODY_WEAR: Partial<Record<ConditionId, [number, number]>> = { tired: [-2, -1],
  fair: [-1, 0] };

/** The conditions, worst first. USED is the middle of the whole range (the doc's "typical"). */
export const CONDITION_SPEC: Record<ConditionId, ConditionSpec> = {
  tired: { name: 'TIRED', price: [0.5, 0.75], quality: [-4, -2] },
  fair: { name: 'FAIR', price: [0.75, 0.95], quality: [-2, -1] },
  good: { name: 'GOOD', price: [0.95, 1.15], quality: [-1, 0] },
  tidy: { name: 'TIDY', price: [1.15, 1.4], quality: [0, 1] },
};

export { SITES } from './sitedata.ts';
export type { Site } from './sitedata.ts';

// seconds since 1970: where every slot's chain of adverts starts (any fixed past date will do)
const EPOCH_S = 1767225600;
// the most adverts walked from the epoch to a slot's time (a guard; years take about 1,500)
const MAX_WALK = 40000;
const HOUR_S = 3600;
// the class types of the road family a general site does not sell (buses and lorries)
const NOT_SOLD_TYPES = ['Bus', 'Truck'];

/** One advert: a car at a price, its condition and levels, its words and its life. */
export interface Listing {
  key: string;   // 'slot.number' (a site below Flogger: 'site:slot.number'): what the save keeps
  site: string;
  carId: string;
  condition: ConditionId;
  price: number;   // pounds
  levels: CarLevels;   // its upgrade levels (stock, worn by the condition, fitted parts)
  title: string;   // the advert's slogan (the car's name is the roster's)
  seller: string;
  startS: number;   // seconds since 1970
  endS: number;
  fate: 'SOLD' | 'TAKEN DOWN';   // what became of it when it ended
  // a fibbing advert says the car is better than it is: condition and levels as the advert claims
  // them (the price is asked for those); condition and levels above are the car's own
  claim?: { condition: ConditionId; levels: CarLevels };
  isNew?: boolean;   // a new car from a main dealer
}

/** What the advert says of the car: its claim when it fibs, else the car's own. */
export const shownOf = (listing: Listing): { condition: ConditionId; levels: CarLevels } =>
  listing.claim ?? listing;

/** The condition's word on the advert ("NEW" for a new car). */
export const conditionWord = (listing: Listing): string => (listing.isNew ? 'NEW'
  : CONDITION_SPEC[shownOf(listing).condition].name);

const TITLES: Record<ConditionId, string[]> = {
  tired: ['RUNS. PROBABLY.', 'HAS CHARACTER', 'SPARES OR REPAIRS',
    'SOLD AS SEEN, NO REFUNDS', 'NEEDS A LITTLE LOVE'],
  fair: ['ONE CAREFUL OWNER (ME)', 'RUNS NICELY', 'NO TIMEWASTERS',
    'MOT UNTIL SOMETIME', 'SELLING AS NEED THE SPACE'],
  good: ['GOOD HONEST MOTOR', 'FULL SERVICE HISTORY (ISH)',
    'NEW BELTS AND A BIG SMILE', 'FIRST TO SEE WILL BUY'],
  tidy: ['IMMACULATE, GARAGED', 'NEVER RACED (HONEST)', 'PRIDE AND JOY',
    'LOOKS BRAND NEW, ASKING FAIR'],
};
const SELLERS = ['BIG TERRY MOTORS', 'PRIVATE SELLER', 'A MAN FROM ESSEX', 'MAD MAL\'S MOTORS',
  'TRADE SELLER - NO TIMEWASTERS', 'SANDRA (PRIVATE)', 'CASH FOR CARS-ISH LTD',
  'THE LAD DOWN THE ROAD', 'BARGAIN BARRY', 'MOTORS4U-ISH'];

/** A pick from a list by a 0-1 number. */
const pick = <Type>(list: readonly Type[], roll: number): Type =>
  list[Math.min(list.length - 1, Math.floor(roll * list.length))];

/** A whole number from low to high, both included, by a 0-1 number. */
const whole = (low: number, high: number, roll: number): number =>
  low + Math.min(high - low, Math.floor(roll * (high - low + 1)));

/** A number's seed: the three whole numbers mixed into one. */
const seedOf = (seed: number, slot: number, number: number): number =>
  Math.floor(hash2d(seed)(slot, number) * 4294967296) || 1;

interface Pools { road: string[]; race: string[]; approved: string[] }

/** The cars a site may sell: road cars under its price cap, and its odd race cars. */
function poolsFor(site: Site): Pools {
  // (every road car is sold, a race car's road twin too - owner 12-22: each on the site it fits;
  // a main dealer sells only its make's cars that are still made, a typed site only its types)
  const sold = (carId: string, low: number, limit: number, isNew = site.isNew): boolean => {
    const used = carValueOf(carId)?.used ?? Infinity, row = ROSTER.find((one) => one.id === carId);
    return !!stockLevels(carId) && used >= low && used <= limit && !!row
      && (!site.makerId || row.maker === site.makerId)
      && (!isNew || NEW_PRICES[carId] !== undefined);
  };
  const road: string[] = [], race: string[] = [], approved: string[] = [];
  for (const carClass of CAR_CLASSES) {
    const isRoad = site.types ? site.types.includes(carClass.type) : carClass.family === 'road';
    if (site.types && !isRoad) continue;
    if (carClass.family === 'road' && NOT_SOLD_TYPES.includes(carClass.type)) continue;
    const list = isRoad ? road : race;
    const low = isRoad ? site.roadMinUsed ?? 0 : 0;
    const limit = isRoad ? site.roadMaxUsed : site.oddRaceMaxUsed;
    for (const carId of carClass.cars) if (sold(carId, low, limit)) list.push(carId);
    if (!site.approved || !isRoad) continue;
    approved.push(...carClass.cars.filter((carId) => sold(carId, ...APPROVED_USED, false)));
  }
  return { road, race, approved };
}

/** The cars a site sells (each once): its road list, then its race list. */
export const poolOfSite = (siteId: string): string[] => {
  const lists = poolOf(SITES[siteId]);
  return [...new Set([...lists.road, ...lists.race, ...lists.approved])];
};

/** How many adverts a site has up at a time (a main dealer: one for each new car, then its
 * approved used ones). */
export const slotsOf = (site: Site): number => (site.isNew ? poolOf(site).road.length
  + Math.min(site.approved ?? 0, poolOf(site).approved.length) : site.count);

// each site's pools, built once
const POOLS = new Map<string, Pools>();
function poolOf(site: Site): Pools {
  let found = POOLS.get(site.id);
  if (!found) {
    found = poolsFor(site);
    POOLS.set(site.id, found);
  }
  return found;
}

/**
 * The upgrade levels an advert carries: the car's stock, QUALITY moved by the condition, a tired
 * car's parts sometimes a level down, and (road cars only) a part now and then fitted above stock.
 * @param site the site
 * @param carId the car
 * @param condition its condition
 * @param roll draws numbers 0-1
 * @param isRace true for the odd race car (nothing is fitted to it)
 * @returns the levels
 */
function levelsFor(site: Site, carId: string, condition: ConditionId, roll: () => number,
  isRace: boolean): CarLevels {
  const stock = stockLevels(carId)!, levels = { ...stock };
  const [low, high] = CONDITION_SPEC[condition].quality;
  const worn = stock.quality + whole(low, high, roll());
  levels.quality = Math.min(LEVEL_MAX, Math.max(LEVEL_MIN, worn));
  for (const stat of STAT_NAMES) {
    if (stat === 'quality') continue;
    const fitChance = roll(), fitBig = roll(), wearChance = roll();
    if (!isRace && fitChance < site.modChance * (condition === 'tired' ? 0.4 : 1)
      && stock[stat] < site.levelCap) {
      levels[stat] = Math.min(site.levelCap, stock[stat] + (fitBig < 0.3 ? 2 : 1));
    } else if (condition === 'tired' && wearChance < 0.35) {
      levels[stat] = Math.max(LEVEL_MIN, stock[stat] - 1);
    }
  }
  const bodyWear = FIX.customlock ? BODY_WEAR[condition] : undefined;
  if (bodyWear) {
    levels.body = Math.max(LEVEL_MIN, Math.min(levels.body, stock.body + whole(bodyWear[0],
      bodyWear[1], roll())));
  }
  return levels;
}

/**
 * What a car of this condition and levels is worth on the site (a middle-of-the-range advert).
 * @param carId the car
 * @param condition its condition
 * @param levels its levels
 * @returns pounds, or 0 when the car has no value on file
 */
export function valueOfCar(carId: string, condition: ConditionId, levels: CarLevels): number {
  return carValueOf(carId) && stockLevels(carId) ? priceFor(SITES.flogger, carId, condition,
    levels, 0.5) : 0;
}

/**
 * The price: the car's USED price scaled by the condition's range, plus a share of USED for each
 * level fitted above stock, rounded to a price a seller would ask.
 * @param site the site
 * @param carId the car
 * @param condition its condition
 * @param levels its levels
 * @param roll a number 0-1
 * @returns pounds
 */
function priceFor(site: Site, carId: string, condition: ConditionId, levels: CarLevels,
  roll: number): number {
  const used = carValueOf(carId)!.used, stock = stockLevels(carId)!;
  const [low, high] = CONDITION_SPEC[condition].price;
  const fitted = STAT_NAMES.reduce((sum, stat) => sum + Math.max(0, levels[stat] - stock[stat]), 0);
  const raw = used * (low + (high - low) * roll + site.upgradeShare * fitted) * (site.markup ?? 1);
  const step = used < 3000 ? 10 : used < 10000 ? 50 : used < 50000 ? 100 : used < 500000 ? 500
    : 1000;
  return Math.max(step, Math.round(raw / step) * step);
}

/** The words on a new car's advert. */
const NEW_TITLES = ['BRAND NEW', 'ZERO MILES', 'STRAIGHT FROM THE FACTORY', 'FULL MAKER WARRANTY'];

/**
 * The advert's key: 'slot.number', with the site before it for every site but Flogger, and the
 * career step ('s1~') for a place that leans to your career (its adverts are drawn for that step).
 */
const keyOf = (site: Site, slot: number, number: number, career?: Career): string =>
  (site.id === 'flogger' && !career ? '' : site.id + ':') + (career ? 's' + career.step + '~'
    : '') + slot + '.' + number;

/**
 * The career a place draws its adverts for: FLOGGER and the cheap dealers follow it while the
 * step's lean has a ceiling; from the open step on (and everywhere else) none, the place is drawn
 * as it always was.
 */
const careerFor = (site: Site, career?: Career): Career | undefined => (career
  && (site.group === 'flogger' || site.group === 'cheap')
  && leanOf(career.step).ceiling !== Infinity ? career : undefined);

/** The order of conditions, worst first (a fib moves up it). */
const CONDITION_ORDER: ConditionId[] = ['tired', 'fair', 'good', 'tidy'];

/** The share of fibs that claim two conditions better, not one. */
const BIG_FIB_SHARE = 0.3;

/**
 * What a fibbing advert claims: a better condition than the car's, with the quality and body the
 * claim would have (the test drive and the car itself show the truth). Three draws, always.
 * @param site the site
 * @param carId the car
 * @param truth the car's own condition and levels
 * @param roll draws numbers 0-1
 * @returns the claim, or undefined when the advert is honest
 */
function fibFor(site: Site, carId: string, truth: { condition: ConditionId; levels: CarLevels },
  roll: () => number): Listing['claim'] {
  const fibRoll = roll(), bigRoll = roll(), qualityRoll = roll();
  const rank = CONDITION_ORDER.indexOf(truth.condition);
  if (fibRoll >= (site.fibChance ?? 0) || rank >= CONDITION_ORDER.length - 1) return undefined;
  const condition = CONDITION_ORDER[Math.min(CONDITION_ORDER.length - 1,
    rank + (bigRoll < BIG_FIB_SHARE ? 2 : 1))];
  const stock = stockLevels(carId)!, [low, high] = CONDITION_SPEC[condition].quality;
  const levels = { ...truth.levels };
  levels.quality = Math.min(LEVEL_MAX, Math.max(truth.levels.quality,
    stock.quality + whole(low, high, qualityRoll)));
  levels.body = Math.max(truth.levels.body, stock.body);
  return { condition, levels };
}

/** The words on an approved used car's advert. */
const APPROVED_TITLES = ['APPROVED USED', 'APPROVED USED · CHECKED TWICE',
  'APPROVED USED · FULL HISTORY', 'APPROVED USED · ONE OWNER'];

/**
 * One APPROVED USED advert of a main dealer: good or tidy, nothing fitted, honest. Each slot draws
 * from its own share of the cars, so the same car is never up twice.
 */
function drawApproved(site: Site, seed: number, slot: number, number: number):
  Omit<Listing, 'startS' | 'endS'> & { lifeS: number } {
  const roll = lcg(seedOf(seed, slot, number)), lists = poolOf(site);
  const place = slot - lists.road.length, [minHours, maxHours] = site.lifeHours;
  const carId = pick(lists.approved.filter((_id, index) => index % site.approved! === place),
    roll());
  const condition = conditionFrom(site.weights, roll());
  const levels = levelsFor(site, carId, condition, roll, false);
  return { key: keyOf(site, slot, number), site: site.id, carId, condition,
    price: priceFor(site, carId, condition, levels, roll()), levels,
    title: pick(APPROVED_TITLES, roll()), seller: site.name,
    lifeS: (minHours + (maxHours - minHours) * roll()) * HOUR_S,
    fate: roll() < 0.7 ? 'SOLD' : 'TAKEN DOWN' };
}

/** One advert of a new-car dealer: its slot's car, at the new price, as it left the factory. */
function drawNewListing(site: Site, seed: number, slot: number, number: number):
  Omit<Listing, 'startS' | 'endS'> & { lifeS: number } {
  const roll = lcg(seedOf(seed, slot, number)), cars = poolOf(site).road;
  const carId = cars[slot % cars.length], [minHours, maxHours] = site.lifeHours;
  return { key: keyOf(site, slot, number), site: site.id, carId, condition: 'tidy',
    price: NEW_PRICES[carId], levels: { ...stockLevels(carId)! }, title: pick(NEW_TITLES, roll()),
    seller: site.name, lifeS: (minHours + (maxHours - minHours) * roll()) * HOUR_S,
    fate: roll() < 0.7 ? 'SOLD' : 'TAKEN DOWN', isNew: true };
}

/** One advert of a main dealer: its new cars' slots first, then the approved used ones. */
const drawMainListing = (site: Site, seed: number, slot: number, number: number):
  ReturnType<typeof drawNewListing> => (slot < poolOf(site).road.length
  ? drawNewListing(site, seed, slot, number) : drawApproved(site, seed, slot, number));

/** One candidate advert of a lean slot: a car, its condition, levels, claim and price. */
interface Candidate { carId: string; condition: ConditionId; levels: CarLevels; price: number;
  claim?: Listing['claim']; priceRoll: number }

// the most tries at a slot's candidate before its sure car is taken (a guard)
const LEAN_TRIES = 16;

/** A condition drawn from a mix of weights. */
function conditionFrom(weights: Record<ConditionId, number>, roll: number): ConditionId {
  const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  let weighted = roll * total, condition: ConditionId = 'tired';
  for (const each of Object.keys(weights) as ConditionId[]) {
    weighted -= weights[each];
    if (weighted < 0) {
      condition = each;
      break;
    }
  }
  return condition;
}

/** One try at a lean slot's car: its condition (the step's mix), levels, claim and asked price. */
function candidateOf(site: Site, cars: string[], weights: Record<ConditionId, number>,
  role: SlotRole, roll: () => number): Candidate {
  const carId = pick(cars, roll()), condition = conditionFrom(weights, roll());
  // (a car that must fit an event is not fitted with parts: its levels stay at the car's own)
  const levels = levelsFor(role === 'fits' ? { ...site, modChance: 0 } : site, carId, condition,
    roll, false);
  const priceRoll = roll();
  const claim = site.fibChance ? fibFor(site, carId, { condition, levels }, roll) : undefined;
  const shown = claim ?? { condition, levels };
  return { carId, condition, levels, claim, priceRoll,
    price: priceFor(site, carId, shown.condition, shown.levels, priceRoll) };
}

/** Whether a candidate keeps its slot's promise: affordable, and for 'fits' an open event. */
const keepsRole = (one: Candidate, role: SlotRole, career: Career): boolean => role === 'plain'
  || (one.price <= career.budget && (role === 'afford'
    || fitsOpenAtStep(career.step, one.carId, one.levels)));

// a number of its own for an advert's shelf life, so its dates never wait for its car
const LIFE_SALT = 0x5bd1e995;

/** How long an advert of a place that leans to your career stays up, s: known without its car. */
function leanLifeOf(site: Site, seed: number, slot: number, number: number): number {
  const [minHours, maxHours] = site.lifeHours;
  const roll = lcg(seedOf((seed ^ LIFE_SALT) >>> 0, slot, number));
  return (minHours + (maxHours - minHours) * roll()) * HOUR_S;
}

/**
 * One advert of a place that leans to your career: its slot's role says what it must be (a car
 * you could nearly afford, one that also fits an open event, or the step's lean). The tries use
 * the slot's own draws; a slot that finds nothing takes its cheapest sure car, tired, as it stands.
 */
function drawLeanListing(site: Site, seed: number, slot: number, number: number,
  career: Career): Omit<Listing, 'startS' | 'endS'> & { lifeS: number } {
  const roll = lcg(seedOf(seed, slot, number)), lean = leanOf(career.step);
  const role = roleOf(slotsOf(site), slot, career.step);
  const floor = CONDITION_SPEC.tired.price[0] * (site.markup ?? 1);
  const base = poolOf(site).road;
  const wide = role === 'plain' && roll() < lean.stray;
  const cars = wide ? base : leanCars(site.id, base, career, role, floor);
  let chosen: Candidate | null = null;
  for (let attempt = 0; attempt < LEAN_TRIES && !chosen && cars.length; attempt++) {
    const one = candidateOf(site, cars, wide ? site.weights : lean.weights, role, roll);
    if (keepsRole(one, role, career)) chosen = one;
  }
  if (!chosen) {
    const carId = cars[0] ?? base[0], levels = { ...stockLevels(carId)! };
    levels.quality = Math.max(LEVEL_MIN, levels.quality + CONDITION_SPEC.tired.quality[0]);
    chosen = { carId, condition: 'tired', levels, priceRoll: 0,
      price: priceFor(site, carId, 'tired', levels, 0) };
  }
  const shown = chosen.claim ?? chosen;
  return { key: keyOf(site, slot, number, career), site: site.id, carId: chosen.carId,
    condition: chosen.condition, price: chosen.price, levels: chosen.levels,
    title: pick(TITLES[shown.condition], roll()), seller: pick(SELLERS, roll()),
    lifeS: leanLifeOf(site, seed, slot, number),
    fate: roll() < 0.7 ? 'SOLD' : 'TAKEN DOWN', ...(chosen.claim ? { claim: chosen.claim } : {}) };
}

/**
 * One advert of a slot, from its seed (everything but its time).
 * @param site the site
 * @param seed the market's seed
 * @param slot the slot, 0 up
 * @param number which advert of the slot, 0 up
 * @param career the player's career, for a place that leans to it
 * @returns the advert without its times
 */
function drawListing(site: Site, seed: number, slot: number, number: number, career?: Career):
  Omit<Listing, 'startS' | 'endS'> & { lifeS: number } {
  if (site.isNew) return drawMainListing(site, seed, slot, number);
  if (career) return drawLeanListing(site, seed, slot, number, career);
  const roll = lcg(seedOf(seed, slot, number)), lists = poolOf(site);
  const isRace = roll() < site.oddRaceChance && lists.race.length > 0;
  const carId = pick(isRace ? lists.race : lists.road, roll());
  const total = Object.values(site.weights).reduce((sum, weight) => sum + weight, 0);
  let weighted = roll() * total, condition: ConditionId = 'tired';
  for (const each of Object.keys(site.weights) as ConditionId[]) {
    weighted -= site.weights[each];
    if (weighted < 0) {
      condition = each;
      break;
    }
  }
  const isTiredRace = isRace && !site.anyRaceCondition;
  if (isTiredRace && (condition === 'good' || condition === 'tidy')) condition = 'fair';
  const levels = levelsFor(site, carId, condition, roll, isTiredRace);
  const priceRoll = roll(), titleRoll = roll();
  const [minHours, maxHours] = site.lifeHours;
  const drawn: Omit<Listing, 'startS' | 'endS'> & { lifeS: number } = { key: keyOf(site, slot,
    number), site: site.id, carId, condition, price: 0, levels, title: '',
  seller: pick(SELLERS, roll()), lifeS: (minHours + (maxHours - minHours) * roll()) * HOUR_S,
  fate: roll() < 0.7 ? 'SOLD' : 'TAKEN DOWN' };
  // (the draws after the fate are for the fib only: a site that does not fib is drawn as ever)
  const claim = site.fibChance ? fibFor(site, carId, drawn, roll) : undefined;
  const shown = claim ?? drawn;
  drawn.price = priceFor(site, carId, shown.condition, shown.levels, priceRoll);
  drawn.title = pick(TITLES[shown.condition], titleRoll);
  if (claim) drawn.claim = claim;
  return drawn;
}

/** The time a bought advert was sold, by its key (the market's 'key@second' entries). */
function boughtAtOf(market: MarketState, key: string): number | null {
  const entry = market.bought.find((item) => item.startsWith(key + '@'));
  return entry ? Number(entry.slice(key.length + 1)) : null;
}

/** A slot's chain of adverts so far: when each one starts, s since 1970 (an advert's end is the
 * next one's start), for one seed and one list of what was bought. */
interface Chain { seed: number; bought: readonly string[]; starts: number[] }
// each slot's chain, kept between calls: a page of adverts asks for every slot at each repaint, and
// a walk from the epoch is hundreds of adverts long, longer every day (MEASURED: 19 ms a repaint)
const CHAINS = new Map<string, Chain>();

/** A slot's chain, a new one when the seed or what was bought has changed. */
function chainOf(site: Site, market: MarketState, slot: number, career?: Career): Chain {
  const name = site.id + '.' + slot + (career ? '@' + career.step + '.' + career.budget : '');
  let chain = CHAINS.get(name);
  if (!chain || chain.seed !== market.seed || chain.bought !== market.bought) {
    // (each slot starts part-way through its first advert, so the slots do not all end together)
    chain = { seed: market.seed, bought: market.bought, starts: [EPOCH_S
      - lcg(seedOf(market.seed, slot, 99999))() * site.lifeHours[1] * HOUR_S] };
    CHAINS.set(name, chain);
  }
  return chain;
}

/** One advert of a chain whose start is known; the next one's start joins the chain. */
function advertOf(site: Site, market: MarketState, slot: number, number: number,
  career?: Career): Listing {
  const { starts } = chainOf(site, market, slot, career), startS = starts[number];
  const drawn = drawListing(site, market.seed, slot, number, career);
  let endS = starts[number + 1];
  if (endS === undefined) {
    endS = endOf(market, drawn.key, startS, drawn.lifeS);
    starts.push(endS);
  }
  return { ...drawn, startS, endS };
}

/** When an advert ends, s since 1970: when it was bought, or at the end of its shelf life. */
function endOf(market: MarketState, key: string, startS: number, lifeS: number): number {
  const soldAt = boughtAtOf(market, key);
  return soldAt !== null ? Math.max(startS, Math.min(soldAt, startS + lifeS)) : startS + lifeS;
}

/**
 * Adds the next advert's start to a slot's chain. A place that leans to your career needs only the
 * dates (picking its car tries many against the open events: a whole chain of them took seconds).
 */
function walkOn(site: Site, market: MarketState, slot: number, career?: Career): void {
  const { starts } = chainOf(site, market, slot, career), number = starts.length - 1;
  if (career) {
    starts.push(endOf(market, keyOf(site, slot, number, career), starts[number],
      leanLifeOf(site, market.seed, slot, number)));
  } else advertOf(site, market, slot, number);
}

/** The advert up in a slot at a time. */
function advertAt(site: Site, market: MarketState, slot: number, nowS: number,
  career?: Career): Listing {
  const { starts } = chainOf(site, market, slot, career);
  while (starts[starts.length - 1] <= nowS && starts.length < MAX_WALK) {
    walkOn(site, market, slot, career);
  }
  let number = starts.length - 1;
  while (number > 0 && starts[number] > nowS) number--;
  return advertOf(site, market, slot, number, career);
}

/**
 * The adverts up now, one for each slot of the site.
 * @param siteId the site's id
 * @param market the market state
 * @param nowS seconds since 1970 now
 * @param career the player's career (none: the place is drawn as it always was); only FLOGGER and
 *   the cheap dealers follow it
 * @returns the adverts, by slot
 */
export function listingsAt(siteId: string, market: MarketState, nowS: number,
  career?: Career): Listing[] {
  const site = SITES[siteId], lean = careerFor(site, career);
  return Array.from({ length: slotsOf(site) }, (_unused, slot) =>
    advertAt(site, market, slot, nowS, lean));
}

/** @returns the id of the site a key belongs to ('site:slot.number'; plain keys are Flogger's) */
export const siteOfKey = (key: string): string => (key.includes(':') ? key.split(':')[0]
  : 'flogger');

/**
 * One advert by its key, wherever it is in its life (a saved advert that has ended shows as such).
 * @param siteId the site's id
 * @param market the market state
 * @param key 'slot.number' ('site:slot.number' for a site below Flogger, 'site:s1~slot.number'
 *   for an advert drawn for a career step: it is found at that step, whatever step you are on)
 * @param career the player's career (its budget serves a key of any step)
 * @returns the advert, or null when the key is not one of the site's
 */
export function listingByKey(siteId: string, market: MarketState, key: string,
  career?: Career): Listing | null {
  const site = SITES[siteId];
  if (siteOfKey(key) !== siteId) return null;
  const rest = key.slice(key.indexOf(':') + 1), stepped = /^s(\d+)~/.exec(rest);
  if (stepped && !career) return null;
  const lean = stepped && career ? { ...career, step: Number(stepped[1]) } : undefined;
  const [slotText, numberText] = rest.replace(/^s\d+~/, '').split('.');
  const slot = Number(slotText), want = Number(numberText);
  if (!(slot >= 0 && slot < slotsOf(site) && want >= 0 && want < MAX_WALK)) return null;
  const { starts } = chainOf(site, market, slot, lean);
  while (starts.length <= want) walkOn(site, market, slot, lean);
  const found = advertOf(site, market, slot, want, lean);
  return found.key === key ? found : null;
}

/**
 * The market state of a save, made the first time (the seed is the caller's to draw).
 * @param save the save, changed in place when it has no market
 * @param seed a whole number to draw the adverts from
 * @returns the market state
 */
export function marketOf(save: StorySave, seed: number): MarketState {
  if (!save.market) save.market = { seed: Math.max(1, Math.floor(seed)), bought: [], saved: [] };
  return save.market;
}

// hours: from this long left the words count days (a dealer's adverts last for days)
const DAYS_FROM_HOURS = 48;

/** @returns the words for the time an advert has left ("5H 20M LEFT", "12M LEFT", "ENDED") */
export function timeLeftText(listing: Listing, nowS: number): string {
  const minutes = Math.floor((listing.endS - nowS) / 60);
  if (minutes < 1) return listing.fate;
  const hours = Math.floor(minutes / 60);
  if (hours >= DAYS_FROM_HOURS) return Math.floor(hours / 24) + 'D ' + (hours % 24) + 'H LEFT';
  return (hours ? hours + 'H ' : '') + (minutes % 60) + 'M LEFT';
}

/** Why a purchase did not go through. */
export type BuyWhy = 'money' | 'gone' | 'space';

/**
 * Buys an advert: the money goes (with its BARCLUNKS line), the car joins the save with its
 * condition and levels, the advert ends and leaves the saved list.
 * @param save the save, changed in place
 * @param listing the advert
 * @param nowS seconds since 1970 now
 * @param carName the car's name for the payment line
 * @param room how many cars the home holds (none given: no limit); the ONE place a full home
 *   refuses a car, whichever way it was found
 * @returns null when bought, else why not
 */
export function buyListing(save: StorySave, listing: Listing, nowS: number,
  carName: string, room = Infinity): BuyWhy | null {
  if (nowS >= listing.endS || !save.market) return 'gone';
  if (save.owned.length >= room) return 'space';
  const quote = carQuote(save.deals?.live ?? [], listing);
  if (save.money < quote.price) return 'money';
  // (the make and model only: the line is cut at 32 characters and sits beside the amount)
  const shortName = carName.split(' ').slice(0, 2).join(' ');
  const site = SITES[listing.site], name = site.short
    ?? site.name[0] + site.name.slice(1).toLowerCase();
  moveMoney(save, name + ' - ' + shortName, -quote.price);
  const car = addOwnedCar(save, listing.carId, listing.condition, listing.levels);
  noteCarPaid(save, car, quote);
  save.market.bought = [listing.key + '@' + Math.floor(nowS), ...save.market.bought].slice(0, 60);
  save.market.saved = save.market.saved.filter((key) => key !== listing.key);
  return null;
}
