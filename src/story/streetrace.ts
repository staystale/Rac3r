// story/streetrace.ts - STORY STREET RACES (?streetraces; owner 12-23; docs/specs/
// story-street-races.md): you against 3-20 rivals on the highway, an ENTRY FEE paid once, prizes
// by place down to a declared last paid place, rep by place. Up to three offers stand at a time and
// they refresh every SLOT_HOURS; an offer you finish is replaced at once from its slot's chain.
// Every number and name here is a PROPOSAL for the owner. No DOM: node tests it
// (tools/storysavecheck.mjs).
import { addPayment, moveMoney, payFromPrize } from './bank.ts';
import { DIFF_PAY, ROADS, SCENERY_REP, NAME_MAX } from './highwayrun.ts';
import { seededRandom } from './storyday.ts';
import { tuneOf } from '../ai/tune.ts';
import { CAR_CLASSES, classLabel, racingClassOf } from '../carclass.ts';
import type { CarClass } from '../carclass.ts';
import type { AiTune } from '../ai/tune.ts';
import type { ClockNow, HighwayVersion, RunPay } from './highwayrun.ts';
import type { CarLevels } from '../carlevels.ts';
import type { StoryDiff, StorySave } from './save.ts';

// offers on the card, and the hours an offer slot lasts (the chain of offers renews with it)
export const OFFERS = 3;
export const SLOT_HOURS = 3;
// the rivals a race may have
export const RIVALS_MIN = 3, RIVALS_MAX = 20;
// pounds: the winner's prize base is PRIZE_FLAT plus PRIZE_PER_KM a km, before the field, night,
// difficulty and rep
const PRIZE_FLAT = 300, PRIZE_PER_KM = 35;
// the share of the base each extra rival over RIVALS_MIN adds
const FIELD_PAY = 0.08;
const NIGHT_PAY = 0.1;
// the rep that adds one whole base prize (as the highway's pay grows)
const REP_PER_BASE = 1000;
// the entry fee's share of the winner's prize, by version (10-15 %), at least this many pounds
const FEE_LOW = 0.1, FEE_HIGH = 0.15, FEE_MIN = 10;
// the share of the winner's prize the last PAID place gets ("very little", owner 12-23)
const LAST_PAID_SHARE = 0.08;
// pounds: prizes and fees round to this
const MONEY_ROUND = 5;
// the shares of offers whose class is one of a car you own's, any class, or open (owner 12-23:
// mostly a class, there should usually be something you can enter)
const OWNED_SHARE = 0.6, OPEN_SHARE = 0.12;
// the longest a common length may be at a rep (the career starts short), km
const CAP_AT = [[0, 6], [30, 8], [100, 10]];
// the share of races that are very short (1-2 km), a little long (11-12 km) and very long (13-20)
const SHORT_SHARE = 0.03, LONG_SHARE = 0.05, FAR_SHARE = 0.02;

/** A street race's character: its name and mood. */
interface StreetMood { name: string; mood: string }

// the names offered, in a chain by the slot's seed; short for the bank line "Street race - NAME"
export const STREET_MOODS: StreetMood[] = [
  { name: 'DOCKSIDE DASH', mood: 'LAST ONE HOME BUYS THE CHIPS' },
  { name: 'TAXI RANK RUMBLE', mood: 'THE FARE CAN WAIT' },
  { name: 'SUNDAY SPEEDERS', mood: 'CHURCH IS OUT, ENGINES ARE ON' },
  { name: 'THE CHIP SHOP RUN', mood: 'WINNER ORDERS FIRST' },
  { name: 'BYPASS BOYS', mood: 'THE ONLY ROAD WITHOUT A ROUNDABOUT' },
  { name: 'RETAIL PARK RACE', mood: 'ALL THE CAR PARKS ARE EMPTY' },
  { name: 'NIGHT SHIFT SHOWDOWN', mood: 'NOBODY ELSE IS AWAKE' },
  { name: 'BOOT SALE BLAST', mood: 'EVERYTHING MUST GO, FAST' },
  { name: 'ESTATE AGENTS CUP', mood: 'LOCATION, LOCATION, ACCELERATION' },
  { name: 'THE LATE LATE RACE', mood: 'ONE MORE BEFORE LAST ORDERS' },
  { name: 'SCRAPYARD SPRINT', mood: 'BRING THE ONE YOU CAN AFFORD TO LOSE' },
  { name: 'LAY-BY LEGENDS', mood: 'MEET WHERE THE BURGER VAN IS' },
  { name: 'ROUNDABOUT RIOT', mood: 'FIRST EXIT, ALWAYS' },
  { name: 'GARAGE FORECOURT', mood: 'ONLY THE BRAVE FILL UP' },
  { name: 'COMMUTER CUP', mood: 'THE BOSS WILL UNDERSTAND' },
  { name: 'PUB CAR PARK DUEL', mood: 'ORANGE JUICE ONLY, HONEST' },
  { name: 'CORNER SHOP CHASE', mood: 'LAST ONE THERE PAYS FOR THE MILK' },
  { name: 'LEARNER NIGHTMARE', mood: 'NO L PLATES ALLOWED' },
  { name: 'THE DUAL DERBY', mood: 'TWO LANES, ONE WINNER' },
  { name: 'WET WEDNESDAY', mood: 'THE ROAD IS A LITTLE SHINY' },
  { name: 'ESTUARY ESCAPE', mood: 'THE BRIDGE IS THE FINISH' },
  { name: 'CAR BOOT CLASSIC', mood: 'ENTRY IS A FIVER AND A DREAM' },
  { name: 'MIDNIGHT MEETUP', mood: 'FOLLOW THE ONE WITH THE EXHAUST' },
  { name: 'PORTSIDE PRIZE', mood: 'CONTAINERS AS FAR AS YOU CAN SEE' },
  { name: 'BARGAIN BASEMENT', mood: 'CHEAP CARS, DEAR PRIDE' },
  { name: 'THE LOCAL HEROES', mood: 'EVERYONE KNOWS EVERYONE' },
  { name: 'FISH AND CHIP CUP', mood: 'SALT, VINEGAR, THROTTLE' },
  { name: 'FACTORY GATE GP', mood: 'THE SHIFT ENDED FIVE MINUTES AGO' },
  { name: 'BUS LANE BANDITS', mood: 'KEEP LEFT, GO FASTER' },
  { name: 'HIGH STREET HUSTLE', mood: 'WINNER GETS BRAGGING RIGHTS' },
];

/** How the paid places are declared. */
export type PaidKind = 'top3' | 'half' | 'all';

/** One street race on offer: the highway version's fields, and the race's own. */
export interface StreetVersion extends HighwayVersion {
  street: true;
  key: number;   // its place in its slot's chain
  slot: number;   // the offer slot it belongs to
  rivals: number;   // the cars against you
  paidKind: PaidKind; paidPlaces: number;   // declared before the start
  ladder: number[];   // pounds by place, for the paid places
  fee: number;   // the entry fee, pounds (paid once)
  tier: string;   // ROOKIES / LOCALS / HOT SHOTS / HARD MEN
  spec: string;   // the class a car must be in to enter (its label), or '' for an OPEN race
  specIndex: number;   // that class's place in the class table (-1: open)
  skill: number;   // the rivals' SKILL dial (ai/tune.ts)
  repLadder: number[];   // rep by place, for every place of the field
}

/**
 * @param version any Story run's version
 * @returns it is a street race
 */
export const isStreet = (version: HighwayVersion): version is StreetVersion =>
  (version as StreetVersion).street === true;

/** What the save keeps of the street races: the slot, the offers finished and paid in it. */
export interface StreetState { slot: number; done: number[]; paid: number[] }

/**
 * The offer slot at a time: whole SLOT_HOURS spans of the player's local day.
 * @param nowMs the time, ms since 1970
 * @returns the slot number
 */
export function streetSlot(nowMs: number = Date.now()): number {
  const localMs = nowMs - new Date(nowMs).getTimezoneOffset() * 60000;
  return Math.floor(localMs / (SLOT_HOURS * 3600000));
}

/** @returns the slot's state in the save: finished and paid offers, empty when the slot moved */
export function stateAt(save: StorySave, slot: number): StreetState {
  const held = save.street;
  return held && held.slot === slot ? held : { slot, done: [], paid: [] };
}

/**
 * The prize ladder: the winner's prize, falling steadily to LAST_PAID_SHARE of it at the last paid
 * place (one paid place pays it whole).
 * @param prize the winner's prize, pounds
 * @param places the paid places
 * @returns pounds by place, rounded
 */
export function ladderOf(prize: number, places: number): number[] {
  const out: number[] = [];
  for (let place = 1; place <= places; place++) {
    const share = places === 1 ? 1 : 1 - (1 - LAST_PAID_SHARE) * (place - 1) / (places - 1);
    out.push(Math.max(MONEY_ROUND, Math.round(prize * share / MONEY_ROUND) * MONEY_ROUND));
  }
  return out;
}

/**
 * The rep a place earns: the agreed table (win +10, 2nd +8, 3rd +6, top half +4, a finish +2, last
 * -1), the gains times 1 up to 1.5 by how hard the race is.
 * @param place 1-based
 * @param field cars in the race, you included
 * @param hardness 0..1
 * @returns rep points (negative for last)
 */
export function repAt(place: number, field: number, hardness: number): number {
  if (place >= field) return -1;
  const base = place === 1 ? 10 : place === 2 ? 8 : place === 3 ? 6 : place <= Math.ceil(field / 2)
    ? 4 : 2;
  return Math.round(base * (1 + 0.5 * hardness));
}

/**
 * The rivals' AI dials: the difficulty's preset, skill and pace rising a little with rep, the rise
 * kept under the 0.1 step between difficulties.
 * @param diff the difficulty, 0 (mobile) .. 4 (real)
 * @param rep the player's rep
 * @returns the dials
 */
export function streetTune(diff: number, rep: number): AiTune {
  const base = tuneOf(diff), rise = Math.min(Math.max(rep, 0), 1000) / 1000;
  return { ...base, skill: Math.min(1, base.skill + 0.08 * rise),
    pace: Math.min(1, (base.pace ?? 0.5) + 0.04 * rise),
    aggression: Math.min(1, base.aggression + 0.03 * rise), custom: true };
}

/**
 * The tier of a field by its skill dial.
 * @param skill 0..1
 * @returns the words
 */
export const tierOf = (skill: number): string => skill < 0.42 ? 'ROOKIES' : skill < 0.58
  ? 'LOCALS' : skill < 0.72 ? 'HOT SHOTS' : 'HARD MEN';

const DIFFS: StoryDiff[] = ['mobile', 'game', 'realish', 'rich', 'real'];

/**
 * The number of paid places a declaration pays in a field.
 * @param kind the declaration
 * @param field cars in the race, you included
 * @returns places
 */
export const placesOf = (kind: PaidKind, field: number): number => kind === 'top3'
  ? Math.min(3, field) : kind === 'half' ? Math.ceil(field / 2) : field;

/**
 * A race's length: mostly 3 km up to the rep's cap (6, 8 or 10), rarely 1-2 or 11-12, very rarely
 * 13-20 (owner 12-23: mostly 3-12 km and rarely above 10; the career starts shorter).
 * @param random the seeded source
 * @param rep the player's rep
 * @returns whole km, 1-20
 */
export function lengthKm(random: () => number, rep: number): number {
  const roll = random(), spot = random();
  if (roll < SHORT_SHARE) return 1 + Math.floor(spot * 2);
  if (roll < SHORT_SHARE + LONG_SHARE) return 11 + Math.floor(spot * 2);
  if (roll < SHORT_SHARE + LONG_SHARE + FAR_SHARE) return 13 + Math.floor(spot * 8);
  const cap = CAP_AT.filter(([need]) => rep >= need).at(-1)![1];
  return 3 + Math.floor(spot ** 1.3 * (cap - 2));
}

/**
 * The class an offer is limited to: every third offer is the class of the car at home, the rest
 * mostly one of a car you own's, sometimes any class, sometimes open (none).
 * @param random the seeded source
 * @param save the save (its cars)
 * @param key the offer's place in the chain
 * @returns the class, or null for an open race
 */
function drawSpec(random: () => number, save: StorySave, key: number): CarClass | null {
  const mine = [...new Set(save.owned.map((car) => racingClassOf(car.carId, car.levels))
    .filter((each): each is CarClass => !!each))];
  const roll = random(), pick = random(), other = random();
  const owned = () => mine[Math.floor(pick * mine.length)];
  // (the first of every three suits the car at home - the model the Story garage stands there)
  const home = save.owned.find((car) => car.carId === save.pick) ?? save.owned[0];
  if (home && key % 3 === 0) return racingClassOf(home.carId, home.levels) ?? owned();
  if (roll >= 1 - OPEN_SHARE) return null;
  return mine.length && roll < OWNED_SHARE ? owned()
    : CAR_CLASSES[Math.floor(other * CAR_CLASSES.length)];
}

/**
 * Whether a car may enter an offer: any car in an open race, else it must race in the offer's
 * class. A car outside says why: too quick, below the class, or the wrong type.
 * @param version the offer
 * @param carId the car's model
 * @param levels the car's levels
 * @returns '' (it fits) or the reason in words
 */
export function specReason(version: StreetVersion, carId: string, levels: CarLevels): string {
  if (version.specIndex < 0) return '';
  const own = racingClassOf(carId, levels), want = CAR_CLASSES[version.specIndex];
  if (own === want) return '';
  if (!own || own.family !== want.family || own.type !== want.type) return 'NEEDS ' + version.spec;
  return CAR_CLASSES.indexOf(own) > version.specIndex ? 'TOO QUICK FOR THIS CLASS'
    : 'BELOW THE CLASS';
}

/**
 * One offer of a slot's chain, drawn from the slot's seed and its place in the chain.
 * @param slot the offer slot
 * @param key the offer's place in the chain
 * @param save the save (difficulty and rep)
 * @param now the game clock now
 * @returns the version
 */
export function streetVersionOf(slot: number, key: number, save: StorySave, now: ClockNow):
StreetVersion {
  const random = seededRandom((Math.imul(slot + 1, 0x9e3779b1) ^ Math.imul(key + 7, 0x85ebca6b))
    >>> 0);
  const mood = STREET_MOODS[Math.floor(random() * STREET_MOODS.length)];
  const length = lengthKm(random, save.rep);
  const rivals = RIVALS_MIN + Math.floor(random() ** 1.6 * (RIVALS_MAX - RIVALS_MIN + 1));
  const field = rivals + 1, kindPick = random();
  const paidKind: PaidKind = kindPick < 0.35 ? 'top3' : kindPick < 0.7 ? 'half' : 'all';
  const paidPlaces = placesOf(paidKind, field);
  const traffic = Math.round(random() * 8) / 10, litter = Math.round(random() * 10) / 10;
  const road = ROADS[Math.floor(random() * ROADS.length)];
  const open = SCENERY_REP.filter(([, need]) => save.rep >= need);
  const scenery = open[Math.floor(random() * open.length)][0];
  const specClass = drawSpec(random, save, key);
  const spread = 0.9 + 0.2 * random(), feeShare = FEE_LOW + (FEE_HIGH - FEE_LOW) * random();
  const prize = Math.round((PRIZE_FLAT + PRIZE_PER_KM * length) * (1 + FIELD_PAY * (rivals
    - RIVALS_MIN)) * (now.isNight ? 1 + NIGHT_PAY : 1) * DIFF_PAY[save.diff]
    * (1 + Math.max(0, save.rep) / REP_PER_BASE) * spread
    / MONEY_ROUND) * MONEY_ROUND;
  const diff = Math.max(0, DIFFS.indexOf(save.diff));
  const skill = streetTune(diff, save.rep).skill;
  const hardness = Math.min(1, (rivals - RIVALS_MIN) / (RIVALS_MAX - RIVALS_MIN) * 0.5
    + traffic / 0.8 * 0.25 + (now.isNight ? 0.25 : 0));
  const repLadder = Array.from({ length: field }, (unused, i) => repAt(i + 1, field, hardness));
  return { isFirst: false, day: slot, name: mood.name.slice(0, NAME_MAX), mood: mood.mood,
    finishCode: 'km' + length, km: length, road, scenery, traffic, litter,
    isNight: now.isNight, hour: now.hour, style: '', pay: prize, rep: repLadder[0],
    street: true, key, slot, rivals, paidKind, paidPlaces, ladder: ladderOf(prize, paidPlaces),
    fee: Math.max(FEE_MIN, Math.round(prize * feeShare / MONEY_ROUND) * MONEY_ROUND),
    tier: tierOf(skill), spec: specClass ? classLabel(specClass) : '',
    specIndex: specClass ? CAR_CLASSES.indexOf(specClass) : -1, skill, repLadder };
}

/**
 * The offers standing now: the first OFFERS of the slot's chain not yet finished in it.
 * @param slot the offer slot now
 * @param save the save
 * @param now the game clock now
 * @returns up to OFFERS versions
 */
export function streetOffers(slot: number, save: StorySave, now: ClockNow): StreetVersion[] {
  const done = stateAt(save, slot).done, out: StreetVersion[] = [];
  for (let key = 0; out.length < OFFERS; key++) {
    if (!done.includes(key)) out.push(streetVersionOf(slot, key, save, now));
  }
  return out;
}

/**
 * Takes the entry fee (a BARCLUNKS line) once per offer: an offer already paid for is free to
 * enter again until its slot ends.
 * @param save the save, changed in place
 * @param version the offer
 * @returns the race may start (fee paid now or before)
 */
export function takeFee(save: StorySave, version: StreetVersion): boolean {
  const state = stateAt(save, version.slot);
  if (state.paid.includes(version.key)) return true;
  if (save.money < version.fee) return false;
  moveMoney(save, `Street race fee - ${version.name}`, -version.fee);
  save.street = { ...state, paid: [...state.paid, version.key].slice(-40) };
  return true;
}

/**
 * Pays a finished street race by the place: the prize of that place (less a loan's share), a BANK
 * line, the rep by place (never taking rep below 0), the offer used up.
 * @param save the save, changed in place
 * @param version the race
 * @param place the place you finished in, 1-based
 * @returns what was paid and the rep change
 */
export function payStreet(save: StorySave, version: StreetVersion, place: number): RunPay {
  const prize = place >= 1 ? version.ladder[place - 1] ?? 0 : 0;
  const kept = payFromPrize(save, prize);
  if (prize > 0) addPayment(save, `Street race - ${version.name}`, prize);
  save.money += kept;
  const rep = version.repLadder[Math.max(0, Math.min(version.repLadder.length, place) - 1)] ?? 0;
  save.rep = Math.max(0, save.rep + rep);
  const state = stateAt(save, version.slot);
  save.street = { ...state, done: [...state.done, version.key].slice(-40) };
  return { paid: kept, loanShare: prize - kept, rep };
}
