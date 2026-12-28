// story/dealoffers.ts - WHICH SPONSORS OFFER, WHEN AND HOW GOOD (?deals; docs/specs/sponsor-deals
// section 3, read with the owner's answers: no total limit on live deals, one per KIND of
// sponsor). Headless and seeded: the same Story day (and the same count of finished events) gives
// the same offers after a reload. The offers wait in the save (DealsState); nothing here pays.
// Every number is a PROPOSAL for the owner. No DOM: node tests it (tools/dealscheck.mjs).
import { DEAL_DRAW, DEAL_FULL_REP, DEAL_MIN_REP, DEAL_RAMP_START, DEAL_ROWS, DEAL_TYPES,
  DEAL_WINDOW_READING, DISTANCE_STEPS, HIGHER_PAY_FACTOR, WIRED_CODES, numberAtGrade,
  rowOf, splitDeal } from './dealdata.ts';
import type { DealKind, DealRow } from './dealdata.ts';
import { bestGrade, stepOf } from './dealloyalty.ts';
import { careerPoint } from './repscale.ts';
import { seededRandom } from './storyday.ts';
import type { StoryDay } from './storyday.ts';

/** What one finished event told the sponsors (the form: the last ten are kept). */
export interface FormRow {
  kind: string;   // 'race', 'trackday', 'street', 'highway' ...
  place: number;
  damage: number;   // 0 to 1 of the car's health
  make: string;   // the maker id of the car driven
  tyre: string;   // the tyre brand id fitted
  show: number;   // show points scored
  night: boolean;
  classic: boolean;
  street: boolean;
}

/** One offer waiting for the player. */
export interface Offer {
  id: string;
  brand: string;
  code: string;
  param: string;   // a part, a surface or a km step ('' for none)
  grade: number;   // 1 to 10
  variant: '' | 'low' | 'high';   // a distance deal's easy or harder form
  value: number;   // the main figure in the type's unit (see DealType.lo)
  second: number;   // a loan deal's limit rise, percent; else 0
  length: number;   // events (a distance deal: payments of its step)
  expires: number;   // the last Story day it can be signed
}

/** A signed deal. */
export interface LiveDeal {
  id: string;
  brand: string;
  kind: DealKind;
  code: string;
  param: string;
  grade: number;
  variant: '' | 'low' | 'high';
  value: number;
  second: number;
  left: number;   // events (or payments) left
  length: number;   // events (or payments) it was signed for
  signedDay: number;
  spot: string;   // the sticker spot it holds ('' for none)
  car: string;   // the owned car wearing that sticker ('' for none)
  km: number;   // km driven under a distance deal so far (whole km)
  strikes: number;   // events in a row that broke its condition (a breakable deal)
  bonusDue: number;   // the signing bonus still to pay (paid after the first event raced)
  earned: number;   // pounds the deal has paid so far
  taken: number;   // free tyre sets given so far (a T5 deal)
}

/** All the deals' state in the save (every field optional on load: old saves have none). */
export interface DealsState {
  live: LiveDeal[];
  offers: Offer[];
  done: { brand: string; count: number }[];   // events paid under each brand's deals
  // deals that ended or were cancelled, newest last: its grade, and whether the player broke it
  // (a broken deal's sticker is kept but earns nothing)
  ended: { brand: string; day: number; grade: number; isBroken: boolean }[];
  results: ('ok' | 'broken')[];   // the last sponsored results
  form: FormRow[];
  day: number;   // the Story day of the last daily roll
  rolls: number;   // event rolls made (seeds the next)
  counter: number;   // offers made (their ids)
  seen: string[];   // the offers whose page was opened (the ribbon is gone for them)
  news: { brand: string; why: string }[];   // deals that ended, told once on SPONSORS
  loyalty: { brand: string; points: number }[];   // trust points a sponsor (story/dealloyalty.ts)
}

// the most offers waiting, the days an offer waits, the share after a finished event, the offers
// a day (a second one above the rep): THE DRAFT'S, PROPOSALS
export const MAX_OPEN = 4, OFFER_DAYS = 3, EVENT_CHANCE = 0.3, BUSY_REP = 500;
// the daily roll adds an offer only while fewer than this wait
const DAILY_BELOW = 3;
// days a sponsor stays away after its deal ended or was cancelled (PROPOSED: stops the sign, drop
// and sign again with one brand)
export const COOLDOWN_DAYS = 7;
// the gradient: how far from the rep's rank a sponsor still counts (the draft's sigma)
const SIGMA = 1.8, REP_FOR_TOP = 1000;
// boosts (the draft's): their tyres in the last 3 events, their make in the last 10 (+25% each),
// each of the last events of the others, the cap on all together
const TYRE_BOOST = 2.5, MAKE_STEP = 0.25, MAKE_TOP = 3.5, KIND_BOOST = 2, BOOST_CAP = 4;
const KEPT_BOOST = 1.1, BROKEN_BOOST = 0.5, CLEAN_DAMAGE = 0.1, FORM_KEPT = 10, RESULTS_KEPT = 5;
// SPUM, the starter, is the first offer of a new career
export const STARTER = 'spum';
// entries whose surface the game cannot tell yet (no weather or oval on a run's facts)
const UNWIRED_ENTRIES = ['T4:snow', 'T4:oval'];

/** @returns a fresh, empty deals state */
export const newDeals = (): DealsState => ({ live: [], offers: [], done: [], ended: [],
  results: [], form: [], day: -1, rolls: 0, counter: 0, seen: [], news: [], loyalty: [] });

/**
 * Where on the rank line a rep puts the career.
 * @param rep the player's rep
 * @returns 1 (rep 0) to 10 (rep 1,000 and over)
 */
export const repRankOf = (rep: number): number => 1 + 9 * Math.min(Math.max(rep, 0),
  REP_FOR_TOP) / REP_FOR_TOP;

/** @returns how often an offer comes at this true rep: low at the least rep, normal from 200 */
export const rampOf = (rep: number): number => Math.min(1, DEAL_RAMP_START + (1 - DEAL_RAMP_START)
  * Math.max(0, rep - DEAL_MIN_REP) / (DEAL_FULL_REP - DEAL_MIN_REP));

/** @returns the rep as the windows and the rank line read it (the data's choice) */
export const windowRep = (rep: number): number => (DEAL_WINDOW_READING === 'point'
  ? careerPoint(rep) : rep);

/** @returns the row offers new deals at this rep (inside its window) */
export const isInWindow = (row: DealRow, rep: number, state?: DealsState): boolean =>
  row.kind !== 'place' && row.deals.length > 0 && windowRep(rep) >= row.from
  && (windowRep(rep) <= row.until || (!!state && stepOf(state, row.brand).pastWindow));

/** @returns the Story days left before the brand may offer again (0 = it may) */
function coolLeft(state: DealsState, brand: string, day: number): number {
  const last = state.ended.filter((each) => each.brand === brand).pop();
  return last ? Math.max(0, last.day + COOLDOWN_DAYS - day) : 0;
}

/** @returns events paid under the brand's deals so far */
const doneOf = (state: DealsState, brand: string): number =>
  state.done.find((each) => each.brand === brand)?.count ?? 0;

// the boosts of the last five events: the deal code a row holds, and what it wants to have seen
const FORM_RULES: [string, (last: FormRow[]) => boolean][] = [
  ['S1', (last) => last.some((each) => each.show > 0)],
  ['P4', (last) => last.filter((each) => each.damage < CLEAN_DAMAGE).length >= 3],
  ['D1', (last) => last.some((each) => each.street)],
  ['P5', (last) => last.some((each) => each.night)],
  ['C1', (last) => last.some((each) => each.classic)],
];

/** @returns the multiplier the player's recent form gives a row (1 = none) */
export function boostOf(row: DealRow, state: DealsState): number {
  const form = state.form.slice(-FORM_KEPT);
  const lastFive = form.slice(-5);
  let boost = 1;
  if (row.kind === 'tyre' && form.slice(-3).some((each) => each.tyre === row.brand)) {
    boost *= TYRE_BOOST;
  }
  const makeHits = form.filter((each) => each.make === row.brand).length;
  if (row.kind === 'maker') boost *= Math.min(MAKE_TOP, 1 + MAKE_STEP * makeHits);
  for (const [code, seen] of FORM_RULES) {
    if (row.deals.some((entry) => entry.startsWith(code)) && seen(lastFive)) boost *= KIND_BOOST;
  }
  boost *= KEPT_BOOST ** lastFive.filter((each) => each.kind === 'trackday').length;
  for (const result of state.results.slice(-RESULTS_KEPT)) {
    boost *= result === 'ok' ? KEPT_BOOST : BROKEN_BOOST;
  }
  return Math.min(BOOST_CAP, boost) * stepOf(state, row.brand).offerFactor;
}

/**
 * How likely a row is to offer at a rep: a bell round the rep's rank, times the boosts.
 * @param row the sponsor's row
 * @param rep the player's rep
 * @param state the deals state
 * @returns the weight (0 outside the window)
 */
export function weightOf(row: DealRow, rep: number, state: DealsState): number {
  if (!isInWindow(row, rep, state)) return 0;
  const gap = row.rank - repRankOf(windowRep(rep));
  return Math.exp(-(gap * gap) / (2 * SIGMA * SIGMA)) * boostOf(row, state);
}

/** @returns the deal entries of a row that the state allows now (a distance deal always) */
function allowedEntries(row: DealRow, state: DealsState): string[] {
  return row.deals.filter((entry) => WIRED_CODES.includes(splitDeal(entry).code)
    && !UNWIRED_ENTRIES.includes(entry)
    && (splitDeal(entry).code !== 'M2' || doneOf(state, row.brand) >= 4));
}

/** @returns the brands that may not offer now: waiting, live or cooling */
function blockedBrands(state: DealsState, day: number): Set<string> {
  const blocked = new Set<string>([...state.offers.map((each) => each.brand),
    ...state.live.map((each) => each.brand)]);
  for (const entry of state.ended) {
    if (coolLeft(state, entry.brand, day) > 0) blocked.add(entry.brand);
  }
  return blocked;
}

/** @returns the figure rounded the way its type shows it */
function roundFigure(value: number, reward: string): number {
  const step = reward === 'perkm' || reward === 'flat' || reward === 'show' ? 0.01 : 0.5;
  return Math.round(value / step) * step;
}

/**
 * One offer from a row.
 * @param random the seeded source
 * @param row the sponsor's row
 * @param entry the deal entry ('P1:engine')
 * @param state the deals state (its loyalty caps the grade)
 * @param day the Story day
 * @param rep the player's rep (its level caps the grade; default: no cap)
 * @returns the offer
 */
export function buildOffer(random: () => number, row: DealRow, entry: string, state: DealsState,
  day: number, rep = REP_FOR_TOP): Offer {
  const { code, param } = splitDeal(entry);
  const type = DEAL_TYPES[code];
  const roll = [-1, 0, 0, 1][Math.floor(random() * 4)];
  const best = bestGrade(state, row.brand, row.rank, repRankOf(windowRep(rep)));
  const grade = Math.min(best, Math.max(1, row.rank + roll));
  const isDistance = code === 'K1' || code === 'F2';
  const variant = isDistance ? (random() < 0.5 ? 'low' : 'high') : '';
  const perEvent = numberAtGrade(type, grade, row.scale ?? 1);
  // (a distance deal's number is a percent of a win an event's km is worth: here per km)
  const raw = isDistance ? perEvent / (row.kmEvent ?? 6) * (variant === 'high'
    ? HIGHER_PAY_FACTOR : 1) : perEvent;
  const payments = DISTANCE_STEPS[Number(param)] ?? type.events;
  const span = isDistance ? payments : type.events;
  const length = span[0] + Math.floor(random() * (span[1] - span[0] + 1));
  const second = code === 'D3' ? Math.round(10 + (grade - 1) / 9 * 30) : 0;
  state.counter += 1;
  return { id: 'o' + state.counter, brand: row.brand, code, param, grade, variant,
    value: roundFigure(raw, type.reward), second, length, expires: day + OFFER_DAYS };
}

/** @returns the index a share of a list of weights falls on (-1 when they are all nothing) */
function indexByWeight(random: () => number, weights: number[]): number {
  const total = weights.reduce((sum, each) => sum + each, 0);
  if (!(total > 0)) return -1;
  let pick = random() * total;
  let index = 0;
  while (index < weights.length - 1 && pick >= weights[index]) {
    pick -= weights[index];
    index += 1;
  }
  return index;
}

/**
 * The row that offers: by its weight among all, or (draw 'kind') a kind of sponsor first, every
 * kind that can offer alike but for the boost of the one you use most, then a row of it.
 * @param random the seeded source
 * @param pool the rows that may offer
 * @param rep the player's rep
 * @param state the deals state
 * @param draw how to draw
 * @returns the row, or null
 */
function pickRow(random: () => number, pool: DealRow[], rep: number, state: DealsState,
  draw: 'brand' | 'kind'): DealRow | null {
  const weights = pool.map((each) => weightOf(each, rep, state));
  if (draw === 'brand') return pool[indexByWeight(random, weights)] ?? null;
  const kinds = [...new Set(pool.filter((each, index) => weights[index] > 0)
    .map((each) => each.kind))];
  const kindWeights = kinds.map((kind) => Math.max(1, ...pool.filter((each) => each.kind === kind)
    .map((each) => boostOf(each, state))));
  const kind = kinds[indexByWeight(random, kindWeights)];
  if (!kind) return null;
  const inKind = pool.map((each, index) => (each.kind === kind ? weights[index] : 0));
  return pool[indexByWeight(random, inKind)] ?? null;
}

/**
 * Picks one new offer for the player (nothing is added: see addOffer).
 * @param random the seeded source
 * @param rep the player's rep
 * @param state the deals state
 * @param day the Story day
 * @param draw how the sponsor is drawn (the data's choice by default)
 * @returns the offer, or null (nobody can offer)
 */
export function rollOffer(random: () => number, rep: number, state: DealsState,
  day: number, draw: 'brand' | 'kind' = DEAL_DRAW): Offer | null {
  if (rep < DEAL_MIN_REP) return null;
  const blocked = blockedBrands(state, day);
  const isFirst = !state.done.length && !state.live.length && !state.offers.length
    && !state.ended.length && state.counter === 0;
  const starter = DEAL_ROWS.find((each) => each.brand === STARTER);
  const pool = isFirst && starter && isInWindow(starter, rep) ? [starter]
    : DEAL_ROWS.filter((each) => !blocked.has(each.brand) && allowedEntries(each, state).length);
  const row = pickRow(random, pool, rep, state, draw);
  if (!row) return null;
  const entries = isFirst && row.brand === STARTER ? ['T1'] : allowedEntries(row, state);
  return buildOffer(random, row, entries[Math.floor(random() * entries.length)], state, day,
    rep);
}

/** Drops the offers whose days are past. */
export function expireOffers(state: DealsState, day: number): void {
  state.offers = state.offers.filter((each) => each.expires >= day);
}

/** @returns a seed for one roll: the Story day's, mixed with a count */
const mixSeed = (seed: number, count: number): number => Math.imul(seed ^ Math.imul(count + 1,
  0x9e3779b1), 0x85ebca6b) >>> 0;

/**
 * The daily roll: once a Story day (a reload the same day changes nothing), expired offers go,
 * one offer comes while fewer than 3 wait (two above rep 500).
 * @param state the deals state, changed in place
 * @param rep the player's rep
 * @param today the Story day (storyday.ts)
 * @returns the offers added
 */
export function dailyRoll(state: DealsState, rep: number, today: StoryDay): Offer[] {
  if (state.day === today.day) return [];
  state.day = today.day;
  expireOffers(state, today.day);
  const added: Offer[] = [];
  const random = seededRandom(mixSeed(today.seed, 0));
  for (let slot = 0; slot < (rep > BUSY_REP ? 2 : 1); slot += 1) {
    if (state.offers.length >= DAILY_BELOW) break;
    // (the very first offer, the starter's, always comes; the others thin out while rep is low)
    if (state.counter > 0 && random() >= rampOf(rep)) continue;
    const offer = rollOffer(random, rep, state, today.day);
    if (!offer) break;
    state.offers.push(offer);
    added.push(offer);
  }
  return added;
}

// the chance a top three in a sponsored event, with no deal from that sponsor, brings an offer
// from it (PROPOSED)
export const EVENT_BRAND_CHANCE = 0.5;

/**
 * The sponsor of an event you placed in the top three of, without a deal of theirs, may make an
 * offer (one at a time, never above the most waiting).
 * @param state the deals state, changed in place
 * @param rep the player's rep
 * @param today the Story day
 * @param brand the event's sponsor
 * @returns the offer added, or null
 */
export function eventBrandOffer(state: DealsState, rep: number, today: StoryDay, brand: string):
  Offer | null {
  const row = rowOf(brand), random = seededRandom(mixSeed(today.seed, state.rolls + 5000));
  const entries = row ? allowedEntries(row, state) : [];
  if (!row || !entries.length || rep < DEAL_MIN_REP || state.offers.length >= MAX_OPEN) return null;
  if (!isInWindow(row, rep, state) || blockedBrands(state, today.day).has(brand)) return null;
  if (random() >= EVENT_BRAND_CHANCE) return null;
  const offer = buildOffer(random, row, entries[Math.floor(random() * entries.length)], state,
    today.day, rep);
  state.offers.push(offer);
  return offer;
}

/**
 * The roll after a finished Story event: a 30 % chance of an offer, never above 4 waiting. The
 * seed is the day's and the count of rolls, so a reload does not roll again for the same event.
 * @param state the deals state, changed in place
 * @param rep the player's rep
 * @param today the Story day
 * @returns the offer added, or null
 */
export function eventRoll(state: DealsState, rep: number, today: StoryDay): Offer | null {
  state.rolls += 1;
  const random = seededRandom(mixSeed(today.seed, state.rolls));
  if (random() >= EVENT_CHANCE * rampOf(rep) || state.offers.length >= MAX_OPEN) return null;
  const offer = rollOffer(random, rep, state, today.day);
  if (offer) state.offers.push(offer);
  return offer;
}
