// raceest.ts - ?finishest (owner 12-13): how a car still running when the race is cut is guessed
// to finish. Its OWN pace this race (its laps so far, or its pace once off the grid on a stage),
// else its driver's pace against the field's, over the distance it has left; an RX car that has
// not taken its joker pays the joker's REAL extra length at that pace (not a flat 5 s).
// Pure bookkeeping for raceflow.ts; nothing here moves a car.
import { racingLine, branchesOf } from './ai/line.ts';
import type { Level } from './world/types.ts';

/** What the estimate reads of a racer. */
export interface PaceEntry {
  car: { _pace?: number; _prog?: number };
  laps: number[];   // its completed lap times, s
  mark?: { t: number; prog: number };   // a stage: where and when it was 10 % of the way
}

// the share of a stage a car has run before its pace is measured from there (the grid start's
// acceleration is not its pace)
export const STAGE_MARK = 0.1;

/**
 * A car's own pace this race over its completed laps.
 * @param entry the racer
 * @param total the lap length, m
 * @returns m/s, or null before its first completed lap
 */
export function lapPace(entry: PaceEntry, total: number): number | null {
  if (!entry.laps.length) return null;
  const spent = entry.laps.reduce((sum, lapS) => sum + lapS, 0);
  return spent > 0 ? entry.laps.length * total / spent : null;
}

/**
 * The pace to finish a lapped race at: its own over its laps; before its first lap, the field's
 * pace (the racers who have one) scaled by this driver's pace against theirs; none known: null.
 * @param entries every racer
 * @param entry the racer
 * @param total the lap length, m
 * @returns m/s, or null
 */
export function racePace(entries: PaceEntry[], entry: PaceEntry, total: number): number | null {
  const own = lapPace(entry, total);
  if (own != null) return own;
  let ratioSum = 0, count = 0;
  for (const other of entries) {
    const pace = lapPace(other, total);
    if (pace == null || !other.car._pace) continue;
    ratioSum += pace / other.car._pace;
    count++;
  }
  return count && entry.car._pace ? ratioSum / count * entry.car._pace : null;
}

/**
 * A stage car's pace from its 10 % mark to now.
 * @param entry the racer
 * @param nowS the race clock, s
 * @returns m/s, or null when it has no mark yet or has not moved since
 */
export function stagePace(entry: PaceEntry, nowS: number): number | null {
  const mark = entry.mark, prog = entry.car._prog;
  if (!mark || prog === undefined || nowS <= mark.t || prog <= mark.prog) return null;
  return (prog - mark.prog) / (nowS - mark.t);
}

/**
 * How much longer a level's joker path is than the main line it replaces.
 * @param level the level
 * @returns metres (0: no joker path)
 */
export function jokerExtraM(level: Level): number {
  const line = racingLine(level), joker = branchesOf(level, line).joker;
  if (!joker || joker.switchI == null || joker.rejoin == null) return 0;
  const span = (((joker.rejoin - joker.switchI) % line.n) + line.n) % line.n * line.sp;
  return Math.max(0, joker.total - span);
}
