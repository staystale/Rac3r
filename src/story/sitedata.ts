// story/sitedata.ts - THE PLACES TO BUY A CAR AS DATA (?flogger, ?buycars; docs/specs/
// story-requirements.md section 4): one row of SITES for each place, and the table of new prices.
// story/market.ts is the ONE market that reads it: a place is a row, never code of its own. EVERY
// NUMBER HERE IS THE OWNER'S TO CHANGE (a first proposal, the prices from the car value table,
// docs/specs/car-values.md). No DOM, no clock: node tests it (tools/buycarscheck.mjs).
import type { ConditionId } from './save.ts';

/** The kinds of place, in the order the BUY CARS screen lists them. */
export type SiteGroup = 'flogger' | 'cheap' | 'main' | 'big' | 'race';

/** One selling site. */
export interface Site {
  id: string;
  name: string;
  group: SiteGroup;
  count: number;   // adverts up at a time (a new-car dealer: one for each car it sells)
  lifeHours: [number, number];   // an advert's shelf life, real hours, low and high
  weights: Record<ConditionId, number>;   // how often each condition comes up
  roadMaxUsed: number;   // pounds: the dearest road car (by its USED price) it sells
  oddRaceChance: number;   // 0-1: an advert is a race car (the odd one, or most of them)
  oddRaceMaxUsed: number;   // pounds: the dearest race car (USED price) it sells
  modChance: number;   // 0-1: each stat is fitted one or two levels above stock
  levelCap: number;   // a fitted stat goes no higher than this level
  upgradeShare: number;   // the price rises by this share of USED for each level fitted
  // the places below Flogger, all optional (Flogger sets none and is drawn as it always was)
  short?: string;   // the name in a payment line ("Dodgy Dave"); Flogger's is its name
  roadMinUsed?: number;   // pounds: the cheapest road car (USED price) it sells
  types?: string[];   // only these class types (car-class types such as 'Hatch'), road or not
  makerId?: string;   // only this make's cars (makers.ts)
  isNew?: boolean;   // sells new: only cars still made (NEW_PRICES), at the new price
  approved?: number;   // a main dealer's APPROVED USED adverts, beside its new cars
  markup?: number;   // the used price is multiplied by this (a dealer's margin)
  fibChance?: number;   // 0-1: the advert claims a better condition than the car is
  anyRaceCondition?: boolean;   // a race car may be in any condition (else it is tired or fair)
  brand?: string;   // its sponsor brand (src/sponsors.ts): its approved board shows as the header
  flavour: string;   // its line of words
  colours: { bar: string; text: string };   // its sign: the bar and the lettering
  badge: string;   // the letters on its small sign
}

// the conditions' draws, worst first: [tired, fair, good, tidy]
const mix = (tired: number, fair: number, good: number, tidy: number):
  Record<ConditionId, number> => ({ tired, fair, good, tidy });

// every place's own draw of what it keeps: the used cars it will not sell (buses and lorries are
// never sold) and the race cars it sells are in market.ts's pools
const NONE = Infinity;

// what every main dealer's APPROVED USED side is: how many adverts, and its margin on a used car
const APPROVED = { approved: 4, markup: 1.2 };

/** The used cars a main dealer approves, by USED price, pounds: no wrecks and no museum pieces. */
export const APPROVED_USED: [number, number] = [1500, 30000];

/** The sites, in the order the BUY CARS screen lists them. Flogger: the general marketplace. */
export const SITES: Record<string, Site> = {
  flogger: { id: 'flogger', name: 'FLOGGER', group: 'flogger', count: 8, lifeHours: [4, 24],
    weights: mix(30, 40, 22, 8), roadMaxUsed: 12000, oddRaceChance: 0.1,
    oddRaceMaxUsed: 20000, modChance: 0.25, levelCap: 5, upgradeShare: 0.05,
    flavour: 'SWIPE THROUGH USED CARS. CHEAP AND QUICK.', badge: 'FL',
    brand: 'flogger', colours: { bar: '#e8b923', text: '#1a1204' } },
  // CHEAP DEALERS: used cars; two of them fib about the condition
  dave: { id: 'dave', name: 'DODGY DAVE\'S DISCOUNT MOTORS', short: 'Dodgy Dave', group: 'cheap',
    count: 6, lifeHours: [8, 48], weights: mix(35, 40, 20, 5), roadMaxUsed: 12000,
    oddRaceChance: 0, oddRaceMaxUsed: 0, modChance: 0.2, levelCap: 5, upgradeShare: 0.05,
    fibChance: 0.5, flavour: 'DAVE KNOWS A MAN. BIG PROMISES, SMALL PRICES.', badge: 'DD',
    brand: 'dodgydave', colours: { bar: '#2a56c8', text: '#ffe14a' } },
  ron: { id: 'ron', name: 'HONEST RON\'S CAR SALES', short: 'Honest Ron', group: 'cheap',
    count: 6, lifeHours: [12, 60], weights: mix(15, 35, 35, 15), roadMaxUsed: 20000,
    oddRaceChance: 0, oddRaceMaxUsed: 0, modChance: 0.2, levelCap: 5, upgradeShare: 0.05,
    markup: 1.05, fibChance: 0.2, flavour: 'ONE CAREFUL OWNER. EVERY ONE. HONEST.', badge: 'HR',
    brand: 'ron', colours: { bar: '#f7c81e', text: '#a01820' } },
  dally: { id: 'dally', name: 'ARTHUR DALLY MOTORS', short: 'Arthur Dally', group: 'cheap',
    count: 6, lifeHours: [12, 72], weights: mix(5, 30, 45, 20), roadMaxUsed: 25000,
    oddRaceChance: 0, oddRaceMaxUsed: 0, modChance: 0.15, levelCap: 5, upgradeShare: 0.05,
    markup: 1.1, flavour: 'A FAMILY FIRM SINCE 1974. FAIR PRICES, FAIRLY SOLD.', badge: 'AD',
    brand: 'arthurdally', colours: { bar: '#1f6a3a', text: '#f0d060' } },
  // MAIN DEALERS, their own make only: the cars still made, brand new at the new price
  // (NEW_PRICES), and APPROVED USED ones: good or tidy only, dearer than anywhere (the markup)
  fjord: { id: 'fjord', name: 'FJORD MAIN STEALER', short: 'Fjord', group: 'main', count: 0,
    lifeHours: [72, 240], weights: mix(0, 0, 40, 60), roadMaxUsed: NONE, oddRaceChance: 0,
    oddRaceMaxUsed: 0, modChance: 0, levelCap: 1, upgradeShare: 0, makerId: 'fjord', isNew: true,
    ...APPROVED,
    brand: 'fjord', flavour: 'NEW AND APPROVED USED FJORDS. NO HAGGLING.', badge: 'FM',
    colours: { bar: '#17306e', text: '#bfe0ff' } },
  vaxhaul: { id: 'vaxhaul', name: 'VAXHAUL CENTRE', short: 'Vaxhaul', group: 'main', count: 0,
    lifeHours: [72, 240], weights: mix(0, 0, 40, 60), roadMaxUsed: NONE, oddRaceChance: 0,
    oddRaceMaxUsed: 0, modChance: 0, levelCap: 1, upgradeShare: 0, makerId: 'vaxhaul',
    isNew: true, ...APPROVED, brand: 'vaxhaul', flavour: 'NEW AND APPROVED USED VAXHAULS.',
    badge: 'VC',
    colours: { bar: '#b81d28', text: '#ffeceb' } },
  pugoat: { id: 'pugoat', name: 'PUGOAT SHOWROOM', short: 'Pugoat', group: 'main', count: 0,
    lifeHours: [72, 240], weights: mix(0, 0, 40, 60), roadMaxUsed: NONE, oddRaceChance: 0,
    oddRaceMaxUsed: 0, modChance: 0, levelCap: 1, upgradeShare: 0, makerId: 'pugoat', isNew: true,
    ...APPROVED,
    brand: 'pugoat', flavour: 'NEW AND APPROVED USED PUGOATS, OFF THE BOAT.', badge: 'PS',
    colours: { bar: '#2a4fa8', text: '#fff0b0' } },
  citrone: { id: 'citrone', name: 'CITRONE STEALERSHIP', short: 'Citrone', group: 'main',
    count: 0, lifeHours: [72, 240], weights: mix(0, 0, 40, 60), roadMaxUsed: NONE,
    oddRaceChance: 0, oddRaceMaxUsed: 0, modChance: 0, levelCap: 1, upgradeShare: 0,
    makerId: 'citrone', isNew: true, ...APPROVED, brand: 'citrone',
    flavour: 'APPROVED USED CITRONES. COMFY, SLIGHTLY DAMP.',
    badge: 'CS', colours: { bar: '#1f7a4a', text: '#fff6b8' } },
  // BIG DEALERS: better used cars of every make, dearer, honest
  clunk: { id: 'clunk', name: 'ARNOLD CLUNK', short: 'Arnold Clunk', group: 'big', count: 6,
    lifeHours: [24, 96], weights: mix(0, 10, 50, 40), roadMinUsed: 3000, roadMaxUsed: 25000,
    oddRaceChance: 0, oddRaceMaxUsed: 0, modChance: 0.1, levelCap: 5, upgradeShare: 0.05,
    markup: 1.12, types: ['Hatch', 'Saloon', 'Estate', 'SUV', 'Van', '4x4'],
    flavour: 'SENSIBLE USED CARS AND VANS, CHECKED OVER.', badge: 'AC',
    brand: 'clunk', colours: { bar: '#1c3068', text: '#e6f1fb' } },
  evens: { id: 'evens', name: 'EVENS HALFSHORE', short: 'Evens Halfshore', group: 'big',
    count: 6, lifeHours: [24, 96], weights: mix(0, 10, 50, 40), roadMinUsed: 6000,
    roadMaxUsed: 60000, oddRaceChance: 0, oddRaceMaxUsed: 0, modChance: 0.15, levelCap: 6,
    upgradeShare: 0.05, markup: 1.12,
    types: ['Hatch', 'Saloon', 'Sports', 'Lightweight', 'Muscle', 'Estate'],
    flavour: 'HOT HATCHES AND SPORTS CARS, FAIR AND SQUARE.', badge: 'EH',
    brand: 'evens', colours: { bar: '#7a2a5c', text: '#ffe8f6' } },
  pointless: { id: 'pointless', name: 'MOTOR POINTLESS', short: 'Motor Pointless', group: 'big',
    count: 6, lifeHours: [24, 96], weights: mix(0, 10, 50, 40), roadMinUsed: 20000,
    roadMaxUsed: 200000, oddRaceChance: 0, oddRaceMaxUsed: 0, modChance: 0.1, levelCap: 6,
    upgradeShare: 0.05, markup: 1.12,
    flavour: 'PREMIUM USED, A LITTLE DEARER EVERY YEAR.', badge: 'MP',
    brand: 'pointless', colours: { bar: '#3a3f4a', text: '#e8c46a' } },
  scar: { id: 'scar', name: 'SCAR GIANT', short: 'Scar Giant', group: 'big', count: 6,
    lifeHours: [24, 96], weights: mix(0, 10, 50, 40), roadMinUsed: 8000, roadMaxUsed: 500000,
    oddRaceChance: 0, oddRaceMaxUsed: 0, modChance: 0.1, levelCap: 6, upgradeShare: 0.05,
    markup: 1.12, flavour: 'EVERY MAKE, EVERY BUDGET, ALL CHECKED.', badge: 'SG',
    brand: 'scar', colours: { bar: '#c88a1a', text: '#1a1204' } },
  // PISSTONHEADS: race cars, tuned cars and the dear classics, always listed, affordable or not
  pistons: { id: 'pistons', name: 'PISSTONHEADS', short: 'Pisstonheads', group: 'race',
    count: 10, lifeHours: [12, 72], weights: mix(15, 35, 35, 15), roadMinUsed: 25000,
    roadMaxUsed: NONE, oddRaceChance: 0.6, oddRaceMaxUsed: NONE, modChance: 0.35, levelCap: 10,
    upgradeShare: 0.08, anyRaceCondition: true,
    flavour: 'RACE CARS, TUNED CARS, DEAR CLASSICS. BRING MONEY.', badge: 'PH',
    brand: 'pistons', colours: { bar: '#14171c', text: '#ff6a2b' } },
};

/** The sites in listing order. */
export const SITE_LIST: Site[] = Object.values(SITES);

/**
 * What a car costs NEW today, pounds: the cars still on sale new (docs/specs/car-values.md "Still
 * on sale new"; a price in euros or dollars is turned into pounds at about 0.86 and 0.8). Only a
 * main dealer of the car's make sells from this table, and only a road car.
 */
export const NEW_PRICES: Record<string, number> = {
  'seven-420r': 45000,
  'tesla-m3': 50000,
  'transfit-van': 38000,
  'transfit-lwb': 42000,
  'scanyah-r450': 120000,
  'tractor': 300000,
  'porch-gt3r': 490000,
  'bmv-m4gt3': 430000,
  'coarsa-f': 20500,
  'pugoat-208r4': 22000,
  'flabia-r5': 19000,
  'naffcar': 320000,
  'effing-tt': 800000,
};

/**
 * WHAT THE USED PLACES OFFER FOLLOWS YOUR CAREER (?buycars; FLOGGER and the cheap dealers only):
 * one row for each step of the unlock ladder (story/eventladder.ts; a step is the number of rungs
 * the rep has reached, the last row serves every step after it). THE OWNER'S TO CHANGE.
 */
export interface Lean {
  ceiling: number;   // pounds: the dearest car (USED price) most adverts keep to
  stray: number;   // 0-1: the share of adverts that may be any car the place sells
  litres: number;   // the biggest engine, litres, the adverts lean to (0: any size)
  weights: Record<ConditionId, number>;   // how often each condition comes up
  afford: number;   // 0-1: the share of a place's slots that always cost no more than the budget
  fits: number;   // 0-1: the share of slots that also fit an open event (a part of afford)
}

export const LEAN: Lean[] = [
  // the start: bangers, small engines, a car you could nearly buy
  { ceiling: 2500, stray: 0, litres: 1.4, weights: mix(45, 40, 12, 3), afford: 0.5, fits: 0.375 },
  { ceiling: 4500, stray: 0.1, litres: 1.6, weights: mix(35, 40, 20, 5), afford: 0.25, fits: 0 },
  { ceiling: 8000, stray: 0.15, litres: 2.0, weights: mix(30, 40, 22, 8), afford: 0.125,
    fits: 0 },
  // from here wide open: the place's own ceiling and mix, an odd cheap one still
  { ceiling: NONE, stray: 0, litres: 0, weights: mix(30, 40, 22, 8), afford: 0, fits: 0 },
];

// pounds kept back from the start money for tyres when an advert is called affordable
export const TYRE_RESERVE = 100;
