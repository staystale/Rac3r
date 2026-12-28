// story/dealdata.ts - THE PLAYER'S SPONSOR DEALS, THE DATA (?deals; owner 12-24 approved the review
// doc "RAC3R sponsors and deals", 24 deal types; the number ranges are from docs/specs/
// sponsor-deals.md, the older draft, and the owner's later answers in NOTES). ROWS ONLY: no code
// reads a brand's name; story/dealoffers.ts reads these tables. Every number is the OWNER'S TO
// CHANGE; a number the approved sources do not give carries src 'proposed'. The brands' rep
// windows were set for rep 0 to 1,000 and are NOT changed here (tools/dealscheck.mjs shows where
// they look wrong on the longer rep scale). No DOM: node tests it.

/** The kinds of sponsor: a player holds at most ONE live deal of a kind (never two tyre brands). */
export type DealKind = 'tyre' | 'maker' | 'dealer' | 'scrap' | 'bank' | 'parts' | 'repair' | 'oil'
  | 'fuel' | 'show' | 'lights' | 'broker' | 'lifestyle' | 'place';

/** The kinds that can hold a deal, with their words ('place' brands never offer one). */
export const DEAL_KINDS: { id: DealKind; name: string }[] = [
  { id: 'tyre', name: 'TYRES' }, { id: 'maker', name: 'CAR MAKER' },
  { id: 'dealer', name: 'CAR DEALER' }, { id: 'scrap', name: 'SCRAP YARD' },
  { id: 'bank', name: 'BANK' }, { id: 'parts', name: 'PARTS' }, { id: 'repair', name: 'REPAIRS' },
  { id: 'oil', name: 'OIL' }, { id: 'fuel', name: 'FUEL' }, { id: 'show', name: 'SHOW' },
  { id: 'lights', name: 'LIGHTS' }, { id: 'broker', name: 'INSURANCE' },
  { id: 'lifestyle', name: 'LIFESTYLE' }, { id: 'place', name: 'PLACE TO BUY' },
];

/** What a deal's reward does. */
export type RewardWhat = 'discount' | 'bonus' | 'flat' | 'once' | 'sets' | 'loan' | 'perkm'
  | 'sellup' | 'show';

/** Where a deal's numbers come from: the draft, the owner's answers, or a proposal to decide. */
export type NumberSource = 'draft' | 'owner' | 'proposed';

/** One kind of deal (the approved 24 plus the three the owner's later answers added). */
export interface DealType {
  code: string;
  name: string;
  approved: boolean;   // one of the review doc's 24 types
  conditions: string[];   // the wording-key condition phrases, none = signing is enough
  reward: RewardWhat;
  // the reward at grade 1 and grade 10: percent (discount, bonus, sellup, loan interest cut),
  // percent of the win base (flat, once is a multiple), sets, or percent of the win base a km
  lo: number;
  hi: number;
  events: [number, number];   // length in events (a distance deal's length is in km: see steps)
  stickerSpot: boolean;   // needs a free sticker spot (or replaces the sticker there)
  ends: string;   // what ends it early, '' = never (a breakable deal is always warned first)
  breakableFromRep: number;   // 0 = not breakable, else the rep from which it can be broken
  source: NumberSource;
}

const NEVER = '';
// the phrases of the review doc's wording key
const PODIUM = 'finish on the podium', FIT = 'fit their tyres', STICKER = 'wear their sticker';
const CLEAN = 'finish under 10% damage', NOFAIL = 'finish with no engine failure';
const STREET = 'enter street races or highway runs', MAKE = 'drive their make';
const NIGHT = 'race at night or in rain', SURFACE = 'race on [surface]';
const SHOW = 'score show points (drifts, jumps, overtakes)', CLASSIC = 'drive a classic car';

/** The deal types by code. */
export const DEAL_TYPES: Record<string, DealType> = {};
const add = (type: DealType): void => { DEAL_TYPES[type.code] = type; };
const make = (code: string, name: string, conditions: string[], reward: RewardWhat,
  numbers: [number, number], events: [number, number], source: NumberSource,
  extra: Partial<DealType> = {}): void => add({ code, name, approved: true, conditions, reward,
  lo: numbers[0], hi: numbers[1], events, stickerSpot: false, ends: NEVER, breakableFromRep: 0,
  source, ...extra });

// TYRES (discounts to about 50 %: owner 12-24 table check 1; the draft's top was 25)
make('T1', 'TYRE DEAL', [FIT, STICKER], 'discount', [5, 50], [6, 12], 'owner',
  { stickerSpot: true, ends: 'you fit a rival brand\'s tyres', breakableFromRep: 1 });
make('T2', 'TYRE SELL-BACK', [], 'sellup', [5, 20], [8, 8], 'draft');
make('T3', 'TYRE PODIUM', [FIT, PODIUM], 'bonus', [2, 10], [6, 10], 'draft');
make('T4', 'TYRE SURFACE', [FIT, SURFACE], 'bonus', [3, 12], [6, 10], 'draft');
make('T5', 'FREE SETS', [STICKER], 'sets', [1, 4], [1, 1], 'draft', { stickerSpot: true });
make('T6', 'PART-WORN DEAL', [], 'discount', [5, 50], [8, 8], 'owner');
// CAR MAKERS (their deals need no sticker: the car is the sponsorship, owner 12-24)
make('M1', 'WORKS DEAL', [MAKE], 'bonus', [2, 12], [8, 14], 'draft',
  { ends: '3 events in a row not in their make (warned at 2)', breakableFromRep: 1 });
make('M2', 'MAKE DISCOUNT', ['4 events of a works deal first'], 'discount', [3, 15], [10, 10],
  'draft');
make('M3', 'MAKE PARTS', ['own a car of the make'], 'discount', [3, 50], [8, 8], 'owner');
make('M4', 'OFF-ROAD WORKS', [MAKE, 'race on loose surfaces'], 'bonus', [3, 12], [6, 10],
  'draft');
// PARTS AND REPAIRS
make('P1', 'PARTS DISCOUNT', [STICKER], 'discount', [3, 50], [8, 12], 'owner',
  { stickerSpot: true });
make('P2', 'REPAIR DISCOUNT', [], 'discount', [5, 50], [6, 10], 'owner');
make('P3', 'NO-FAILURE BONUS', [NOFAIL], 'bonus', [2, 8], [8, 8], 'draft');
make('P4', 'CLEAN FINISH', [CLEAN], 'bonus', [2, 10], [8, 12], 'draft',
  { ends: '3 finishes over 10% damage in a row (warned at 2)', breakableFromRep: 500 });
make('P5', 'NIGHT AND RAIN', [NIGHT], 'bonus', [3, 12], [6, 10], 'draft');
// FUEL: the card is flat pay per event, % of the win base (the draft gives no number)
make('F1', 'FUEL CARD', [STICKER], 'flat', [0.5, 3], [8, 12], 'proposed', { stickerSpot: true });
// the fuel brands' mileage (owner 12-24: the long event bonus became a mileage reward)
// (a distance deal's numbers are the percent of a win an EVENT's km is worth, grade 1 to 10; the
// offer divides by the sponsor's km an event: DealRow.kmEvent)
make('F2', 'MILEAGE', ['drive km'], 'perkm', [1.3, 3.6], [0, 0], 'proposed');
// SHOW AND LIFESTYLE
make('S1', 'SHOW DEAL', [SHOW], 'show', [0.5, 3], [8, 8], 'draft',
  { ends: '3 events in a row with no show points (warned at 2)', breakableFromRep: 300 });
make('S2', 'PODIUM DEAL', [PODIUM], 'bonus', [3, 25], [6, 10], 'draft',
  { ends: '5 finishes in a row in the bottom half (warned at 3)', breakableFromRep: 800 });
// (the sticker's pay: 2 to 5 % of a win an event, by grade; the spot lowers it: SPOT_SHARE)
make('S3', 'STICKER PAY', [STICKER], 'flat', [2, 5], [8, 12], 'owner', { stickerSpot: true });
// MONEY
make('D1', 'STREET PAY', [STREET], 'bonus', [5, 30], [6, 10], 'draft',
  { ends: 'a police bust (warned first)', breakableFromRep: 1 });
make('D2', 'CAR TRADE', [], 'sellup', [5, 20], [3, 6], 'draft');
make('D3', 'LOAN TERMS', [], 'loan', [20, 60], [10, 10], 'draft');
make('D4', 'CLEAR-IT BONUS', ['clear a loan'], 'once', [0.5, 3], [1, 1], 'draft');
// ADDED BY THE OWNER'S LATER ANSWERS (12-24), not in the review doc's 24
add({ code: 'D5', name: 'DEALER DISCOUNT', approved: false, conditions: [], reward: 'discount',
  lo: 3, hi: 15, events: [8, 12], stickerSpot: false, ends: NEVER, breakableFromRep: 0,
  source: 'proposed' });
add({ code: 'C1', name: 'CLASSIC BONUS', approved: false, conditions: [CLASSIC], reward: 'bonus',
  lo: 4, hi: 15, events: [6, 8], stickerSpot: false, ends: NEVER, breakableFromRep: 0,
  source: 'draft' });
add({ code: 'K1', name: 'DISTANCE', approved: false, conditions: ['drive km'], reward: 'perkm',
  lo: 1.3, hi: 3.6, events: [0, 0], stickerSpot: false, ends: NEVER, breakableFromRep: 0,
  source: 'proposed' });

// the km steps a distance deal pays at (owner 12-24: 10, 25, 50, 100), and how many payments a
// deal of that step lasts: 2 or 3 (foreman 12-28: the deal ends by km, not by events)
export const DISTANCE_STEPS: Record<number, [number, number]> = {
  10: [2, 3], 25: [2, 3], 50: [2, 3], 100: [2, 3] };
// the HIGHER (harder) distance deal pays this many times the easy one's pay a km, and only km
// driven under its condition count (PROPOSED)
export const HIGHER_PAY_FACTOR = 2.5;
// the condition of a HIGHER distance deal by the sponsor's kind (PROPOSED)
export const HIGHER_CONDITION: Partial<Record<DealKind, string>> = {
  tyre: FIT, oil: NOFAIL, fuel: CLEAN };

// how much of the way from the grade's 2 % up to its figure a spot pays (the bonnet all of it)
export const SPOT_SHARE: Record<string, number> = {
  bonnet: 1, boot: 0.8, doorL: 0.8, doorR: 0.8, windscreen: 0.6 };

// the deal codes the game can pay and end end to end now: only these are offered (the others wait
// for a counter or a shop the game does not have yet: show points, classic cars, the surface of
// an event). Grows as the deals are wired.
export const WIRED_CODES: string[] = ['M1', 'T3', 'P3', 'P4', 'P5', 'D1', 'S2', 'S3', 'F1', 'F2',
  'K1', 'P1', 'P2', 'M3', 'T1', 'T2', 'T4', 'T5', 'T6', 'M4', 'M2', 'D5', 'D2', 'D3', 'D4'];

// the tyre brand ids the shop uses where the sponsor list has another id (one id, owner 12-24)
export const TYRE_SPONSOR: Record<string, string> = { tomson: 'mickytomson' };

/** One sponsor brand's row: its kind, rank, rep window and the deals it can offer. */
export interface DealRow {
  brand: string;   // the id in SPONSOR_BRANDS
  kind: DealKind;
  rank: number;   // 1 (pennies, early) to 10 (the best, end game)
  from: number;   // the rep it first offers
  until: number;   // the rep it stops offering NEW deals (Infinity: never); a live deal runs on
  // the deals it can offer: a code, or 'code:parameter' (a part, a surface, a km step)
  deals: string[];
  // a distance deal's km an event at the rep the sponsor opens (MEASURED: tools/dealeventlen.mjs)
  kmEvent?: number;
  scale?: number;   // its top numbers are this share of the type's (a small steady deal)
  note?: string;
}

// the true rep below which NO sponsor offers anything (owner 12-28: "let them get some races
// happening first"); not the career point. A deal already signed is not taken away below it.
export const DEAL_MIN_REP = 100;
// how often an offer comes rises with rep from this share at DEAL_MIN_REP to the normal chance at
// DEAL_FULL_REP (the owner: unlikely to get many while low in rep; PROPOSED)
export const DEAL_FULL_REP = 200, DEAL_RAMP_START = 0.15;

// how an offer's sponsor is drawn: 'brand' = every brand by its weight (the makers, 67 of 105
// brands, are most of what is offered); 'kind' = a KIND of sponsor among those that can offer, then
// a brand of it by the weights. THE OWNER'S TO CHANGE.
export const DEAL_DRAW: 'brand' | 'kind' = 'kind';

// how the rep windows and the rank line are read: 'point' = as places in the CAREER (the rep's
// career point, story/repscale.ts, as they were agreed before the rep scale was stretched), 'rep'
// = the rep itself. THE OWNER'S TO CHANGE.
export const DEAL_WINDOW_READING: 'point' | 'rep' = 'point';

const OPEN = Infinity;
const row = (brand: string, kind: DealKind, rank: number, from: number, until: number,
  deals: string, extra: Partial<DealRow> = {}): DealRow => ({ brand, kind, rank, from, until,
  deals: deals ? deals.split(' ') : [], ...extra });

// one row per maker: M1 + M2 always, M3 from rank 3, M4 for the off-road makers
const OFFROAD = ['fent', 'massie', 'jcbee', 'kamass', 'jondear', 'scanyah', 'eltorro', 'stadyum',
  'gravedigga', 'bigfut'];
const MAKERS: [number, number, number, string[]][] = [
  [1, 0, 300, ['fyat', 'dyehatsu', 'suzooki', 'darcia', 'trabunt', 'smurt', 'olsbugs', 'skool']],
  [2, 20, 400, ['vaxhaul', 'skode', 'hiyundai', 'lunchia', 'citrone', 'kiya', 'seat', 'sarb',
    'larder', 'fent', 'massie', 'alexandar']],
  [3, 80, 500, ['pugoat', 'toyoter', 'honder', 'renolt', 'volvoh', 'chevvy', 'minnie',
    'mitsubushy', 'madza', 'emgee', 'doge', 'jcbee', 'kamass', 'bak', 'jondear']],
  [4, 150, 600, ['fjord', 'subaroo', 'folksvagon', 'ace', 'scanyah', 'eltorro']],
  [5, 250, 700, ['nissun', 'alpharomero', 'naffcar', 'stadyum', 'gravedigga', 'bigfut']],
  [6, 350, 800, ['bmv', 'ordi', 'teslur', 'jagwar', 'lotuss', 'caterpillar', 'aerial',
    'lendrover']],
  [7, 450, 900, ['mershady', 'rebelion', 'forceindya']],
  [8, 550, OPEN, ['porch', 'astonmartyr', 'bentlee', 'torrorossa', 'willums', 'dalara']],
  [9, 700, OPEN, ['maclaren']],
  [10, 850, OPEN, ['lamburghini', 'freeari']],
];
const makerRows = (): DealRow[] => MAKERS.flatMap(([rank, from, until, brandIds]) =>
  brandIds.map((brandId) => row(brandId, 'maker', rank, from, until, ['M1', 'M2',
    ...(rank >= 3 ? ['M3'] : []), ...(OFFROAD.includes(brandId) ? ['M4'] : [])].join(' '))));

/** Every brand's row (the 105 sponsors; the six places to buy a car hold none). */
export const DEAL_ROWS: DealRow[] = [
  row('dodgydave', 'dealer', 1, 0, 300, 'D1 D5'),
  row('cash4clunkers', 'scrap', 1, 0, 300, 'D2'),
  row('wanlee', 'tyre', 1, 0, 300, 'T1 K1:10', { kmEvent: 2.2 }),
  row('avan', 'tyre', 1, 0, 300, 'K1:10', { kmEvent: 2.2 }),
  row('spum', 'tyre', 2, 0, 400, 'T1 T2 T6 S3'),
  row('ron', 'dealer', 2, 0, 350, 'D5 S3'),
  row('arthurdally', 'dealer', 2, 20, 400, 'D5 P2:body'),
  row('slippypistons', 'parts', 2, 20, 400, 'P1:drivetrain P3'),
  row('muddybank', 'bank', 3, 60, 450, 'D3 D4'),
  row('halfwords', 'parts', 3, 40, 500, 'P1:all', { scale: 0.4 }),
  row('firestoned', 'tyre', 3, 60, 500, 'T1 T4:loose T5'),
  row('hankuk', 'tyre', 3, 60, 500, 'T1 T4:snow K1:25', { kmEvent: 4.8 }),
  row('coopa', 'tyre', 3, 60, 500, 'T1 T4:loose'),
  row('creemoil', 'oil', 4, 120, 600, 'P2:engine P3 K1:25', { kmEvent: 7.2 }),
  row('kwikfib', 'repair', 4, 120, 600, 'P2:suspension'),
  row('autograss', 'repair', 4, 120, 600, 'P2:body P4'),
  row('kum', 'tyre', 4, 120, 600, 'T1 T4:tarmac T5'),
  row('goodwrench', 'tyre', 4, 120, 600, 'T1 D1 T5'),
  row('gocompared', 'broker', 5, 200, 700, 'P4 S3'),
  row('wreckaro', 'parts', 5, 260, 800, 'P1:body P4'),
  row('osrum', 'lights', 5, 240, 750, 'P5 S3'),
  row('goodyeah', 'tyre', 5, 240, 750, 'T1 C1'),
  row('mickytomson', 'tyre', 5, 240, 750, 'T1 T4:oval'),
  row('totalled', 'fuel', 6, 330, 850, 'F1 F2:25', { kmEvent: 9.8 }),
  row('essno', 'fuel', 6, 330, 850, 'F1 F2:50', { kmEvent: 9.8 }),
  row('botch', 'parts', 6, 330, 850, 'P1:engine P3'),
  row('dunflop', 'tyre', 6, 330, 850, 'T1 T4:loose T5'),
  row('moanster', 'show', 7, 400, OPEN, 'S1 S3'),
  row('rockscar', 'show', 7, 400, OPEN, 'S1 S3'),
  row('shelled', 'fuel', 7, 420, OPEN, 'F1 F2:50', { kmEvent: 9.8 }),
  row('brembro', 'parts', 7, 420, OPEN, 'P1:suspension'),
  row('yokohammer', 'tyre', 7, 420, OPEN, 'T1 S1'),
  row('castrait', 'oil', 8, 520, OPEN, 'P2:engine P3'),
  row('mishlin', 'tyre', 8, 520, OPEN, 'T1 K1:100 T5', { kmEvent: 9.8 }),
  row('pirrelly', 'tyre', 9, 650, OPEN, 'T1 T3'),
  row('gulp', 'fuel', 9, 650, OPEN, 'F1 F2:100 P2:engine C1', { kmEvent: 9.8 }),
  row('marteeny', 'lifestyle', 9, 650, OPEN, 'S2 C1 S3'),
  row('redbullock', 'show', 10, 800, OPEN, 'S2 S3'),
  ...makerRows(),
  ...['flogger', 'clunk', 'evens', 'pointless', 'scar', 'pistons'].map((brandId) =>
    row(brandId, 'place', 1, 0, OPEN, '', { note: 'a place to buy a car, not a sponsor' })),
];

/**
 * A deal entry split into its code and its parameter.
 * @param entry 'P1:engine', 'K1:10' or 'T1'
 * @returns the code and the parameter ('' for none)
 */
export function splitDeal(entry: string): { code: string; param: string } {
  const colon = entry.indexOf(':');
  return colon < 0 ? { code: entry, param: '' } : { code: entry.slice(0, colon),
    param: entry.slice(colon + 1) };
}

/**
 * A brand's row.
 * @param brandId the brand id
 * @returns the row, or undefined
 */
export const rowOf = (brandId: string): DealRow | undefined =>
  DEAL_ROWS.find((each) => each.brand === brandId);

/**
 * The number a deal type pays at a grade: a line from the type's low (grade 1) to its high
 * (grade 10), the row's scale taking the top end down.
 * @param type the deal type
 * @param grade 1 to 10
 * @param scale the row's scale (1 for none)
 * @returns the figure in the type's unit
 */
export function numberAtGrade(type: DealType, grade: number, scale = 1): number {
  const share = (Math.min(10, Math.max(1, grade)) - 1) / 9;
  return type.lo + share * (type.hi * scale - type.lo);
}
