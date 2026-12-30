// story/eventrun.ts - RUNNING A STORY CHAMPIONSHIP (?storyevents; docs/specs/story-events-table.md
// sections 4 and 10): the fee once per series (half in season 2 and after), each round's prize,
// rep and RAC3R points, the series bonus on the last round, the standing, and the round as a
// Story run (the version the launch carries). Pure functions on the save; the model is
// story/streetrace.ts (fee, ladder, loan share through story/bank.ts, rep). No DOM: node tests it
// (tools/storysavecheck.mjs).
import { addPayment, moveMoney, payFromPrize, sharesOfPrize } from './bank.ts';
import { FIX } from '../core/fixes.ts';
import { diamondKeyOf, earnsDiamond, isDiamondRound, noFacts } from './diamond.ts';
import type { RoundFacts } from './diamond.ts';
import { eventMoney } from './events.ts';
import { freshRecord } from './eventsave.ts';
import { payoutOf } from './payout.ts';
import { moveRep } from './repfloor.ts';
import { countRepGain } from './repbykind.ts';
import { hardnessOf } from './represults.ts';
import { repAt } from './streetrace.ts';
import type { EventRecord } from './eventsave.ts';
import type { StoryEvent } from './events.ts';
import type { HighwayVersion } from './highwayrun.ts';
import type { StorySave } from './save.ts';

// season 2 and after pay this share of the ladder, the bonus and the fee (owner 12-24)
export const RERUN_SHARE = 0.5;
// pounds: money rounds to this step
const MONEY_STEP = 5;
// the most ids a save's done list holds (as story/save.ts MAX_LIST)
const DONE_KEPT = 200;

/** One round as a Story run: the highway version's fields (unused here) and the round's own. */
export interface EventVersion extends HighwayVersion {
  event: true;
  eventId: string; round: number; rounds: number;
  season: number; dealt: number;   // the season, and the rep its field and pay were dealt at
}

/**
 * @param version any Story run's version
 * @returns it is a championship round
 */
export const isEvent = (version: HighwayVersion): version is EventVersion =>
  (version as EventVersion).event === true;

/**
 * The series card a round's ACCEPT goes back to (a challenge has none: it goes home).
 * @param version any Story run's version
 * @returns the event's id, or undefined
 */
export const eventCardOf = (version: HighwayVersion): string | undefined => (isEvent(version)
  && !version.eventId.startsWith('chal-') ? version.eventId : undefined);

/**
 * RAC3R points for a place: 1 per car beaten, 1 for finishing, +2 for a win, +1 for second, none
 * for a car that did not finish (20 cars: 22, 20, 18 ... last 1).
 * @param place 1-based; 0 = did not finish
 * @param field cars in the race, you included
 * @returns points
 */
export function pointsOf(place: number, field: number): number {
  if (place < 1) return 0;
  return Math.max(0, field - place) + 1 + (place === 1 ? 2 : place === 2 ? 1 : 0);
}

const roundMoney = (pounds: number): number => Math.round(pounds / MONEY_STEP) * MONEY_STEP;

/** @returns the save's record of an event, or undefined (never entered) */
export const recordOf = (save: StorySave, eventId: string): EventRecord | undefined =>
  save.events?.[eventId];

/**
 * Whether a season's rounds are all done.
 * @param record the record
 * @param event the event
 * @returns true when every round has an entry
 */
export const isSeasonDone = (record: EventRecord, event: StoryEvent): boolean =>
  record.places.length >= event.venues.length;

/**
 * The season the next race belongs to: the record's, or the next one when it is done, or the
 * first. The returned record is a copy to read; nothing is stored.
 * @param save the save
 * @param event the event
 * @returns the record for the next race
 */
export function nextSeasonOf(save: StorySave, event: StoryEvent): EventRecord {
  const record = recordOf(save, event.id);
  if (!record) return freshRecord(1);
  return isSeasonDone(record, event) ? freshRecord(record.season + 1,
    { ...record, ...finishesOf(record, event) }) : record;
}

/**
 * The fee of the next series entry (half from season 2).
 * @param event the event
 * @param rep the player's rep
 * @param season the season
 * @returns pounds
 */
export function seasonFeeOf(event: StoryEvent, rep: number, season: number): number {
  const fee = eventMoney(event, rep).fee;
  return season > 1 ? Math.max(MONEY_STEP, roundMoney(fee * RERUN_SHARE)) : fee;
}

/**
 * Takes the series fee once per season (a BANK line). A finished season rolls over into the next
 * one here, with its best places kept. Already paid: free.
 * @param save the save, changed in place
 * @param event the event
 * @returns the race may start (fee paid now or before)
 */
export function takeEventFee(save: StorySave, event: StoryEvent): boolean {
  const record = nextSeasonOf(save, event);
  if (record.paid) return true;
  const fee = seasonFeeOf(event, save.rep, record.season);
  if (save.money < fee) return false;
  moveMoney(save, `Event fee - ${event.name}`, -fee);
  save.events = { ...save.events, [event.id]: { ...record, paid: true,
    dealt: Math.max(save.rep, event.rep), ...(FIX.statlimits ? { four: true } : {}),
    ...(FIX.ownlimits ? { own: true } : {}), ...(FIX.classfit ? { fit: true } : {}) } };
  return true;
}

/**
 * Whether the season under way of an event was entered before ?statlimits (its fee paid then).
 * @param save the save (none: no season)
 * @param event the event
 * @returns true until its last round is done or it is bailed out
 */
export function isSeasonBeforeLimits(save: StorySave | null, event: StoryEvent): boolean {
  const record = save ? recordOf(save, event.id) : null;
  return !!record && record.paid && !record.four && !isSeasonDone(record, event);
}

/**
 * Whether the season under way of an event was entered before ?ownlimits (its fee paid then): it is
 * finished under the event's one limit for every car.
 * @param save the save (none: no season)
 * @param event the event
 * @returns true until its last round is done or it is bailed out
 */
export function isSeasonBeforeOwn(save: StorySave | null, event: StoryEvent): boolean {
  const record = save ? recordOf(save, event.id) : null;
  return !!record && record.paid && !record.own && !isSeasonDone(record, event);
}

/**
 * Whether the season under way of an event was entered before ?classfit (its fee paid then; a save
 * from before the flag counts as before): its car is taken in the class it was in.
 * @param save the save (none: no season)
 * @param event the event
 * @returns true until its last round is done or it is bailed out
 */
export function isSeasonBeforeFit(save: StorySave | null, event: StoryEvent): boolean {
  const record = save ? recordOf(save, event.id) : null;
  return !!record && record.paid && !record.fit && !isSeasonDone(record, event);
}

/** What a round pays and gives, worked out and nothing changed. */
export interface RoundPlan {
  prize: number; bonus: number; rep: number; points: number; place: number; season: number;
}

/**
 * What a round would pay: the prize of the place (ladder at the rep the field was dealt at, half
 * in season 2+), the series bonus on the last round once (only for a car that finished it), rep
 * (the full table the first time a round is finished, afterwards only the gain of a better place)
 * and the points.
 * @param save the save
 * @param event the event
 * @param round the round, 0-based
 * @param place the place, 1-based; 0 = did not finish
 * @returns the plan
 */
export function planRound(save: StorySave, event: StoryEvent, round: number, place: number):
RoundPlan {
  const record = nextSeasonOf(save, event), field = event.rivals + 1;
  const dealt = record.dealt || Math.max(save.rep, event.rep);
  const share = record.season > 1 ? RERUN_SHARE : 1;
  const ladder = payoutOf(dealt, field).ladder;
  const prize = place >= 1 ? roundMoney((ladder[place - 1] ?? 0) * share) : 0;
  const isLast = round >= event.venues.length - 1;
  const bonus = isLast && !record.bonus && place >= 1
    ? roundMoney(eventMoney(event, dealt).bonus * share) : 0;
  const hardness = hardnessOf(event.rivals);
  const before = record.best[round] ?? 0, full = place >= 1 ? repAt(place, field, hardness) : 0;
  const rep = place < 1 ? 0 : before === 0 ? full : place < before
    ? Math.max(0, full - repAt(before, field, hardness)) : 0;
  return { prize, bonus, rep, points: pointsOf(place, field), place, season: record.season };
}

/**
 * Writes a round's number down when it is the lowest yet (0 = none).
 * @param list the numbers by round, changed in place
 * @param round the round, 0-based
 * @param value the new one, 0 = none
 */
function keepLowest(list: number[], round: number, value: number): void {
  while (list.length <= round) list.push(0);
  if (value > 0 && (!list[round] || value < list[round])) list[round] = value;
}

/**
 * The season's diamond rounds with this round's put in.
 * @param record the season's record so far
 * @param event the event
 * @param round the round, 0-based
 * @param place your place, 1-based; 0 = did not finish
 * @param raceS your time, s
 * @param facts the round's diamond facts
 * @returns the flags by round
 */
function diamondRounds(record: EventRecord, event: StoryEvent, round: number, place: number,
  raceS: number, facts: RoundFacts): boolean[] {
  const dia = [...record.dia ?? []];
  while (dia.length < round) dia.push(false);
  dia[round] = isDiamondRound(event, place, raceS, facts);
  return dia;
}

/**
 * Keeps the event's diamond in the save when the finished season earned it (never taken back).
 * @param save the save, changed in place
 * @param paid the finished season's record
 * @param event the event
 */
function keepDiamond(save: StorySave, paid: EventRecord, event: StoryEvent): void {
  if (!earnsDiamond(paid, event)) return;
  const key = diamondKeyOf(event);
  if (!save.diamonds?.includes(key)) save.diamonds = [...save.diamonds ?? [], key];
}

/** What a paid round gave: the pay is in `paid` (less a loan's share). */
export interface EventPay { paid: number; loanShare: number; mortgageShare?: number; rep: number;
  bonus: number; points: number }

/**
 * Pays an ACCEPTED round: the prize and the bonus (less a loan's share) as BANK lines, the rep
 * (story/repfloor.ts says how low), the round's place and points and the rivals' points written
 * down; on the last round the event id goes into the done list.
 * @param save the save, changed in place (the fee must have been taken)
 * @param event the event
 * @param round the round, 0-based
 * @param place your place, 1-based; 0 = did not finish
 * @param rivalPlaces each rival's place by driver slot (0 = did not finish)
 * @param raceS your time, s (kept for a hill climb or a stage; 0 = none)
 * @param facts the round's diamond facts (story/diamond.ts)
 * @returns what was paid
 */
export function payEvent(save: StorySave, event: StoryEvent, round: number, place: number,
  rivalPlaces: number[], raceS = 0, facts: RoundFacts = noFacts()): EventPay {
  const record = nextSeasonOf(save, event);
  // (an accepted round is locked in for good: it cannot be paid or changed again)
  if (round < record.places.length) {
    return { paid: 0, loanShare: 0, rep: 0, bonus: 0, points: 0 };
  }
  const plan = planRound(save, event, round, place);
  const field = event.rivals + 1, total = plan.prize + plan.bonus;
  const shares = sharesOfPrize(save, total);
  const kept = payFromPrize(save, total);
  if (plan.prize > 0) addPayment(save, `Event - ${event.name} R${round + 1}`, plan.prize);
  if (plan.bonus > 0) addPayment(save, `Series bonus - ${event.name}`, plan.bonus);
  save.money += kept;
  countRepGain(save, event.kind, plan.rep);
  moveRep(save, plan.rep);
  const places = [...record.places], pts = [...record.pts], best = [...record.best];
  while (places.length < round) {
    places.push(0);
    pts.push(0);
  }
  places[round] = place;
  pts[round] = plan.points;
  const dia = diamondRounds(record, event, round, place, raceS, facts);
  keepLowest(best, round, place);
  const rivalPoints = Array.from({ length: event.rivals }, (unused, slot) =>
    (record.rv[slot] ?? 0) + pointsOf(rivalPlaces[slot] ?? 0, field));
  const isLast = round >= event.venues.length - 1;
  save.events = { ...save.events, [event.id]: { ...record, paid: true,
    dealt: record.dealt || Math.max(save.rep, event.rep), places, pts, best,
    bonus: record.bonus || isLast, rv: rivalPoints, dia,
    ...bestTimes(record, event, round, place >= 1 ? raceS : 0) } };
  const paid = save.events[event.id], finished = isSeasonDone(paid, event);
  if (finished) Object.assign(paid, finishesOf(paid, event));
  if (finished) keepDiamond(save, paid, event);
  if (finished && !save.done.includes(event.id) && save.done.length < DONE_KEPT) {
    save.done.push(event.id);
  }
  return { paid: kept, loanShare: shares.loan, mortgageShare: shares.mortgage, rep: plan.rep,
    bonus: plan.bonus, points: plan.points };
}

/**
 * Your standing: the points so far and your rank among the field (rivals with more points are
 * ahead of you).
 * @param record the record
 * @param event the event
 * @returns your points, your rank 1-based, and the leader's points
 */
export function standingOf(record: EventRecord, event: StoryEvent):
{ points: number; rank: number; leader: number } {
  const points = record.pts.reduce((sum, each) => sum + each, 0);
  const rivals = Array.from({ length: event.rivals }, (unused, slot) => record.rv[slot] ?? 0);
  return { points, rank: 1 + rivals.filter((each) => each > points).length,
    leader: Math.max(points, ...rivals) };
}

/**
 * The series finishes a record shows: the best ever and the last season's. A finished season counts
 * even when the record holds no finish yet (a save from before they were kept).
 * @param record the record
 * @param event the event
 * @returns the two finishes, 1-based (0 = never finished a series)
 */
export function finishesOf(record: EventRecord, event: StoryEvent): { top: number; last: number } {
  const top = record.top ?? 0, last = record.last ?? 0;
  if (!isSeasonDone(record, event)) return { top, last };
  const rank = standingOf(record, event).rank;
  return { top: top ? Math.min(top, rank) : rank, last: rank };
}

/**
 * A hill climb's or a stage's best times with this run in them.
 * @param record the record
 * @param event the event
 * @param round the round, 0-based
 * @param raceS the time, s; 0 = none
 * @returns the times to store, or nothing for another kind of event or no time
 */
function bestTimes(record: EventRecord, event: StoryEvent, round: number, raceS: number):
{ times?: number[] } {
  const isTimed = event.kind === 'hill' || event.kind === 'rally';
  if (!isTimed || !(raceS > 0)) return {};
  const times = [...record.times ?? []], mine = Math.round(raceS * 1000);
  keepLowest(times, round, mine);
  return { times };
}

/**
 * The seed a round's field is dealt from: the same for the same event, season and round, so a
 * RESTART meets the same cars.
 * @param eventId the event's id
 * @param season the season
 * @param round the round, 0-based
 * @returns a positive 32-bit integer
 */
export function dealSeedOf(eventId: string, season: number, round: number): number {
  let hash = 0x811c9dc5;
  for (const char of `${eventId}/${season}/${round}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  }
  return (hash % 2147483646) + 1;
}

/**
 * Your start slot in a stage event (a hill climb or a rally stage), 0 = first away: the same for
 * the same event, season and round, so a RESTART starts you in the same place. The ONE place the
 * slot is chosen; it may later follow rep and past results.
 * @param eventId the event's id
 * @param season the season
 * @param round the round, 0-based
 * @param rivals the rivals in the field (slots run 0..rivals)
 * @returns your slot, 0..rivals
 */
export function gridSlotOf(eventId: string, season: number, round: number, rivals: number):
number {
  return dealSeedOf(`${eventId}/slot`, season, round) % (Math.max(0, rivals) + 1);
}

/**
 * A round as a Story run: the launch carries it and the costs, results and ACCEPT read it.
 * @param event the event
 * @param round the round, 0-based
 * @param record the season's record (the fee paid)
 * @returns the version
 */
export function eventVersionOf(event: StoryEvent, round: number, record: EventRecord):
EventVersion {
  const rounds = event.venues.length;
  return { isFirst: false, key: 0, expires: 0, name: `${event.name} R${round + 1}/${rounds}`,
    mood: event.mood, finishCode: '', km: 0, road: '', scenery: '', traffic: 0, litter: 0,
    isNight: false, hour: 12, style: '', pay: 0, rep: 0, event: true, eventId: event.id,
    round, rounds, season: record.season, dealt: record.dealt };
}

/** What the series card shows of the money, for the season the next race belongs to. */
export interface CardMoney {
  season: number; paid: boolean; fee: number; first: number; last: number; places: number;
  bonus: number; field: number;
}

/**
 * The money of the next race's season in the card's terms: the fee (paid already or not), the
 * first and last paid prize and the bonus, all at the season's share and the rep the field is
 * dealt at.
 * @param save the save
 * @param event the event
 * @returns the figures
 */
export function cardMoneyOf(save: StorySave, event: StoryEvent): CardMoney {
  const record = nextSeasonOf(save, event), field = event.rivals + 1;
  const dealt = record.paid ? record.dealt : Math.max(save.rep, event.rep);
  const ladder = payoutOf(dealt, field).ladder, share = record.season > 1 ? RERUN_SHARE : 1;
  return { season: record.season, paid: record.paid,
    fee: seasonFeeOf(event, save.rep, record.season), first: roundMoney(ladder[0] * share),
    last: roundMoney(ladder[ladder.length - 1] * share), places: ladder.length,
    bonus: roundMoney(eventMoney(event, dealt).bonus * share), field };
}
