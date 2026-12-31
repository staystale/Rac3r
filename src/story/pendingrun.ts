// story/pendingrun.ts - A RUN WHOSE RESULTS ARE SHOWING IS KEPT (?resultskept; owner 12-30: closing
// the game on the results before ACCEPT dodged the rep loss, the fines and the repairs): the moment
// the results show they are written into the save as one pending record, and opening Story again
// brings the same results back, with the same buttons and numbers. The record goes in the same
// write as the money moves on ACCEPT, so a run is settled exactly once. No DOM: node tests it
// (tools/pendingcheck.mjs).
import type { HighwayVersion, RunPay } from './highwayrun.ts';
import type { RunEnd, RunLedger } from './runcosts.ts';

/** One results row, as the table reads it (menu/race.ts): plain numbers and words only. */
export interface PendingRow {
  player: boolean; num: number; paint?: string; pos: number;
  time?: number; penalty: number; total: number; est: boolean; dnf: boolean;
  best: number | null; laps?: number; jokers?: number; bill: number; gap?: number;
  dist?: number; gapM?: number; done?: number | null;
  /** the car's own number on its side (0: none) and the driver's full name */
  worn: number; driver?: string;
}

/** The results table's flow, kept. */
export interface PendingResults {
  rows: PendingRow[]; t: number; endT: number | null; laps: number;
  isHighway: boolean; isStage: boolean; endWhy?: string;
}

/** How to start the run again (RETRY): the level, the car and the launch options. */
export interface PendingLaunch { levelId: string; carId: string; opts: Record<string, unknown> }

/** A run whose results are showing: everything ACCEPT and RETRY need. */
export interface PendingRun {
  /** which results these are: ACCEPT in two tabs settles once */
  id: string;
  carUid: string; version: HighwayVersion; ledger: RunLedger; ended: RunEnd;
  paid: RunPay | null;
  /** the level's name, for the results' head */
  name: string;
  /** the results table (none: a track day, whose costs show instead) */
  results: PendingResults | null;
  /** none: no RETRY (a bust, a track day) */
  launch: PendingLaunch | null;
  /** ?midrace: a race the game was closed in, kept as it stood (no result, no results table) */
  left?: boolean;
}

// the most characters of one pending record in the save (a corrupt or forged one is dropped)
const MAX_JSON = 60000;
const RUN_ENDS: RunEnd[] = ['finish', 'busted', 'crashout'];

/**
 * A copy of a value as plain JSON: a number that is not finite becomes null (as the save would
 * write it).
 * @param value the value
 * @returns the copy
 */
export const plainOf = <Value>(value: Value): Value => JSON.parse(JSON.stringify(value));

const isObject = (value: unknown): value is Record<string, unknown> => !!value
  && typeof value === 'object' && !Array.isArray(value);

/**
 * The pending record from anything (a save read from the device, or a pasted code): the shape is
 * checked, nothing else is trusted past that.
 * @param raw the parsed field
 * @returns the record, or undefined when it is not a whole one
 */
export function toPending(raw: unknown): PendingRun | undefined {
  if (!isObject(raw) || JSON.stringify(raw).length > MAX_JSON) return undefined;
  return isRunShaped(raw) && isPartShaped(raw) ? plainOf(raw) as unknown as PendingRun : undefined;
}

/** The record's own head and its run: the id, the car, how it ended, the version and the ledger. */
function isRunShaped(raw: Record<string, unknown>): boolean {
  const { version, ledger } = raw;
  return typeof raw.id === 'string' && !!raw.id && typeof raw.carUid === 'string'
    && typeof raw.name === 'string' && RUN_ENDS.includes(raw.ended as RunEnd)
    && isObject(version) && typeof version.name === 'string' && isObject(ledger)
    && Array.isArray(ledger.fines) && Array.isArray(ledger.mends);
}

/** The results table and the launch: each whole, or none. */
function isPartShaped(raw: Record<string, unknown>): boolean {
  const { results, launch } = raw;
  return (results === null || (isObject(results) && Array.isArray(results.rows)))
    && (launch === null || (isObject(launch) && typeof launch.levelId === 'string'));
}

/**
 * A new id for a pending record (the clock and a random part: two tabs never share one).
 * @returns the id
 */
export const newPendingId = (): string => Date.now().toString(36) + '-'
  + Math.floor(Math.random() * 1e9).toString(36);

/** What a finished race's flow holds that the results table reads (menu/menutypes.ts). */
interface FlowLike {
  results: {
    car: { spec: { num?: number }; driverName?: string }; player: boolean; num: number;
    paint?: string; pos: number; time?: number; penalty: number; total: number; est: boolean;
    dnf: boolean; best: number | null; laps?: number; jokers?: number; bill: number; gap?: number;
    dist?: number; gapM?: number; done?: number | null;
  }[];
  t: number; endT: number | null; laps: number; highway?: boolean; stage?: unknown;
  endWhy?: string;
}

/**
 * The results table of a finished flow, as plain data.
 * @param flow the finished flow
 * @returns what the table reads
 */
export function resultsOf(flow: FlowLike): PendingResults {
  const rows = flow.results.map((racer): PendingRow => ({ player: racer.player, num: racer.num,
    paint: racer.paint, pos: racer.pos, time: racer.time, penalty: racer.penalty,
    total: racer.total, est: racer.est, dnf: racer.dnf, best: racer.best, laps: racer.laps,
    jokers: racer.jokers, bill: racer.bill, gap: racer.gap, dist: racer.dist, gapM: racer.gapM,
    done: racer.done, worn: racer.car.spec.num || 0, driver: racer.car.driverName }));
  return plainOf({ rows, t: flow.t, endT: flow.endT, laps: flow.laps, isHighway: !!flow.highway,
    isStage: !!flow.stage, endWhy: flow.endWhy });
}
