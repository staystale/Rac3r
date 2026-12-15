// game/driftqual.ts - THE DRIFT EVENT'S SOLO QUALIFYING (?driftevent, docs/specs/drift.md section
// 8): every competitor (you and the AI count's opponents) does two solo runs of the lap, one car on
// the track, and the best run counts. Your runs are driven in the world; the AI's are simulated
// (game/driftsim.ts) on the board's frames. The rules and the score of a run are ai/driftRun.ts's;
// the board and the sheet are menu/driftsheet.ts on the results pane. No HUD banner: a run's score
// is on the board when it ends.
import { FIX } from '../core/fixes.ts';
import { LEVEL } from '../world/state.ts';
import { reset } from '../vehicle.ts';
import { finishRun, newRun, readDriftCar, stepRun } from '../ai/driftRun.ts';
import { splitOf } from '../ai/driftJudge.ts';
import { startHeld } from './order.ts';
import { readyPlayerCar } from './driftstart.ts';
import { noteTandemReset, startTandem, stepTandem, stepTandemRun, tandemHud, tandemInfo }
  from './tandem.ts';
import { holdRace, loadingNow } from './loading.ts';
import { startAiRun, stepAiRunFor } from './driftsim.ts';
import { noteFieldBest } from './driftdeal.ts';
import { driftRecEnd, driftRecStart, driftRecStep } from './driftrec.ts';
import { game, shared } from './state.ts';
import type { DriftRun, RunEnd, RunReading } from '../ai/driftRun.ts';
import type { Split } from '../ai/driftJudge.ts';
import type { AiRun } from './driftsim.ts';
import type { AiEntry } from './state.ts';
import type { ResultRow } from '../menu/menutypes.ts';
import type { QualActions, QualCell, QualRun, QualView } from '../menu/driftsheet.ts';
import type { SubtrackHit } from '../world/types.ts';
import type { CarInput } from '../vehicle.ts';

// ms: how long the world shows the end of your run before the board comes up
const BOARD_DELAY_MS = 900;
// ms of each frame the simulated AI runs may take while the board is up
const SIM_BUDGET_MS = 40;
// the runs each competitor does
const RUNS = 2;

/** One competitor: its row for the sheet, its AI (none for you) and its runs so far. */
interface Competitor {
  racer: ResultRow;
  entry: AiEntry | null;
  points: (number | null)[];
  ends: (RunEnd | null)[];
  splits: (Split | null)[];       // a finished run's line / angle / style
}

/** The qualifying in progress. */
interface Qualifying {
  order: Competitor[];
  you: number;                       // your place in the order
  cursor: number;                    // the next run: pass * order.length + place
  phase: 'intro' | 'board' | 'run' | 'ending' | 'sheet' | 'tandem';
  current: AiRun | null;             // the AI run being simulated
  run: DriftRun | null;              // your run in the world
  doneAt: number;                    // when your run ended (performance.now)
  ui: { update: (view: QualView) => void } | null;
  read: RunReading;
  hit: SubtrackHit;
  simMs: number;                     // ms the simulated runs have taken (tools)
}

/** What the board's and the sheet's buttons do besides your run (game/menuflow.ts). */
type EndActions = Omit<QualActions, 'start'>;

let qual: Qualifying | null = null;

/** @returns the event is on: the switches, a drift level, a session */
export const driftQualOn = (): boolean => FIX.drift && FIX.driftevent && !!LEVEL.drift


/**
 * One row's worth of ResultRow for a car.
 * @param car the car
 * @param player it is yours
 * @returns the row
 */
function rowOf(car: AiEntry['car'], player: boolean): ResultRow {
  return { car, player, num: car.num ?? 0, paint: car.spec.paint, pos: 0, penalty: 0, total: 0,
    est: false, dnf: false, best: null, bill: 0 };
}

/**
 * The field leaves the track and the qualifying begins: called once the field is built (game/
 * session.ts startField). The AI cars come off the track (they run one at a time, simulated), you
 * stand on the start, the order is the grid draw.
 */
export function startDriftQual(): void {
  qual = null;
  if (!driftQualOn()) return;
  const field = game.ai.splice(0), spawn = LEVEL.spawn;
  game.poleCar = null;
  const mine: Competitor = { racer: rowOf(game.car, true), entry: null, points: [null, null],
    ends: [null, null], splits: [null, null] };
  const others: Competitor[] = field.map((entry) => ({ racer: rowOf(entry.car, false), entry,
    points: [null, null], ends: [null, null], splits: [null, null] }));
  const you = Math.max(0, Math.min(others.length, shared.gridSlot));
  const order = [...others.slice(0, you), mine, ...others.slice(you)];
  reset(game.car, spawn.x, spawn.y, spawn.heading);
  // the world waits behind the first board
  shared.paused = true;
  qual = { order, you, cursor: 0, phase: 'intro', current: null, run: null, doneAt: 0, ui: null,
    read: { angle: 0, speedMs: 0, along: 0, lateral: 0, edgeM: 0, spun: false },
    hit: { dist: Infinity, side: 'left', trackDist: 0, seg: null }, simMs: 0 };
}

/** @returns who runs next: [competitor index, pass], or null when every run is done */
function nextRun(active: Qualifying): [number, number] | null {
  const count = active.order.length;
  return active.cursor >= count * RUNS ? null
    : [active.cursor % count, Math.floor(active.cursor / count)];
}

/**
 * Standings order: the best run, then the other, then the run order.
 * @param active the qualifying
 * @returns the competitors, best first
 */
function standings(active: Qualifying): Competitor[] {
  const score = (comp: Competitor, pick: 0 | 1) => {
    const values = comp.points.map((value) => value ?? -1).sort((first, second) => second - first);
    return values[pick];
  };
  return [...active.order].sort((first, second) => score(second, 0) - score(first, 0)
    || score(second, 1) - score(first, 1)
    || active.order.indexOf(first) - active.order.indexOf(second));
}

// how the board says a run ended
const WHY_TEXT: Record<RunEnd, string> = { finished: '', spin: 'YOU SPUN', stop: 'YOU STOPPED',
  off: 'OFF THE COURSE', reset: 'YOU USED RESET', time: 'TOO SLOW', error: 'RUN LOST' };

/** @returns a run's split in words: line, angle and style as points of their weights */
const splitText = (split: Split): string => 'L' + split.line + ' A' + split.angle + ' S'
  + split.style + (split.deduct ? ' -' + split.deduct : '');

/** @returns a run's cell: its points big, its split (or why it ended) small under; both always */
function cellText(points: number | null, why: RunEnd | null, split: Split | null): QualRun {
  if (points === null) return { big: '-', small: '' };
  if (why === 'finished' || !why) {
    return { big: String(points), small: split ? splitText(split) : '' };
  }
  return { big: '0', small: why.toUpperCase() };
}

/**
 * What the board and the sheet show now.
 * @param active the qualifying
 * @param isSheet the last run is done
 * @returns the view
 */
function viewOf(active: Qualifying, isSheet: boolean): QualView {
  const rows: QualCell[] = standings(active).map((comp, place) => {
    const best = comp.points.reduce<number | null>((top, value) => value === null ? top
      : top === null ? value : Math.max(top, value), null);
    return { racer: { ...comp.racer, pos: place + 1 }, best: best === null ? '-' : String(best),
      runs: comp.points.map((value, i) => cellText(value, comp.ends[i], comp.splits[i])) };
  });
  const total = active.order.length * RUNS, next = nextRun(active);
  const mine = active.order[active.you], turn = next && next[0] === active.you;
  const myRun = mine.points.filter((value) => value !== null).length;
  const done = Math.min(active.cursor, total);
  const wait = isSheet ? null : turn ? null
    : 'RUNNING THE FIELD · ' + done + ' OF ' + total + ' RUNS DONE';
  const last = myRun ? mine.points[myRun - 1] : null;
  const why = mine.ends[myRun - 1];
  const lastSplit = myRun ? mine.splits[myRun - 1] : null;
  const lastLine = last === null ? '' : 'YOUR RUN ' + myRun + ': ' + last + ' PTS'
    + (lastSplit ? ' · LINE ' + lastSplit.line + ' · ANGLE ' + lastSplit.angle + ' · STYLE '
      + lastSplit.style + (lastSplit.deduct ? ' · -' + lastSplit.deduct : '') : '')
    + (why && why !== 'finished' ? ' · ' + WHY_TEXT[why] : '');
  return { title: 'QUALIFYING',
    sub: LEVEL.name + ' · ' + active.order.length + ' DRIVERS · ' + RUNS
      + ' SOLO RUNS · BEST COUNTS' + (isSheet ? ' · FINAL' : ''), line: lastLine, rows, wait,
    go: isSheet ? null : { label: 'RUN ' + (myRun + 1) + ' ▶', locked: !turn },
    youPlace: standings(active).indexOf(mine) + 1 };
}

/**
 * Opens (or refreshes) the board.
 * @param actions what the buttons do
 */
function showBoard(actions: EndActions): void {
  if (!qual || !shared.menu) return;
  qual.phase = 'board';
  shared.paused = true;
  qual.ui = shared.menu.qualify(viewOf(qual, false), { ...actions, start: () => beginRun() });
}

/**
 * Your run: the car mended on the start, the lights, the world running.
 */
function beginRun(): void {
  if (!qual) return;
  readyPlayerCar(true);
  qual.run = newRun();
  driftRecStart();   // (?driftrec)
  qual.phase = 'run';
  shared.paused = false;
}

/**
 * Judges your run, one physics step (game/loop.ts stepWorld).
 * @param dt the step, s
 * @param inp this step's input (?driftrec records it)
 */
export function stepDriftRun(dt: number, inp: CarInput): void {
  if (qual && qual.phase === 'tandem') {
    stepTandemRun(dt);
    return;
  }
  if (!qual || qual.phase !== 'run' || !qual.run || startHeld()) return;
  const sub = LEVEL.subtrack!;
  readDriftCar(game.car, sub, qual.hit, qual.read);
  stepRun(qual.run, LEVEL.drift!, qual.read, sub.totalDist, dt);
  driftRecStep(qual.run, game.car, inp, qual.hit, qual.read);   // (?driftrec)
  if (qual.run.end) {
    qual.phase = 'ending';
    qual.doneAt = performance.now();
  }
}

/** The RESET button ends your run (game/session.ts doReset). */
export function noteDriftReset(): void {
  if (qual && qual.phase === 'run' && qual.run) finishRun(qual.run, 'reset');
  if (qual && qual.phase === 'tandem') noteTandemReset();
}

/**
 * Records a run in its competitor.
 * @param comp the competitor
 * @param pass 0 or 1
 * @param run the finished run
 */
function record(comp: Competitor, pass: number, run: DriftRun): void {
  comp.points[pass] = run.points;
  comp.ends[pass] = run.end;
  comp.splits[pass] = run.split;
  // (the AI's own runs join the field's best as they end, game/driftsim.ts noteEnd; yours here, so
  // the AI chase a player who leads)
  if (comp.racer.player) {
    noteFieldBest(run.points);
    // (?driftrec: the run's trace goes out)
    driftRecEnd(run, game.car, pass, LEVEL.subtrack ? LEVEL.subtrack.totalDist : 0);
  }
}

/**
 * The AI's runs, for the board's frame: from the cursor on, until it is your turn, the end or the
 * budget.
 * @param active the qualifying
 * @param actions what the sheet's buttons do
 */
function simulate(active: Qualifying, actions: EndActions): void {
  const until = performance.now() + SIM_BUDGET_MS;
  let changed = false;
  while (performance.now() < until) {
    const next = nextRun(active);
    if (!next || next[0] === active.you) break;
    const comp = active.order[next[0]];
    active.current ??= startAiRun(comp.entry!, next[1]);
    const sliceMs = performance.now();
    const isDone = stepAiRunFor(active.current, until - sliceMs);
    active.simMs += performance.now() - sliceMs;
    if (!isDone) break;
    record(comp, next[1], active.current.run);
    active.current = null;
    active.cursor++;
    changed = true;
  }
  if (!changed) return;
  if (!nextRun(active)) endQualifying(active, actions);
  else active.ui?.update(viewOf(active, false));
}

/**
 * The qualifying is over: the tandem battles of the best (game/tandem.ts), or, with no bracket
 * (one driver), the final sheet.
 * @param active the qualifying
 * @param actions what the buttons do
 */
function endQualifying(active: Qualifying, actions: EndActions): void {
  const ranked = standings(active).map((comp) => ({ racer: comp.racer, entry: comp.entry,
    best: Math.max(0, ...comp.points.map((value) => value ?? 0)), points: [...comp.points] }));
  active.ui = null;
  if (startTandem(ranked, actions)) active.phase = 'tandem';
  else showSheet(active, actions);
}

/**
 * The final sheet.
 * @param active the qualifying
 * @param actions what the buttons do
 */
function showSheet(active: Qualifying, actions: EndActions): void {
  active.phase = 'sheet';
  active.ui = null;
  shared.menu?.qualifySheet(viewOf(active, true), { ...actions, start: () => undefined });
}

/**
 * The board's frame (game/menuflow.ts stepResults): opens the board once the level is up, closes
 * your run into it, and runs the field's runs a slice a frame.
 * @param actions what the buttons do
 */
export function stepDriftQual(actions: EndActions): void {
  if (!qual) return;
  if (shared.mode !== 'session') {
    qual = null;
    return;
  }
  if (qual.phase === 'intro') {
    // (the guide and the event's rules cards come first: HOW TO PLAY, then the drift cards)
    if (!loadingNow() && !holdRace() && !shared.guide.active && !shared.guidePending
      && !shared.rulesPending && shared.menu) {
      showBoard(actions);
    }
  } else if (qual.phase === 'ending') {
    if (performance.now() - qual.doneAt < BOARD_DELAY_MS) return;
    record(qual.order[qual.you], Math.floor(qual.cursor / qual.order.length), qual.run!);
    qual.run = null;
    qual.cursor++;
    if (nextRun(qual)) showBoard(actions);
    else endQualifying(qual, actions);
  } else if (qual.phase === 'board') simulate(qual, actions);
  else if (qual.phase === 'tandem') stepTandem(actions);
}

/**
 * The qualifying as the tools read it (never the game).
 * @returns the phase, the run cursor and each competitor's points, in run order; null when none
 */
export function driftQualInfo() {
  if (!qual) return null;
  return { phase: qual.phase, tandem: qual.phase === 'tandem' ? tandemInfo() : null,
    cursor: qual.cursor, you: qual.you, simMs: Math.round(qual.simMs),
    runs: qual.order.map((comp) => ({
      player: comp.racer.player, points: [...comp.points], ends: [...comp.ends],
      splits: comp.splits.map((split) => split && { ...split }) })),
  run: qual.run ? { t: qual.run.t, progressM: qual.run.progressM, points: qual.run.score.points,
    end: qual.run.end } : null };
}

/** What the lap panel shows during your drift run (hud/laps.ts): the run, its score, your best. */
export interface DriftHud { run: number; runs: number; score: number; best: number | null;
  battle?: { n: number; role: 'LEAD' | 'CHASE' } }

/**
 * Your run for the HUD's score box: which run, its score so far (the judges' total of what has
 * been done, a whole number; the final points once it has ended) and your best run so far.
 * @returns the box's numbers (0 points before your run starts); null when there is no qualifying
 */
export function driftHud(): DriftHud | null {
  if (qual && qual.phase === 'tandem') return tandemHud();
  if (!qual || qual.phase === 'sheet') return null;
  const run = qual.run, mine = qual.order[qual.you];
  const score = !run ? 0 : run.end ? run.points
    : run.event ? splitOf(run.score.judge, run.event).total : 0;
  const done = mine.points.filter((value) => value !== null).length;
  const best = mine.points.reduce<number | null>((top, value) => value === null ? top
    : top === null ? value : Math.max(top, value), null);
  return { run: Math.min(RUNS, done + 1), runs: RUNS, score, best };
}
