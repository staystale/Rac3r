// ui/reportrun.ts - WHAT RUN A PHONE REPORT BELONGS TO (?report=1; ui/report.ts): the car, the
// difficulty, the AI count and the kind of event go with every post, and the RESULTS table is
// posted once at each race end. Read-only: it only reads the game's state.
import { game, shared } from '../game/state.ts';
import { LEVEL } from '../world/state.ts';
import { DIFF } from '../ai/difficulty.ts';
import type { ResultsFlow, ResultRow } from '../menu/menutypes.ts';
import { raceInfo } from './reportrace.ts';

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * The kind of event now, for the report: stage, rx, highway, race (VS AI on a circuit) or solo.
 * @returns the event's name
 */
function eventName(): string {
  if (LEVEL.endless) return 'highway';
  if (LEVEL.stage) return 'stage';
  if (shared.race.on) return 'rx';
  return shared.aiCount ? 'race' : 'solo';
}

/**
 * The run a post belongs to: the player's car, the difficulty, the AI count and the event.
 * @returns the run's facts, or undefined before a car exists
 */
export function runInfo() {
  const car = game.car;
  if (!car) return undefined;
  const spec = car.spec as { id?: string; name?: string };
  const aiCount = game.ai ? game.ai.length : 0;
  return {
    car: { id: spec.id ?? null, name: spec.name ?? null },
    difficulty: { index: shared.aiDiff, name: DIFF[shared.aiDiff] ? DIFF[shared.aiDiff][0] : null },
    ai: aiCount, event: eventName(), staggered: !!LEVEL.stage && aiCount > 0,
    laps: LEVEL.stage ? null : (game.flow && 'laps' in game.flow ? game.flow.laps : null),
    track: LEVEL.name,
  };
}

/**
 * One results row for the report: place, car, driver, time, projected or not, gap, penalties.
 * @param row the results row
 * @returns the row's facts
 */
function rowInfo(row: ResultRow) {
  const spec = (row.car?.spec ?? {}) as { id?: string; name?: string };
  const time = row.time ?? row.done ?? null;
  return {
    pos: row.pos, num: row.num, car: spec.id ?? null, carName: spec.name ?? null,
    driver: row.player ? 'YOU' : (row.car?.driverName ?? null), player: row.player,
    time: time == null ? null : round(time), projected: !!row.est, dnf: !!row.dnf,
    gap: row.gap == null ? null : round(row.gap), penalty: round(row.penalty || 0),
    total: isFinite(row.total) ? round(row.total) : null,
    jokers: row.jokers ?? 0, bill: row.bill,
  };
}

/**
 * The results table of a race that has just ended, as one report post's body.
 * @param flow the finished race flow
 * @returns the table: the event's facts and one entry per racer, in finishing order
 */
export function resultsInfo(flow: ResultsFlow) {
  return {
    stage: !!flow.stage, laps: flow.stage ? null : flow.laps,
    endT: flow.endT == null ? null : round(flow.endT),
    rows: flow.results.map(rowInfo),
    // (?racereport: the race's rolls, spins, laps and touches)
    race: raceInfo(true),
  };
}
