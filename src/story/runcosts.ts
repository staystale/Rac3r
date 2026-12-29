// story/runcosts.ts - WHAT A STORY RUN COSTS (?storycosts; owner 12-22): the ledger a run keeps
// (its repair bill, its fines, how it ended), the settlement the RESULTS screen shows (PAID,
// REPAIRS, FINES, REP) and ACCEPT, which moves the money: the pay in, the bill and fines out as
// BANK lines, the car whole. What cannot be paid stays on the car as OUTSTANDING repairs and locks
// that car (not the others) until the garage's REPAIR pays it. RETRY just drops the ledger. Money
// never goes below zero. No DOM: node tests it (tools/storysavecheck.mjs).
import { FIX } from '../core/fixes.ts';
import { careerPoint } from './repscale.ts';
import { moveRep, repAfter } from './repfloor.ts';
import { noteFirstTried } from './loanopen.ts';
import { sharesOfPrize, moveMoney } from './bank.ts';
import { payRun } from './highwayrun.ts';
import { bonusOf } from './hwbonus.ts';
import { isStreet, payStreet } from './streetrace.ts';
import { isEvent, payEvent, planRound, pointsOf, standingOf } from './eventrun.ts';
import { noFacts } from './diamond.ts';
import type { RoundFacts } from './diamond.ts';
import { EVENTS } from './events.ts';
import { isChallengeId, liveChallenge, moneyOfChallenge, noteChallenge, payChallenge }
  from './challenge.ts';
import type { ChallengeDef } from './challenge.ts';
import { isTrackDay } from './trackday.ts';
import type { StoryEvent } from './events.ts';
import type { EventVersion } from './eventrun.ts';
import { addTickets } from './tickets.ts';
import { hurtOf, mostHurt, repairCost } from './repairbill.ts';
import type { DamageRead } from './repairbill.ts';
import { lookOf, packLook, unpackLook, worseLook } from './hurtlook.ts';
import type { HurtLook, LookRead } from './hurtlook.ts';
import type { HighwayVersion } from './highwayrun.ts';
import type { OwnedCar, StorySave } from './save.ts';
import { applyRun, sponsorLines } from './dealpay.ts';
import { factsOfRun } from './dealfacts.ts';
import { storyDay } from './storyday.ts';
import { brandShort } from './dealwords.ts';

// rep lost for a bust at 1, 2 and 3 stars
export const BUST_REP = [3, 6, 10];
// £ a bust's fine at 1, 2 and 3 stars
export const BUST_FINE = [500, 1000, 2000];
// ?repladder: the share of it a career with no rep pays, rising evenly to all of it at this career
// point: dear from the first run, but the first loan covers the worst bust and a wrecked banger
const BUST_START_SHARE = 0.6;
const BUST_FULL_POINT = 100;
const BUST_ROUND = 50;
// the most fines a ledger lists (a long run past a gantry a second time adds to the last one)
const FINES_LISTED = 40;

/**
 * What a bust costs a Story career.
 * @param stars the heat when caught, 1-3
 * @param rep the player's rep
 * @returns pounds
 */
export function bustFineAt(stars: number, rep: number): number {
  const full = BUST_FINE[Math.max(1, Math.min(3, stars)) - 1];
  if (!FIX.repladder) return full;
  const part = Math.min(1, Math.max(0, careerPoint(rep)) / BUST_FULL_POINT);
  const share = BUST_START_SHARE + (1 - BUST_START_SHARE) * part;
  return Math.round(full * share / BUST_ROUND) * BUST_ROUND;
}

/** The mark in save.done that the police have let this career off once (?firstrun). */
export const LET_OFF_ID = 'cop-letoff';

/**
 * The first time a career is ever caught, the police let it off with a warning: marks it used.
 * @param save the save, changed in place
 * @returns true the once: no fine, no rep lost, the run goes on
 */
export function takeLetOff(save: StorySave): boolean {
  if (!FIX.firstrun || save.done.includes(LET_OFF_ID)) return false;
  save.done.push(LET_OFF_ID);
  return true;
}

/** How a run ended: over the line, busted, or crashed out (the clock or the getaway). */
export type RunEnd = 'finish' | 'busted' | 'crashout';

/**
 * How a flow's ending counts: over the line is a finish; in a street race, leading so far that the
 * rest are left behind ("you got away", first place) is a win too; anything else is a crash-out.
 * @param why the highway flow's ending ('finish', 'time', 'away')
 * @param place your place at the end, 1-based
 * @param isStreetRace the run is a street race
 * @returns the run's end
 */
export function endOf(why: string | undefined, place: number, isStreetRace: boolean): RunEnd {
  return why === 'finish' || (isStreetRace && why === 'away' && place === 1) ? 'finish'
    : 'crashout';
}

/** One fine, as its card said it: what it was and the pounds. */
export interface Fine {
  kind: 'camera' | 'bust'; what: string; amount: number; stars?: number;
  mph?: number; why?: string[];   // ?ticketlog: a camera's speed, a bust's offences
}

/** What a run has cost so far: the repair bill, the parts hurt, the fines, the stars of a bust. */
export interface RunLedger {
  repairs: number; hurt: number[]; fines: Fine[]; stars: number;
  look: HurtLook | null;   // ?damagelook: the worst of each corner so far, as it looked
  mends: number[];   // what the repairs are made of: the cost at each reset and at the end
  place: number;   // a street race's finishing place, 1-based (0: none)
  // a championship round: each rival's place by driver slot (0: did not finish)
  rivalPlaces: number[];
  raceS: number;   // a championship round: your time with penalties, s (0 = none)
  timeS: number;   // ?hwbonus: the finish time from the green, seconds (0: not timed)
  // a championship round: the diamond's facts (story/diamond.ts)
  facts: RoundFacts;
  tickets: string[];   // ?ticketlog: the fines' tickets, in the order given (story/tickets.ts)
}

/** @returns a ledger with nothing on it */
export const newLedger = (): RunLedger => ({ repairs: 0, mends: [],
  hurt: [0, 0, 0, 0], fines: [], stars: 0, look: null,
  place: 0, rivalPlaces: [], raceS: 0, timeS: 0, facts: noFacts(),
  tickets: [] });

/**
 * Adds the damage the car has now to the bill (called at each reset, which mends it, and at the
 * end): what is hurt now, priced at the car's levels.
 * @param ledger the run's ledger, changed in place
 * @param car the owned car out
 * @param damage the car's damage fields
 */
export function noteDamage(ledger: RunLedger, car: OwnedCar,
  damage: DamageRead & LookRead): void {
  const hurt = hurtOf(damage);
  const cost = repairCost(car.carId, car.levels, hurt);
  ledger.repairs += cost;
  if (cost > 0) ledger.mends.push(cost);
  ledger.hurt = mostHurt(ledger.hurt, hurt);
  if (FIX.damagelook) ledger.look = worseLook(ledger.look, lookOf(damage));
}

/**
 * Adds a fine to a full list without mixing kinds: it goes into the last line of its own kind; when
 * there is none (all lines are the other kind) it takes the last line's place and the sum that
 * line held moves to the line before it, so each line still says what it is and no pound is lost.
 * @param fines the full list, changed in place
 * @param fine the fine
 */
function foldFine(fines: Fine[], fine: Fine): void {
  let sameKind = fines.length - 1;
  while (sameKind >= 0 && fines[sameKind].kind !== fine.kind) sameKind--;
  if (sameKind >= 0) {
    fines[sameKind].amount += fine.amount;
    return;
  }
  const last = fines.length - 1;
  fines[last - 1].amount += fines[last].amount;
  fines[last] = fine;
}

/**
 * Writes a fine on the ledger.
 * @param ledger the run's ledger, changed in place
 * @param fine the fine
 */
export function noteFine(ledger: RunLedger, fine: Fine): void {
  if (ledger.fines.length < FINES_LISTED) ledger.fines.push(fine);
  else foldFine(ledger.fines, fine);
  if (fine.kind === 'bust') ledger.stars = Math.max(fine.stars ?? 1, ledger.stars);
}

/** What the results show and ACCEPT does: every figure in pounds. */
export interface Settlement {
  end: RunEnd; pay: number; loanShare: number; mortgageShare: number; rep: number;
  // ?hwbonus: the time bonus (already inside pay), the finish time and the target; 0 when none
  bonus: number; timeS: number; targetS: number;
  repairs: number; fines: Fine[];
  mends: number[];   // what the repairs are made of: the cost at each reset and at the end
  fineTotal: number;
  owed: number;   // what cannot be paid: the car is locked for it (0: it is paid)
  after: number;   // the money left once it is paid (or the money kept when it cannot be)
  series?: Series;   // a championship round: the series' own lines
  // ?deals: what the sponsors' deals paid on top of the prize (PAID is the prize alone) and
  // what the cap took off
  sponsors?: { brand: string; amount: number }[];
  sponsorCut?: number;
}

/** A championship round's lines: the series bonus, the points and the standing. */
export interface Series {
  round: number; rounds: number; season: number; place: number; points: number;
  total: number; rank: number; bonus: number;
  // the results table's points by place in this round (index 1 = the winner): this round's, and
  // the season's with them
  roundPts: number[]; seasonPts: number[];
}

/**
 * ?hwbonus: a finished solo highway run's time, target and bonus (zeros for anything else).
 * @param version the run
 * @param ledger the ledger
 * @param end how it ended
 * @param prize the run's pay, pounds
 * @returns the bonus, the finish time and the target
 */
function timingOf(version: HighwayVersion, ledger: RunLedger, end: RunEnd, prize: number):
{ bonus: number; timeS: number; targetS: number } {
  const targetS = !isStreet(version) && end === 'finish' ? version.target ?? 0 : 0;
  return { bonus: bonusOf(prize, ledger.timeS, targetS), timeS: targetS ? ledger.timeS : 0,
    targetS };
}

/**
 * The rep a run really moves: a loss stops at a rep of 0 (?repfloor: story/repfloor.ts).
 * @param save the save
 * @param rep the rep the run gives (minus: takes)
 * @returns the rep it moves (?ticketlog and ?repfloor off: as asked)
 */
const repMoved = (save: StorySave, rep: number): number => (FIX.ticketlog
  || FIX.repfloor ? repAfter(save.rep, rep) - save.rep : rep);

/**
 * The settlement of a run, worked out and nothing changed.
 * @param save the save
 * @param version the run
 * @param ledger the ledger
 * @param end how it ended
 * @returns the settlement
 */
export function settlementOf(save: StorySave, version: HighwayVersion, ledger: RunLedger,
  end: RunEnd, car?: OwnedCar): Settlement {
  const base = prizeSettlement(save, version, ledger, end);
  if (!FIX.deals || !save.deals || end !== 'finish') return base;
  const { lines, cut } = sponsorLines(save, factsOfRun(version, ledger, end, car, save.rep));
  if (!lines.length) return base;
  // (the sponsors' money is its own bank lines, not a prize: no loan share is taken from it)
  const sum = lines.reduce((total, line) => total + line.amount, 0);
  const money = base.after + (base.owed ? 0 : base.repairs + base.fineTotal) + sum;
  const cost = base.repairs + base.fineTotal, owed = cost > money ? cost : 0;
  return { ...base, sponsors: lines.map((line) => ({ brand: brandShort(line.brand)
      + (line.isBonus ? ' SIGNING BONUS' : ''), amount: line.amount })),
    sponsorCut: cut, owed, after: owed ? money : money - cost };
}

/** The settlement of the prize alone (what a run paid before the deals). */
function prizeSettlement(save: StorySave, version: HighwayVersion, ledger: RunLedger,
  end: RunEnd): Settlement {
  if (isEvent(version)) return eventSettlement(save, version, ledger, end);
  const street = isStreet(version) ? version : null;
  const prize = street ? street.ladder[ledger.place - 1] ?? 0 : version.pay;
  const timing = timingOf(version, ledger, end, prize);
  const bonus = timing.bonus;
  const pay = end === 'finish' ? prize + bonus : 0;
  const { loan: loanShare, mortgage: mortgageShare } = sharesOfPrize(save, pay);
  const winRep = street ? street.repLadder[Math.min(street.repLadder.length, ledger.place) - 1]
    ?? 0 : version.rep;
  // (a street race the rivals got away from you in is a last place: no pay, the last place's rep)
  const lastRep = street && ledger.place > 0 ? street.repLadder[street.repLadder.length - 1] : 0;
  const rep = end === 'finish' ? winRep : end === 'busted'
    ? -BUST_REP[Math.min(3, Math.max(1, ledger.stars)) - 1] : lastRep;
  const fineTotal = ledger.fines.reduce((sum, fine) => sum + fine.amount, 0);
  const money = save.money + pay - loanShare - mortgageShare;
  const cost = ledger.repairs + fineTotal, owed = cost > money ? cost : 0;
  return { end, pay, loanShare, mortgageShare, rep: repMoved(save, rep), ...timing,
    repairs: ledger.repairs, mends: ledger.mends, fines: ledger.fines, fineTotal,
    owed, after: owed ? money : money - cost };
}

/**
 * What a challenge pays for a place, as a round's plan.
 * @param save the save
 * @param def the challenge
 * @param place your place, 1-based; 0 = did not finish
 * @returns the prize and the rep
 */
function challengePlan(save: StorySave, def: ChallengeDef, place: number):
{ prize: number; bonus: number; rep: number } {
  const money = moneyOfChallenge(save, def);
  return { prize: place === 1 ? money.prize : 0, bonus: 0,
    rep: place === 1 ? money.rep : money.lossRep };
}

/**
 * A championship round's settlement: its prize and bonus, its rep, and the series lines.
 * @param save the save
 * @param version the round
 * @param ledger the ledger
 * @param end how it ended
 * @returns the settlement
 */
function eventSettlement(save: StorySave, version: EventVersion, ledger: RunLedger,
  end: RunEnd): Settlement {
  const live = isChallengeId(version.eventId) ? liveChallenge(version.eventId) : undefined;
  const event = live?.event ?? EVENTS.find((each) => each.id === version.eventId);
  const plan = live ? challengePlan(save, live.def, ledger.place)
    : event ? planRound(save, event, version.round, ledger.place) : null;
  const pay = end === 'finish' && plan ? plan.prize + plan.bonus : 0;
  const { loan: loanShare, mortgage: mortgageShare } = sharesOfPrize(save, pay);
  const fineTotal = ledger.fines.reduce((sum, fine) => sum + fine.amount, 0);
  const money = save.money + pay - loanShare - mortgageShare;
  const cost = ledger.repairs + fineTotal, owed = cost > money ? cost : 0;
  const series = event && plan && !live ? seriesLines(save, event, version, ledger) : undefined;
  const rep = end === 'finish' && plan ? plan.rep : 0;
  return { end, pay, loanShare, mortgageShare, rep, bonus: 0,
    timeS: 0, targetS: 0, repairs: ledger.repairs, mends: ledger.mends, fines: ledger.fines,
    fineTotal, owed, after: owed ? money : money - cost, series };
}

/**
 * The series lines of a round before it is paid: this round's points and the standing with them.
 * @param save the save
 * @param event the event
 * @param version the round
 * @param ledger the ledger (the places)
 * @returns the lines
 */
function seriesLines(save: StorySave, event: StoryEvent, version: EventVersion,
  ledger: RunLedger): Series {
  // (the round is paid on a copy of the save, so the standing is exactly what ACCEPT will give)
  const copy = structuredClone(save), plan = planRound(save, event, version.round, ledger.place);
  const paid = payEvent(copy, event, version.round, ledger.place, ledger.rivalPlaces,
    ledger.raceS, ledger.facts);
  const record = copy.events![event.id], after = standingOf(record, event);
  const roundPts: number[] = [], seasonPts: number[] = [];
  const write = (place: number, season: number) => {
    if (place < 1) return;
    roundPts[place] = pointsOf(place, event.rivals + 1);
    seasonPts[place] = season;
  };
  write(ledger.place, after.points);
  ledger.rivalPlaces.forEach((place, slot) => write(place, record.rv[slot] ?? 0));
  return { round: version.round + 1, rounds: version.rounds, season: plan.season,
    place: ledger.place, points: paid.points, total: after.points, rank: after.rank,
    bonus: paid.bonus, roundPts, seasonPts };
}

/**
 * Pays one line out of the bank, when there is anything to pay.
 * @param save the save, changed in place
 * @param what the words
 * @param amount pounds (positive: it goes out)
 */
function payOut(save: StorySave, what: string, amount: number): void {
  if (amount > 0) moveMoney(save, what, -amount);
}

/**
 * ACCEPT: the pay in (a finished run only: it is used up), the rep, then the fines and the repairs
 * out as BANK lines; when the money cannot cover them none is taken and the car keeps the sum as
 * OUTSTANDING repairs (locked).
 * @param save the save, changed in place
 * @param version the run
 * @param ledger the ledger
 * @param car the owned car out (its owed sum and hurt parts are set here)
 * @param end how it ended
 * @returns the settlement as it was paid
 */
export function acceptRun(save: StorySave, version: HighwayVersion, ledger: RunLedger,
  car: OwnedCar | undefined, end: RunEnd): Settlement {
  const settled = settlementOf(save, version, ledger, end, car);
  const repThen = save.rep;
  if (version.isFirst) noteFirstTried(save);
  // (the fines are charged now, paid or owed on the car: their tickets are kept)
  if (ledger.tickets.length) save.tickets = addTickets(save.tickets, ledger.tickets);
  if (end === 'finish') {
    if (isEvent(version)) acceptRound(save, version, ledger);
    else if (isStreet(version)) {
      payStreet(save, version, ledger.place);
      if (version.challenge) noteChallenge(save, version.challenge, ledger.place);
    }
    else if (!isTrackDay(version)) payRun(save, version, ledger.timeS);
  }
  else moveRep(save, settled.rep);
  // (every deal reports here: the sponsors' lines are paid, the km and events counted, a broken
  // deal ended; nothing happens without ?deals or a deal)
  if (FIX.deals) applyRun(save, factsOfRun(version, ledger, end, car, repThen), storyDay());
  if (settled.owed && car) {
    car.owed = (car.owed ?? 0) + settled.owed;
    car.hurt = mostHurt(car.hurt, ledger.hurt);
    if (ledger.look) car.dents = packLook(worseLook(unpackLook(car.dents), ledger.look));
    return settled;
  }
  const cameras = ledger.fines.filter((fine) => fine.kind === 'camera');
  payOut(save, cameras.length > 1 ? 'Speeding fines x' + cameras.length : 'Speeding fine',
    cameras.reduce((sum, fine) => sum + fine.amount, 0));
  for (const fine of ledger.fines.filter((each) => each.kind === 'bust'))
    payOut(save, fine.what, fine.amount);
  payOut(save, 'Repairs', ledger.repairs);
  return settled;
}

/**
 * Pays an accepted championship round.
 * @param save the save, changed in place
 * @param version the round
 * @param ledger the ledger (the places)
 */
function acceptRound(save: StorySave, version: EventVersion, ledger: RunLedger): void {
  const live = isChallengeId(version.eventId) ? liveChallenge(version.eventId) : undefined;
  if (live) {
    payChallenge(save, live.def, ledger.place);
    return;
  }
  const event = EVENTS.find((each) => each.id === version.eventId);
  if (event) {
    payEvent(save, event, version.round, ledger.place, ledger.rivalPlaces, ledger.raceS,
      ledger.facts);
  }
}

/** @returns the car cannot race until its owed repairs are paid */
export const isLocked = (car: OwnedCar | undefined): boolean => !!car && (car.owed ?? 0) > 0;

/**
 * Why the car you would drive cannot go out: no car at all, or one that owes repairs (the one
 * test and the one wording of every row, card and button that needs your own car).
 * @param car the car you would drive (none: you own no car)
 * @returns the reason, or '' when it can go
 */
export function carReasonOf(car: OwnedCar | undefined): string {
  if (!car) return 'NEEDS A CAR';
  return isLocked(car) ? 'CAR DAMAGED' : '';
}

/**
 * The garage's REPAIR: pays what the car owes, when the money covers it.
 * @param save the save, changed in place
 * @param car the owned car
 * @returns it was paid
 */
export function repairOwed(save: StorySave, car: OwnedCar): boolean {
  const owed = car.owed ?? 0;
  if (owed <= 0 || save.money < owed) return false;
  moveMoney(save, 'Repairs - outstanding', -owed);
  delete car.owed;
  delete car.hurt;
  delete car.dents;
  return true;
}
