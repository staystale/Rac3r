// story/storyrun.ts - THE STORY EVENT BEING RUN (?storymoney): which owned car is out, which
// highway run version it is. The game's session reads it for the car's
// tyre set (its wear comes from the owned car and goes back onto it: wear carries over between
// events, fuel does not), and the results settle the pay. Nothing here for an event that is not a
// Story one. No DOM: node tests it (tools/storysavecheck.mjs).
import { autoSave, gameDay, isPendingGone, reloadStore, storyStore } from './store.ts';
import { newPendingId, plainOf, resultsOf } from './pendingrun.ts';
import type { PendingLaunch, PendingResults, PendingRun } from './pendingrun.ts';
import { TICKETS_KEPT, packTicket } from './tickets.ts';
import { payRun } from './highwayrun.ts';
import { FIX } from '../core/fixes.ts';
import {
  BUST_FINE, acceptRun, bustFineAt, endOf, newLedger, noteDamage, noteFine, settlementOf,
  takeLetOff,
} from './runcosts.ts';
import { isStreet } from './streetrace.ts';
import type { Fine, RunEnd, RunLedger, Settlement } from './runcosts.ts';
import type { DamageRead } from './repairbill.ts';
import type { LookRead } from './hurtlook.ts';
import { setOnCar } from './tyrebuy.ts';
import type { HighwayVersion, RunPay } from './highwayrun.ts';
import type { OwnedCar } from './save.ts';
import { setEventSponsor } from '../sponsorboards.ts';
import { isEvent } from './eventrun.ts';
import { sponsorOfEvent } from './eventsponsors.ts';

/** A Story event under way: the owned car and the version. */
export interface StoryRun {
  carUid: string; version: HighwayVersion;
  paid: RunPay | null;   // what this run paid, once it was finished
  ledger: RunLedger;   // ?storycosts: the repair bill and fines so far
  ended: RunEnd | null;   // ?storycosts: how it ended, once it has (its results are shown)
  accepted: boolean;   // ?storycosts: ACCEPT was pressed (the money has moved)
}

/** What a launch says about the Story event it starts (game/state.ts LaunchOpts.story). */
export interface StoryLaunch { carUid: string; version: HighwayVersion }

let current: StoryRun | null = null;
// how the run under way was launched (kept with its results for RETRY, ?resultskept)
let lastLaunch: PendingLaunch | null = null;
// ?midrace: the car of the run under way (its damage is read at each write), the id its kept
// record has, what the last write held and when it was made
let liveDamage: (DamageRead & LookRead) | null = null;
let leftId = '', leftKey = '', leftAt = -Infinity;
// ms between two writes of a running race (and only when its bill changed)
const KEEP_EVERY_MS = 4000;

/**
 * A launch starts a Story event, or (null) a plain one.
 * @param launch the event, or null
 */
export function beginStoryRun(launch: StoryLaunch | null, args?: { levelId: string; carId: string;
  opts: object }): void {
  // (?resultskept: how it was launched, to start it again from its results)
  lastLaunch = launch && args ? launchOf(args) : null;
  forgetLeft();
  if (launch) dropPending();
  const save = storyStore().save;
  const car = launch && save ? save.owned.find((each) => each.id === launch.carUid) : undefined;
  if (car && FIX.homecars) car.uses = (car.uses ?? 0) + 1;
  current = launch ? { ...launch, paid: null, ledger: newLedger(), ended: null,
    accepted: false } : null;
  // (?deals: a sponsored event's boards carry its sponsor at the track; none in Test mode)
  const sponsored = FIX.deals && launch && isEvent(launch.version)
    ? sponsorOfEvent(launch.version.eventId) : undefined;
  setEventSponsor(sponsored?.brand ?? null);
}

/**
 * ?resultskept: a retry or a new Story run starts: the results kept before it are given up, written
 * at once (closing mid-run is then as it is without the switch).
 */
function dropPending(): void {
  const save = storyStore().save;
  if (!FIX.resultskept || !save?.pending) return;
  delete save.pending;
  autoSave();
}

/** ?midrace: the running race's kept record is not the one of a new run. */
function forgetLeft(): void {
  leftId = '';
  leftKey = '';
  leftAt = -Infinity;
  liveDamage = null;
}

/**
 * ?midrace: the player leaves a race by its EXIT: what was kept of it goes (as before). A game
 * just opened has no race under way: what it finds kept stays.
 */
function dropLeft(): void {
  const save = storyStore().save, isRacing = !!current;
  forgetLeft();
  if (!FIX.midrace || !isRacing || !save?.pending?.left) return;
  delete save.pending;
  autoSave();
}

/**
 * ?midrace: the race under way as it stands, as a record to settle if the game is closed on it:
 * the repairs so far and what is hurt now, and the fines. None when nothing is owed.
 * @returns the record, or null
 */
function leftRecordOf(): PendingRun | null {
  const car = carOut();
  if (!current || !car) return null;
  const ledger = plainOf(current.ledger);
  // (a run that has ended has its last damage in the ledger already)
  if (liveDamage && !current.ended) noteDamage(ledger, car, liveDamage);
  const owed = ledger.repairs + ledger.fines.reduce((sum, fine) => sum + fine.amount, 0);
  if (owed <= 0) return null;
  leftId ||= newPendingId();
  return { id: leftId, carUid: current.carUid, version: plainOf(current.version), ledger,
    ended: 'crashout', paid: null, name: current.version.name, results: null, launch: null,
    left: true };
}

/** ?midrace: writes the running race's record, when its bill is not what the last write held. */
function writeLeft(): void {
  const save = storyStore().save, record = leftRecordOf();
  // (a kept result of another run is never written over)
  if (!save || !record || (save.pending && !save.pending.left)) return;
  const key = record.ledger.repairs + '/' + record.ledger.fines.length + '/'
    + record.ledger.fines.reduce((sum, fine) => sum + fine.amount, 0);
  if (key === leftKey && save.pending) return;
  leftKey = key;
  save.pending = record;
  autoSave();
}

/**
 * ?midrace: called every frame of a Story race: every few seconds its record is written, if its
 * bill changed (a fine writes at once: noteStoryFine).
 * @param damage the car's damage fields (read live, at each write)
 */
export function keepRunningRace(damage: DamageRead & LookRead): void {
  if (!FIX.midrace || !current || current.ended || current.accepted) return;
  liveDamage = damage;
  const now = performance.now();
  if (now - leftAt < KEEP_EVERY_MS) return;
  leftAt = now;
  writeLeft();
}

/**
 * ?midrace: whether leaving the race under way now would be billed (what leaveRunningRace asks).
 * @returns true when repairs or fines are owed so far
 */
export function isLeavingBilled(): boolean {
  const save = storyStore().save;
  if (!FIX.midrace || !current || current.ended || current.accepted || !save) return false;
  // (another run's kept results are never written over)
  return !(save.pending && !save.pending.left) && !!leftRecordOf();
}

/**
 * ?midrace: the player leaves the race under way from the pause menu (HOME, MAIN MENU): with
 * something owed it ends as left, its record kept (the one closing the game writes), and the RACE
 * LEFT screen can show; nothing owed leaves as before.
 * @param damage the car's damage fields
 * @returns true when the race was left owing something
 */
export function leaveRunningRace(damage: DamageRead & LookRead): boolean {
  const save = storyStore().save;
  liveDamage = damage;
  if (!save || !isLeavingBilled()) return false;
  endStoryRunAs('crashout', damage);
  const record = leftRecordOf();
  if (!record) return false;
  save.pending = record;
  autoSave();
  return true;
}

/** ?midrace: the page is hidden or left: the running race is written now. */
export function flushRunningRace(): void {
  if (!FIX.midrace || !current || current.ended || current.accepted) return;
  leftAt = performance.now();
  writeLeft();
}

/** How a launch is kept: level, car and options, the Story part (kept with the run) left out. */
function launchOf(args: { levelId: string; carId: string; opts: object }): PendingLaunch {
  const opts = { ...args.opts } as Record<string, unknown>;
  delete opts.story;
  return { levelId: args.levelId, carId: args.carId, opts: plainOf(opts) };
}

/** The event is over (the player left it): nothing is out any more. */
export function endStoryRun(): void {
  dropLeft();
  current = null;
  setEventSponsor(null);
}

/** @returns the Story event under way, or null */
export const storyRunNow = (): StoryRun | null => current;

/** The event starts over (RESTART): it is a fresh run, to be paid again on its finish. */
export function noteStoryRestart(): void {
  if (!current) return;
  forgetLeft();
  dropPending();
  current.paid = null;
  current.ledger = newLedger();
  current.ended = null;
  current.accepted = false;
}

/** @returns the owned car out in the event, or undefined */
function carOut(): OwnedCar | undefined {
  const save = storyStore().save;
  return current && save ? save.owned.find((car) => car.id === current!.carUid) : undefined;
}

/**
 * The wear of the set on the owned car (its factory set, unworn, when none was bought).
 * @returns the wear of the four tyres, or null (no Story event, or the car is gone)
 */
export function storyTyreWear(): number[] | null {
  const car = carOut();
  return car ? setOnCar(car).wear : null;
}

/**
 * Puts the event's tyre wear back onto the owned car's set (a factory set becomes a kept set).
 * @param wear the wear of the four tyres, 0-1
 * @returns the wear was kept
 */
export function keepStoryTyreWear(wear: number[]): boolean {
  const car = carOut();
  if (!car) return false;
  car.set = { tyre: setOnCar(car).tyre, wear: [...wear] };
  autoSave();
  return true;
}

/**
 * The event was finished: a highway run pays, once for this finish (asked again, it answers
 * with what it paid).
 * @returns what was paid, or null (no Story highway run under way)
 */
export function settleStoryRun(): RunPay | null {
  const save = storyStore().save;
  if (!current || !save || FIX.storycosts) return null;
  if (current.paid) return current.paid;
  current.paid = payRun(save, current.version, current.ledger.timeS);
  autoSave();
  return current.paid;
}

/**
 * ?hwbonus: the finish time of the run under way (before it is paid).
 * @param seconds from the green to the line
 */
export function noteStoryTime(seconds: number): void {
  if (current) current.ledger.timeS = seconds;
}

/**
 * ?storycosts: the damage the car has now goes on the run's bill (a reset mends it, so each
 * reset and the end add what is hurt then).
 * @param damage the car's damage fields
 */
export function noteStoryDamage(damage: DamageRead & LookRead): void {
  const car = carOut();
  if (FIX.storycosts && current && car && !current.ended) noteDamage(current.ledger, car, damage);
}

/**
 * A bust's fine: a Story run's by the career's rep, any other run's in full.
 * @param stars the heat when caught, 1-3
 * @returns pounds
 */
export function storyBustFine(stars: number): number {
  const save = current ? storyStore().save : null;
  return save ? bustFineAt(stars, save.rep) : BUST_FINE[Math.max(1, Math.min(3, stars)) - 1];
}

/**
 * The police let a Story run off, once in a career (story/runcosts.ts takeLetOff).
 * @returns true when this bust is the one let off
 */
export function letOffStoryRun(): boolean {
  const save = storyStore().save;
  if (!FIX.storycosts || !current || current.ended || !save || !takeLetOff(save)) return false;
  autoSave();
  return true;
}

/**
 * ?storycosts: a fine, as its card said it (?ticketlog: and its ticket, kept once it is charged).
 * @param fine the fine
 * @returns it went on a Story run's bill
 */
export function noteStoryFine(fine: Fine): boolean {
  if (!FIX.storycosts || !current || current.ended) return false;
  noteFine(current.ledger, fine);
  if (FIX.ticketlog) {
    // (the ledger's are in the order given; the save's, newest first: story/runcosts.ts acceptRun)
    current.ledger.tickets.push(packTicket({ kind: fine.kind, figure: fine.stars ?? fine.mph ?? 0,
      fine: fine.amount, day: gameDay(), why: fine.why ?? [], run: current.version.name }));
    if (current.ledger.tickets.length > TICKETS_KEPT) current.ledger.tickets.shift();
  }
  flushRunningRace();
  return true;
}

/**
 * ?storycosts: the run is over (once): its last damage goes on the bill and its results can show.
 * @param end how it ended
 * @param damage the car's damage fields
 * @param place a street race's finishing place, 1-based (0: none)
 * @param rivalPlaces a championship round: each rival's place by driver slot
 * @param raceS a championship round: your time with penalties, s
 */
export function endStoryRunAs(end: RunEnd, damage: DamageRead & LookRead, place = 0,
  rivalPlaces: number[] = [], raceS = 0): void {
  if (!FIX.storycosts || !current || current.ended) return;
  noteStoryDamage(damage);
  current.ledger.place = place;
  current.ledger.rivalPlaces = rivalPlaces;
  current.ledger.raceS = raceS;
  current.ended = end;
}

/**
 * A championship round's diamond facts (story/diamond.ts) go on the run's costs.
 * @param wasLast you started the round last on the grid
 * @param rivalBestS the best rival's time with penalties, s (0 = none)
 */
export function noteRoundFacts(wasLast: boolean, rivalBestS: number): void {
  if (!FIX.storycosts || !current || current.ended) return;
  current.ledger.facts = { wasLast, rivalBestS };
}

/**
 * How the highway flow's ending counts for the run under way (a street race you lead out of sight
 * is a win).
 * @param why the flow's ending
 * @param place your place at the end, 1-based
 * @returns the run's end
 */
export const storyEndOf = (why: string | undefined, place: number): RunEnd => endOf(why, place,
  !!current && isStreet(current.version));

/** @returns the settlement the results show now (money moves on ACCEPT), or null */
export function storySettlement(): Settlement | null {
  const save = storyStore().save;
  return FIX.storycosts && current?.ended && save
    ? settlementOf(save, current.version, current.ledger, current.ended, carOut()) : null;
}

/**
 * ?resultskept: the results are showing: the run is written into the save as pending, to come back
 * if the game is closed before ACCEPT.
 * @param name the level's name
 * @param results the results table (none: a track day, whose costs show)
 * @param noRestart no RETRY is offered
 * @returns it was kept
 */
function keepResults(name: string, results: PendingResults | null, noRestart: boolean):
boolean {
  const save = storyStore().save;
  if (!FIX.resultskept || !FIX.storycosts || !current?.ended || current.accepted || !save) {
    return false;
  }
  save.pending = { id: newPendingId(), carUid: current.carUid, version: plainOf(current.version),
    ledger: plainOf(current.ledger), ended: current.ended, paid: current.paid, name, results,
    launch: noRestart ? null : lastLaunch };
  autoSave();
  return true;
}

/**
 * ?resultskept: a finished race's results (or a track day's costs, no flow) are kept.
 * @param name the level's name
 * @param flow the finished flow (none: a track day)
 * @param noRestart no RETRY is offered
 */
export function keepFlowResults(name: string, flow: object | null, noRestart: boolean): void {
  keepResults(name, flow ? resultsOf(flow as Parameters<typeof resultsOf>[0]) : null, noRestart);
}

/**
 * ?resultskept: Story is opened with a run pending: it is the run under way again, as it ended.
 * @returns the pending record, or null (none, or the switch is off)
 */
export function restoreKeptRun(): PendingRun | null {
  const save = storyStore().save, kept = FIX.resultskept && FIX.storycosts ? save?.pending : null;
  if (!kept) return null;
  current = { carUid: kept.carUid, version: plainOf(kept.version), paid: kept.paid,
    ledger: plainOf(kept.ledger), ended: kept.ended, accepted: false };
  lastLaunch = kept.launch;
  return kept;
}

/**
 * ACCEPT: the run's pay, bill and fines move once; the car is whole or, when it cannot be paid
 * for, locked with what it owes.
 * @returns the settlement as paid, or null (nothing to accept, or already accepted)
 */
export function acceptStoryRun(): Settlement | null {
  const save = storyStore().save;
  if (!FIX.storycosts || !current?.ended || current.accepted || !save) return null;
  // (?resultskept: another tab may have settled these results already: nothing moves twice)
  if (FIX.resultskept && save.pending && isPendingGone(save.pending.id)) {
    reloadStore();
    current = null;
    return null;
  }
  current.accepted = true;
  const settled = acceptRun(save, current.version, current.ledger, carOut(), current.ended);
  // (the pending record leaves in the very write that moves the money)
  delete save.pending;
  autoSave();
  return settled;
}
