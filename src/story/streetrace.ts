// story/streetrace.ts - STORY STREET RACES (?streetraces; owner 12-23; docs/specs/
// story-street-races.md): you against 3-20 rivals on the highway, an ENTRY FEE paid once, prizes
// by place down to a declared last paid place, rep by place. The offers, their refresh are
// the highway runs' (story/highwayrun.ts: OFFER_SLOTS, OFFER_WINDOW_MS); an
// offer you finish is replaced at once, and quitting one keeps it till it times out.
// Every number and name here is a PROPOSAL for the owner. No DOM: node tests it
// (tools/storysavecheck.mjs).
import { addPayment, moveMoney, payFromPrize, sharesOfPrize } from './bank.ts';
import { DIFF_PAY, STREET_SLOTS, NAME_MAX, codeOf, offerTiming, pickLength, pickRoadScenery,
  gentleOf }
  from './highwayrun.ts';
import { seededRandom } from './storyday.ts';
import { tuneOf } from '../ai/tune.ts';
import { areDrunksOut } from '../ai/trafficLife.ts';
import { FIX } from '../core/fixes.ts';
import { rampTune, fieldWords, tuneAtClimb } from './careerramp.ts';
import { fieldStepAt } from './fieldblend.ts';
import { streetRangeAt, streetWinAt } from './streetclimb.ts';
import { payoutOf } from './payout.ts';
import { gateRepOf, isClassOpen } from './eventladder.ts';
import { careerPoint, streetRep } from './repscale.ts';
import { balanceRep, moveRep } from './repfloor.ts';
import { CAR_CLASSES, classLabel, racingClassOf } from '../carclass.ts';
import type { CarClass } from '../carclass.ts';
import type { AiTune } from '../ai/tune.ts';
import type { ClockNow, HighwayVersion, LengthRow, RunPay } from './highwayrun.ts';
import type { CarLevels } from '../carlevels.ts';
import type { AiUp } from '../game/aiupgrades.ts';
import { carOfModel } from './save.ts';
import type { StoryDiff, StorySave } from './save.ts';

// the offers finished or paid kept in the save
const STATE_KEPT = 12;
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
// km: the lengths by rep, [from, until, weight of each km] (the owner's rule: mostly 3-6 km to
// start; the longer ones come with rep, and stay the fewer)
export const STREET_LENGTHS: LengthRow[] = [
  { rep: 0, spans: [[2, 2, 1], [3, 6, 6], [7, 8, 0.6]] },
  { rep: 400, spans: [[2, 2, 1], [3, 6, 6], [7, 10, 2.5]] },
  { rep: 800, spans: [[2, 2, 1], [3, 6, 6], [7, 10, 4], [11, 12, 1], [13, 16, 0.4]] },
];
// the entry fee's share of the winner's prize, by version (10-15 %), at least this many pounds
const FEE_LOW = 0.1, FEE_HIGH = 0.15, FEE_MIN = 10;
// the share of the winner's prize the last PAID place gets ("very little", owner 12-23)
const LAST_PAID_SHARE = 0.08;
// ?elusive: the pay of a race that is on for at most this many game hours, times this (proposals)
const SHORT_HOURS_PAY: [number, number][] = [[1, 2], [6, 1.25]];
// pounds: prizes and fees round to this
const MONEY_ROUND = 5;
// the shares of offers whose class is one of a car you own's, any class, or open (owner 12-23:
// mostly a class, there should usually be something you can enter)
const OWNED_SHARE = 0.6, OPEN_SHARE = 0.12;
// the field the street curve's prize is the typical win of (cars, you included)
const TYPICAL_FIELD = 10;
// the share of that field's event prize a street win has always been on average (length, field
// and mood move it each way): the curve is the MEDIAN street win
const TYPICAL_SHARE = 0.96;

/** A street race's character: its name and mood, and for one named after a time of day the hours
 * it is offered, [from, until] (past midnight when from is the later). */
export interface StreetMood { name: string; mood: string; style?: string; hours?: [number, number];
  elusive?: boolean;   // ?elusive: always on in its hours, never dealt (story/elusive.ts)
}

// the names offered, in a chain by the slot's seed; short for the bank line "Street race - NAME"
export const STREET_MOODS: StreetMood[] = [
  { name: 'DOCKSIDE DASH', mood: 'LAST ONE HOME BUYS THE CHIPS' },
  { name: 'TAXI RANK RUMBLE', mood: 'THE FARE CAN WAIT', style: 'Dsudden' },
  { name: 'SUNDAY SPEEDERS', mood: 'CHURCH IS OUT, ENGINES ARE ON', style: 'Dfast',
    hours: [9, 18] },
  { name: 'THE CHIP SHOP RUN', mood: 'WINNER ORDERS FIRST' },
  { name: 'BYPASS BOYS', mood: 'THE ONLY ROAD WITHOUT A ROUNDABOUT', style: 'Dfast' },
  { name: 'RETAIL PARK RACE', mood: 'ALL THE CAR PARKS ARE EMPTY' },
  { name: 'NIGHT SHIFT SHOWDOWN', mood: 'NOBODY ELSE IS AWAKE', style: 'Ddrift',
    hours: [22, 5] },
  { name: 'BOOT SALE BLAST', mood: 'EVERYTHING MUST GO, FAST', style: 'Mvan' },
  { name: 'ESTATE AGENTS CUP', mood: 'LOCATION, LOCATION, ACCELERATION', style: 'Dfast' },
  { name: 'THE LATE LATE RACE', mood: 'ONE MORE BEFORE LAST ORDERS', style: 'Ddrift',
    hours: [21, 2] },
  { name: 'SCRAPYARD SPRINT', mood: 'BRING THE ONE YOU CAN AFFORD TO LOSE' },
  { name: 'LAY-BY LEGENDS', mood: 'MEET WHERE THE BURGER VAN IS' },
  { name: 'ROUNDABOUT RIOT', mood: 'FIRST EXIT, ALWAYS', style: 'Dsudden' },
  { name: 'GARAGE FORECOURT', mood: 'ONLY THE BRAVE FILL UP' },
  { name: 'COMMUTER CUP', mood: 'THE BOSS WILL UNDERSTAND', style: 'Dfast', hours: [6, 19] },
  { name: 'PUB CAR PARK DUEL', mood: 'ORANGE JUICE ONLY, HONEST', style: 'Ddrift' },
  { name: 'CORNER SHOP CHASE', mood: 'LAST ONE THERE PAYS FOR THE MILK' },
  { name: 'LEARNER NIGHTMARE', mood: 'NO L PLATES ALLOWED', style: 'Dfast' },
  { name: 'THE DUAL DERBY', mood: 'TWO LANES, ONE WINNER' },
  { name: 'WET WEDNESDAY', mood: 'THE ROAD IS A LITTLE SHINY', style: 'Dslow' },
  { name: 'ESTUARY ESCAPE', mood: 'THE BRIDGE IS THE FINISH' },
  { name: 'CAR BOOT CLASSIC', mood: 'ENTRY IS A FIVER AND A DREAM', style: 'Dslow' },
  { name: 'MIDNIGHT MEETUP', mood: 'FOLLOW THE ONE WITH THE EXHAUST', style: 'Mquick+Dfast',
    hours: [23.75, 0.25], elusive: true },
  { name: 'PORTSIDE PRIZE', mood: 'CONTAINERS AS FAR AS YOU CAN SEE', style: 'Mrig' },
  { name: 'BARGAIN BASEMENT', mood: 'CHEAP CARS, DEAR PRIDE' },
  { name: 'THE LOCAL HEROES', mood: 'EVERYONE KNOWS EVERYONE' },
  { name: 'FISH AND CHIP CUP', mood: 'SALT, VINEGAR, THROTTLE' },
  { name: 'FACTORY GATE GP', mood: 'THE SHIFT ENDED FIVE MINUTES AGO', style: 'Dfast' },
  { name: 'BUS LANE BANDITS', mood: 'KEEP LEFT, GO FASTER', style: 'Mbus' },
  { name: 'HIGH STREET HUSTLE', mood: 'WINNER GETS BRAGGING RIGHTS' },
];

/** How the paid places are declared. */
export type PaidKind = 'top3' | 'half' | 'all';

/** One street race on offer: the highway version's fields, and the race's own. */
export interface StreetVersion extends HighwayVersion {
  street: true;
  rivals: number;   // the cars against you
  paidKind: PaidKind; paidPlaces: number;   // declared before the start
  ladder: number[];   // pounds by place, for the paid places
  fee: number;   // the entry fee, pounds (paid once)
  tier: string;   // ROOKIES / LOCALS / HOT SHOTS / HARD MEN
  spec: string;   // the class a car must be in to enter (its label), or '' for an OPEN race
  specIndex: number;   // that class's place in the class table (-1: open)
  skill: number;   // the rivals' SKILL dial (ai/tune.ts)
  rampRep: number;   // the rep its field and pay were dealt at (?careerramp)
  tune?: AiTune;   // ?careerramp: the field's dials, the career ramp's
  repLadder: number[];   // rep by place, for every place of the field
  elusive?: boolean;   // ?elusive: a short-lived race (story/elusive.ts)
  upgraded?: AiUp;   // the rivals' upgrades
  challenge?: string;   // ?challenges: the challenge's save key (story/challenge.ts)
}

/**
 * @param version any Story run's version
 * @returns it is a street race
 */
export const isStreet = (version: HighwayVersion): version is StreetVersion =>
  (version as StreetVersion).street === true;

/** What the save keeps of the street races: the offers finished and paid, by key. */
export interface StreetState { done: number[]; paid: number[]; dealt?: number[] }

/** @returns the save's street record, empty when it has none */
export const stateOf = (save: StorySave): StreetState => save.street ?? { done: [], paid: [] };

/**
 * The rep an offer's field was dealt at: the rep it was entered at (kept, so a race you paid for
 * keeps its field as your rep rises), else your rep now.
 * @param save the save
 * @param key the offer's key
 * @returns rep
 */
export function rampRepOf(save: StorySave, key: number): number {
  const dealt = stateOf(save).dealt ?? [];
  for (let index = 0; index + 1 < dealt.length; index += 2) {
    if (dealt[index] === key) return dealt[index + 1];
  }
  return balanceRep(save.rep);
}

/**
 * ?careerramp: an offer's field, words and pay from the career ramp and the shared payout rule.
 * @param save the save
 * @param key the offer's key
 * @param diff the difficulty, 0..4
 * @param rivals the cars against you
 * @param bonus the pay is multiplied by this
 * @returns the fields it changes
 */
function rampPart(save: StorySave, key: number, diff: number, rivals: number, bonus: number) {
  const rampRep = rampRepOf(save, key), climb = FIX.streetclimb
    ? streetRangeAt(rampRep, fieldStepAt(rampRep)) : null;
  const tune = climb ? tuneAtClimb(diff, climb.centre, key) : rampTune(diff, rampRep, key);
  const words = fieldWords(diff, tune, rivals, key), pay = payoutOf(rampRep, rivals + 1);
  // (?streetclimb: the same ladder, its size the street curve's: the events' pay does not move)
  const typical = payoutOf(rampRep, TYPICAL_FIELD).ladder[0] * TYPICAL_SHARE;
  const times = (climb ? streetWinAt(rampRep) / typical : 1) * bonus;
  const ladder = times === 1 ? pay.ladder
    : pay.ladder.map((prize) => Math.round(prize * times / MONEY_ROUND) * MONEY_ROUND);
  return { rampRep, tune, skill: tune.skill, tier: words.skill + ' · ' + words.style,
    paidPlaces: pay.paid, paidKind: (pay.paid >= rivals + 1 ? 'all' : 'half') as PaidKind,
    ladder, pay: ladder[0] };
}

/**
 * A race whose rivals are more aggressive than its deal, its words to match.
 * @param version the race
 * @param more added to the aggression dial
 * @param diff the save's difficulty
 * @returns the race
 */
export function rougher(version: StreetVersion, more: number, diff: StoryDiff):
StreetVersion {
  if (!version.tune) return version;
  const tune = { ...version.tune, aggression: Math.min(1, version.tune.aggression + more) };
  const words = fieldWords(Math.max(0, DIFFS.indexOf(diff)), tune, version.rivals, version.key);
  return { ...version, tune, tier: version.tier.split(' · ')[0] + ' · ' + words.style };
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
  const base = tuneOf(diff), rise = Math.min(Math.max(careerPoint(rep), 0), 1000) / 1000;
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
 * The class an offer is limited to: every third offer is the class of the car at home, the rest
 * mostly one of a car you own's, sometimes any class, sometimes open (none).
 * @param random the seeded source
 * @param save the save (its cars)
 * @param key the offer's place in the chain
 * @returns the class, or null for an open race
 */
function drawSpec(random: () => number, save: StorySave, key: number): CarClass | null {
  // (?storyevents: only the classes your rep has opened on the unlock ladder, eventladder.ts)
  const isOpen = (carClass: CarClass | undefined): carClass is CarClass => !!carClass
    && (!FIX.storyevents || isClassOpen(carClass, gateRepOf(save)));
  const mine = [...new Set(save.owned.map((car) => racingClassOf(car.carId, car.levels))
    .filter(isOpen))];
  const roll = random(), pick = random(), other = random();
  const owned = () => mine[Math.floor(pick * mine.length)];
  // (the first of every three suits the car at home - the model the Story garage stands there)
  const home = (save.pick ? carOfModel(save, save.pick) : undefined) ?? save.owned[0];
  const homeClass = home ? racingClassOf(home.carId, home.levels) : undefined;
  if (home && key % 3 === 0 && (!FIX.storyevents || isOpen(homeClass))) {
    return homeClass ?? owned();
  }
  if (roll >= 1 - OPEN_SHARE) return null;
  const any = FIX.storyevents ? CAR_CLASSES.filter(isOpen) : CAR_CLASSES;
  return mine.length && roll < OWNED_SHARE ? owned() : any[Math.floor(other * any.length)];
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
 * Whether an hour is inside a stretch of the day.
 * @param hour 0-24
 * @param hours [from, until], past midnight when from is the later
 * @returns true inside it
 */
const isWithin = (hour: number, [from, until]: [number, number]): boolean => (from <= until
  ? hour >= from && hour < until : hour >= from || hour < until);

/**
 * The hours a stretch of the day has left.
 * @param hour 0-24
 * @param hours [from, until]
 * @returns hours until it ends, 0 outside it
 */
export const hoursLeft = (hour: number, hours: [number, number]): number =>
  (isWithin(hour, hours) ? (hours[1] - hour + 24) % 24 : 0);

/**
 * ?elusive: what a race's pay is multiplied by - the shorter its hours the more (owner 12-25).
 * @param mood the race's character
 * @returns the factor (1 for a race that is on all day)
 */
export function bonusOf(mood: StreetMood): number {
  if (!FIX.elusive || !mood.hours) return 1;
  const long = (mood.hours[1] - mood.hours[0] + 24) % 24;
  return SHORT_HOURS_PAY.find(([most]) => long <= most)?.[1] ?? 1;
}

/**
 * The race's character: the one drawn, or the next in the list that suits the hour (its own hours;
 * no drunk drivers in the hours that have none: ai/trafficLife.ts).
 * @param drawn the place drawn in STREET_MOODS
 * @param hour the game clock's hour, 0-24
 * @returns the name and mood
 */
export function moodFrom(drawn: number, hour: number): StreetMood {
  const inTurn = [...STREET_MOODS.slice(drawn), ...STREET_MOODS.slice(0, drawn)];
  return inTurn.find((each) => !(FIX.elusive && each.elusive)
    && (!each.hours || isWithin(hour, each.hours))
    && (each.style !== 'Ddrift' || areDrunksOut(hour))) ?? inTurn[0];
}

/**
 * One slot's race: drawn from the offer's own seed (its key and how many times it was finished).
 * @param nowMs the time, ms since 1970
 * @param slot which slot
 * @param save the save (difficulty, rep, cars)
 * @param now the game clock now
 * @returns the version
 */
export function streetVersionOf(nowMs: number, slot: number, save: StorySave, now: ClockNow):
StreetVersion {
  return offerOf(offerTiming(nowMs, slot), save, now);
}

/**
 * A race drawn from an offer's key.
 * @param offer the offer: its key, when it ends, and its character (none: drawn)
 * @param offer.key the key
 * @param offer.expires ms since 1970
 * @param offer.mood the character
 * @param save the save (difficulty, rep, cars)
 * @param now the game clock now
 * @returns the version
 */
export function offerOf(offer: { key: number; expires: number; mood?: StreetMood },
  save: StorySave, now: ClockNow): StreetVersion {
  const { key, expires } = offer;
  const finished = stateOf(save).done.filter((each) => each === key).length;
  const random = seededRandom((Math.imul(key + 7, 0xc2b2ae35) ^ Math.imul(finished + 1,
    0x85ebca6b)) >>> 0);
  const drawnMood = moodFrom(Math.floor(random() * STREET_MOODS.length), now.hour);
  const mood = offer.mood ?? drawnMood, bonus = bonusOf(mood);
  const length = pickLength(random, save.rep, STREET_LENGTHS);
  const rivals = RIVALS_MIN + Math.floor(random() ** 1.6 * (RIVALS_MAX - RIVALS_MIN + 1));
  const field = rivals + 1, kindPick = random();
  const paidKind: PaidKind = kindPick < 0.35 ? 'top3' : kindPick < 0.7 ? 'half' : 'all';
  const paidPlaces = placesOf(paidKind, field);
  const drawn = { traffic: Math.round(random() * 8) / 10, litter: Math.round(random() * 10) / 10 };
  const { road, scenery, isAhead } = pickRoadScenery(random, save.rep);
  const { traffic, litter } = gentleOf(drawn, isAhead);
  const specClass = drawSpec(random, save, key);
  const spread = 0.9 + 0.2 * random(), feeShare = FEE_LOW + (FEE_HIGH - FEE_LOW) * random();
  const prize = Math.round((PRIZE_FLAT + PRIZE_PER_KM * length) * (1 + FIELD_PAY * (rivals
    - RIVALS_MIN)) * (now.isNight ? 1 + NIGHT_PAY : 1) * DIFF_PAY[save.diff]
    * (1 + Math.max(0, careerPoint(save.rep)) / REP_PER_BASE) * spread * bonus
    / MONEY_ROUND) * MONEY_ROUND;
  const diff = Math.max(0, DIFFS.indexOf(save.diff));
  const skill = streetTune(diff, save.rep).skill;
  const hardness = Math.min(1, (rivals - RIVALS_MIN) / (RIVALS_MAX - RIVALS_MIN) * 0.5
    + traffic / 0.8 * 0.25 + (now.isNight ? 0.25 : 0));
  const repLadder = Array.from({ length: field }, (unused, i) =>
    streetRep(repAt(i + 1, field, hardness)));
  const made: StreetVersion = { isFirst: false, key, expires, name: mood.name.slice(0, NAME_MAX),
    mood: mood.mood,
    finishCode: codeOf(length), km: length, road, scenery, traffic, litter,
    isNight: now.isNight, hour: now.hour, style: mood.style ?? '', pay: prize, rep: repLadder[0],
    street: true, rivals, paidKind, paidPlaces, ladder: ladderOf(prize, paidPlaces),
    fee: Math.max(FEE_MIN, Math.round(prize * feeShare / MONEY_ROUND) * MONEY_ROUND),
    tier: tierOf(skill), spec: specClass ? classLabel(specClass) : '',
    specIndex: specClass ? CAR_CLASSES.indexOf(specClass) : -1, skill, repLadder,
    rampRep: balanceRep(save.rep) };
  if (!FIX.careerramp) return made;
  const ramped = { ...made, ...rampPart(save, key, diff, rivals, bonus) };
  return { ...ramped, fee: Math.max(FEE_MIN, Math.round(ramped.pay * feeShare / MONEY_ROUND)
    * MONEY_ROUND) };
}

/**
 * The offers standing now: one per slot, the soonest to time out first.
 * @param nowMs the time, ms since 1970
 * @param save the save
 * @param now the game clock now
 * @returns STREET_SLOTS versions
 */
export function streetOffers(nowMs: number, save: StorySave, now: ClockNow): StreetVersion[] {
  return Array.from({ length: STREET_SLOTS }, (unused, slot) => streetVersionOf(nowMs, slot, save,
    now)).sort((first, second) => first.expires - second.expires);
}

/**
 * Takes the entry fee (a BARCLUNKS line) once per offer: an offer already paid for is free to
 * enter again until it times out.
 * @param save the save, changed in place
 * @param version the offer
 * @returns the race may start (fee paid now or before)
 */
export function takeFee(save: StorySave, version: StreetVersion): boolean {
  const state = stateOf(save);
  if (state.paid.includes(version.key)) return true;
  if (save.money < version.fee) return false;
  moveMoney(save, `Street race fee - ${version.name}`, -version.fee);
  const dealt = FIX.careerramp ? [...(state.dealt ?? []), version.key, version.rampRep]
    .slice(-STATE_KEPT * 2) : state.dealt;
  save.street = { ...state, paid: [...state.paid, version.key].slice(-STATE_KEPT),
    ...(dealt ? { dealt } : {}) };
  return true;
}

/**
 * Pays a finished street race by the place: the prize of that place (less a loan's share), a BANK
 * line, the rep by place (story/repfloor.ts says how low), the offer used up (the one that
 * takes its place is a new one: its own fee, dealt at your rep now).
 * @param save the save, changed in place
 * @param version the race
 * @param place the place you finished in, 1-based
 * @returns what was paid and the rep change
 */
export function payStreet(save: StorySave, version: StreetVersion, place: number): RunPay {
  const prize = place >= 1 ? version.ladder[place - 1] ?? 0 : 0;
  const shares = sharesOfPrize(save, prize);
  const kept = payFromPrize(save, prize);
  if (prize > 0) addPayment(save, `Street race - ${version.name}`, prize);
  save.money += kept;
  const rep = version.repLadder[Math.max(0, Math.min(version.repLadder.length, place) - 1)] ?? 0;
  moveRep(save, rep);
  const state = stateOf(save);
  const dealt = state.dealt?.filter((unused, index, all) =>
    all[index - index % 2] !== version.key);
  save.street = { ...state, done: [...state.done, version.key].slice(-STATE_KEPT),
    paid: state.paid.filter((key) => key !== version.key), ...(dealt ? { dealt } : {}) };
  return { paid: kept, loanShare: shares.loan, mortgageShare: shares.mortgage, rep };
}
