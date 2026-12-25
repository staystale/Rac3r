import type { JokerRule } from './world/types.ts';
import { stageTimingNow } from './ai/stagetiming.ts';
// raceflow.ts — AI STAGE 4: HOW A RACE ENDS. Pure bookkeeping on the sim step; main.ts
// feeds it, hud.ts draws the flag, menu.ts shows the podium + results.
//
// USER SPEC: a CHEQUERED FLAG sweeps the WHOLE screen for the winner and when the
// event ends; once the TOP 3 have finished the race is CUT SHORT and everyone else takes their
// running position; RESULTS (positions, times, gaps, best lap, penalties incl. joker) with Restart
// / Track select / Menu. DECIDED (user): a SHORT GRACE for the player once the top 3 are home —
// "but this might introduce logical flaws for timed events like rallycross / rally — make sure
// that's caught and works like real life — maybe simulate / estimate". PODIUM first, then the
// table. LAPS chosen in setup.
//
// So the classification is ON TIME, like a real timed event, never on road position alone:
// * a finished car: its race time + penalties (RX joker: none taken = +penalty, each
//   extra = +penalty);
// * a car still running when the race is cut: an ESTIMATE = now + the distance it has left / its
// pace (its last full lap, else its average so far), marked "~" in the table. RX: a car that has
// NOT taken its joker and still has more than JOKER_LEFT laps to go is assumed to take it (+ the
// joker's estimated cost), not penalised — it still had the chance; on its final stretch without
// it, the
//     penalty applies, as it would at the flag.
// * a car that will be lapped simply estimates long — the order comes out the same as "laps, then
// time". States: 'racing' -> (top 3 home) 'grace' (player still running, GRACE s) -> 'done'. The
// player finishing ends the grace at once; a player who finished in the top 3 waits at most
// WAIT_TOP3 s for the rest of the top 3 (1 s: the results come promptly, owner 12-19).
/** A racer's car as the race flow reads it (progress, penalties, the bill). */
export interface FlowCar {
  num?: number; spec: { paint?: string }; dmgBill?: number; driverName?: string;
  _jokers?: number; _cutPen?: number;   // jokers taken; track-cut seconds (RX)
  _pitPen?: number;   // ?pitstops: a compulsory stop missed (game/pitstop.ts), s
  _fuelPen?: number;   // a reset run dry (game/fuel.ts), s
  _prog?: number;   // race progress, m (the grid sits at negative progress)
  _stageStart?: number | null;   // a stage car's start time
  _stageTime?: number;   // a stage car home before your green: its time (game/grid.ts)
  _predT?: number;   // a stage car's predicted time (main.ts lineRun)
  _projK?: number;   // its driver's expected driven / planned ratio (game/grid.ts)
  _skillK?: number;   // the skill part of that ratio (1 = an average driver)
  _predRaw?: number;   // its plan's stage time before any driver spread, s
  _predAt?: (dist: number) => number;   // its planned s from the start to dist, m
  _dealIx?: number;   // an AI car's place in the dealt field (game/grid.ts spawnAI)
}
/** One racer's running record. */
export interface FlowEntry {
  car: FlowCar; player: boolean;
  lapDone: number; lapT0: number; laps: number[]; best: number | null;
  finish: number | null; start: number | null; time?: number;   // stage: its own time
}
/** One row of the classified results. */
export interface FlowResult {
  car: FlowCar; player: boolean; num: number; paint?: string;
  time: number; penalty: number; total: number; est: boolean;
  best: number | null; laps: number; jokers: number; bill: number;
  dnf?: boolean; pos?: number; gap?: number;
}
/** A race in progress (or done), as the game, the HUD and the results read it. */
export interface RaceFlow {
  state: string; t: number; laps: number; entries: FlowEntry[];
  flags: number[];   // the times you crossed the line (the chequered flag)
  endT: number | null; results: FlowResult[] | null; graceT: number | null;
  firstHome: number | null; myPlace?: number;
  stage?: { finish: number } | null;
  step: (dt: number) => void; end: () => void;
}
/** What the step functions share: the flow and the race setup. */
interface FlowState {
  flow: RaceFlow; entries: FlowEntry[];
  total: number; laps: number;   // the lap length, m; the laps
  joker: JokerRule | null; stage: { finish: number } | null;
}

// (WAIT_TOP3 was 15 and STAGE_WAIT 10: you won and the results waited that long for cars far
// behind; owner 12-19 "a huge wait before results". Now the results close 1 s after YOU are home:
// a car that crosses in that second keeps its real time, the others are estimated as at any cut)
export const GRACE = 5, WAIT_TOP3 = 1, JOKER_LEFT = 0.6, DNF_X = 2, STAGE_WAIT = 1;
// the s a joker is guessed to cost an unfinished car where the venue has no measured cost
const JOKER_EST_S = 5;
// RALLY STAGE mode (stage = { finish }) (requirement: like real life — a time trial with staggered
// starts, each timed from their own start, so you can catch the car ahead or be caught): a car's
// time runs from crossing the start line (progress 0) to the finish distance. The event
// ends when YOU are through the finish and the rest are too, or STAGE_WAIT s later; a car still on
// the stage is ESTIMATED from its pace so far (elapsed / fraction of the stage done).

/**
 * Seconds of penalty an entry carries (track cuts, plus RX joker: none taken = +penalty, each
 * extra = +penalty).
 * @param state the race-flow state
 * @param entry the entry
 * @returns penalty seconds
 */
function addPenalty(state: FlowState, entry: FlowEntry) {
  const { joker } = state;
  // TRACK CUTS (main.ts trackCut): seconds, RX only; a compulsory pit stop missed (?pitstops)
  const cut = (entry.car._cutPen || 0) + (entry.car._pitPen || 0) + (entry.car._fuelPen || 0);
  if (!joker) return cut;
  const j = entry.car._jokers || 0;
  return cut + joker.penalty * (j === 0 ? 1 : j - 1);
}

/**
 * Race progress of an entry's car (-Infinity when it has none yet).
 * @param entry the entry
 * @returns progress in metres
 */
function raceProgressOf(entry: FlowEntry) {
  return entry.car._prog === undefined ? -Infinity : entry.car._prog;
}

/**
 * One car crosses the stage finish: its time, the first home, and your chequered flag.
 * @param flow the race flow
 * @param entry the finishing entry
 * @returns {void}
 */
function finishStageEntry(flow: RaceFlow, entry: FlowEntry) {
  entry.finish = flow.t;
  entry.time = entry.finish - entry.start!;
  entry.lapDone = 1;
  if (flow.firstHome == null) flow.firstHome = flow.t;
  if (entry.player) flow.flags.push(flow.t);
}

/**
 * Rally stage step: start and finish timing for every car, and the end of the event.
 * @param state the race-flow state
 * @returns {void}
 */
function stepStage(state: FlowState) {
  const { flow, entries, stage } = state;
  for (const entry of entries) {
    const prog = raceProgressOf(entry); if (!isFinite(prog)) continue;
    if (entry.start == null && prog >= 0) entry.start = flow.t;
    if (entry.start != null && entry.finish == null && prog >= stage!.finish) {
      finishStageEntry(flow, entry);
    }
  }
  const myEntry = entries.find((entry) => entry.player);
  if (myEntry && myEntry.finish != null && (entries.every((entry) => entry.finish != null)
    || flow.t - myEntry.finish >= STAGE_WAIT)) endRace(state);
}

/**
 * Lap bookkeeping step for a lapped race: lap times, best lap, finishes and flags.
 * @param state the race-flow state
 * @returns {void}
 */
function stepLaps(state: FlowState) {
  const { flow, entries, total, laps } = state;
  for (const entry of entries) {
    if (entry.finish != null) continue;
    const prog = raceProgressOf(entry); if (!isFinite(prog)) continue;
    const done = Math.floor(prog / total);
    // a lap completed: lap 1 runs from the green (the grid sits just behind the line, at
    // negative progress)
    if (done > entry.lapDone) {
      const lapTime = flow.t - entry.lapT0;
      entry.laps.push(lapTime);
      if (entry.best == null || lapTime < entry.best) entry.best = lapTime;
      entry.lapDone = done; entry.lapT0 = flow.t;
      // the chequered flag is for YOU crossing the line (requirement: only when you finish a race),
      // with your place on it
      if (done >= laps) {
        entry.finish = flow.t;
        if (flow.firstHome == null) flow.firstHome = flow.t;
        if (entry.player) {
          flow.myPlace = entries.filter((x) => x.finish != null).length;
          flow.flags.push(flow.t);
        }
      }
    }
  }
}

/**
 * Race state machine step: racing -> grace -> done.
 * @param state the race-flow state
 * @returns {void}
 */
function stepRaceState(state: FlowState) {
  const { flow, entries } = state;
  const home = entries.filter((entry) => entry.finish != null),
    need = Math.min(3, entries.length), myEntry = entries.find((entry) => entry.player);
  if (flow.state === 'racing' && home.length >= need) {
    flow.state = 'grace'; flow.graceT = flow.t;
  }
  if (flow.state === 'grace') {
    const meHome = !myEntry || myEntry.finish != null;
    // ALWAYS wait for the player (requirement: races should always wait for the player to finish
    // but cut the AI short as now); was: GRACE s after the top 3, then your time was estimated
    if (meHome) endRace(state);
  // you won; the rest of the top 3 are far behind
  } else if (myEntry && myEntry.finish != null && flow.t - myEntry.finish >= WAIT_TOP3) {
    endRace(state);
  }
}

/**
 * Advances the race by one sim step.
 * @param state the race-flow state
 * @param dt seconds
 * @returns {void}
 */
function stepRace(state: FlowState, dt: number) {
  const { flow, stage } = state;
  if (flow.state === 'done') return;
  flow.t += dt;
  if (stage) {
    stepStage(state);
    return;
  }
  stepLaps(state);
  stepRaceState(state);
}

// Below PROJ_MIN_SHARE of the course a car's own run says too little (its standing
// start is most of it) and the fallback is the whole answer; the run takes over linearly by
// PROJ_FULL_SHARE
const PROJ_MIN_SHARE = 0.05, PROJ_FULL_SHARE = 0.15;
// The PENALTY for not finishing (owner 12-15), a stage car's projection x this x the
// part of the stage it has not covered, so a projection is not quicker than the car would really
// have done: sized from the measured error of the projection (tools/scratch/dc-projerr.mjs)
const PROJ_PENALTY = 0.06;
// What a stage AI drives against its plan on average (measured: Croatia, Whaanga and
// Ouninpohja 1.03-1.07, dc-projerr.mjs; a stage can differ - Dakar 1 ran 0.97), the start value
// before the field has shown its own (fieldRatio)
export const STAGE_PLAN_RATIO = 1.05;
// the cars that must have shown their pace before the field's own ratio replaces the start value
const FIELD_RATIO_MIN = 3, FIELD_RATIO_SHARE = 0.15;

/**
 * The measured ratio moved toward the live field's median by the share the cars that drove carry
 * (n / (n + FIELD_RATIO_MIN)).
 * @param samples the driven cars' ratios
 * @param measured the ratio measured for the conditions
 * @returns the ratio
 */
function blendedRatio(samples: number[], measured: number): number {
  if (!samples.length) return measured;
  samples.sort((one, two) => one - two);
  const weight = samples.length / (samples.length + FIELD_RATIO_MIN);
  return measured + (samples[samples.length >> 1] - measured) * weight;
}

/**
 * The driven to planned time ratios the cars that drove show (finished from the line, or past
 * FIELD_RATIO_SHARE of the stage), each without its own skill part.
 * @param flow the race flow
 * @param finish the stage's length, m
 * @returns the ratios
 */
function ratioSamples(flow: RaceFlow, finish: number): number[] {
  const samples: number[] = [];
  for (const entry of flow.entries) {
    const car = entry.car, plan = car._predRaw;
    if (entry.player || entry.start == null || !(plan! > 0)) continue;
    let ratio = 0;
    if (entry.finish != null) ratio = car._stageTime == null && entry.time ? entry.time / plan! : 0;
    else if (car._predAt && raceProgressOf(entry) > FIELD_RATIO_SHARE * finish) {
      const planned = car._predAt(Math.min(finish, raceProgressOf(entry)));
      ratio = planned > 0 ? (flow.t - entry.start) / planned : 0;
    }
    if (ratio > 0) samples.push(ratio / (car._skillK ?? 1));
  }
  return samples;
}

/**
 * The ratio of driven to planned time the field of this stage is running at: the median of the
 * cars that drove, STAGE_PLAN_RATIO until FIELD_RATIO_MIN have; a car with no run of its own is
 * projected at it. With ?stagetiming the ratio measured for the conditions starts it and gives way
 * to the live field's as cars show theirs.
 * @param flow the race flow
 * @param finish the stage's length, m
 * @returns the ratio
 */
function fieldRatio(flow: RaceFlow, finish: number): number {
  const samples = ratioSamples(flow, finish);
  const measured = stageTimingNow()?.ratio;
  if (measured !== undefined) return blendedRatio(samples, measured);
  if (samples.length < FIELD_RATIO_MIN) return STAGE_PLAN_RATIO;
  samples.sort((one, two) => one - two);
  return samples[samples.length >> 1];
}

/**
 * The time a car's own run gives (elapsed / share of the course covered), blended with
 * the fallback (its prediction with its driver's spread, or the old estimate) while the share is
 * small; the fallback alone where there is no run to read (not started, or under PROJ_MIN_SHARE).
 * With no fallback (Infinity) the run is used alone.
 * @param elapsed s the car has been on the course (its start to now)
 * @param share the part of the course it has covered, 0..1
 * @param fallback the time to use where the run says too little (s, or Infinity)
 * @returns the projected course time, s
 */
export function projectedTime(elapsed: number, share: number, fallback: number): number {
  if (!(elapsed > 0) || !(share > PROJ_MIN_SHARE)) return fallback;
  return blendProjection(elapsed / Math.min(1, share), share, fallback);
}

/**
 * A projection from a car's own run, blended with the fallback while the share is small.
 * @param own the time its run gives, s
 * @param share the part of the course covered, 0..1
 * @param fallback the time to use where the run says too little (s, or Infinity)
 * @returns the projected course time, s
 */
function blendProjection(own: number, share: number, fallback: number): number {
  if (!isFinite(fallback)) return own;
  const weight = Math.min(1, Math.max(0, (share - PROJ_MIN_SHARE) / (PROJ_FULL_SHARE
    - PROJ_MIN_SHARE)));
  return fallback + (own - fallback) * weight;
}

/**
 * A stage car's projected time from its pace against ITS OWN PLAN over the part it has
 * covered, applied to the whole stage: the plan's total x elapsed / the plan's time to where it
 * is. A stage's early part is quicker than its twisty rest; the plan knows, a plain share does not.
 * Falls back as projectedTime does where the run says too little or the car has no plan.
 * @param car the car (its plan: _predRaw, _predAt)
 * @param elapsed s since its own start
 * @param covered m of the stage covered
 * @param finish the stage's length, m
 * @param fallback its prediction with its driver's spread, s
 * @returns the projected stage time, s
 */
export function plannedProjection(car: FlowCar, elapsed: number, covered: number,
  finish: number, fallback: number): number {
  const share = finish > 0 ? covered / finish : 0;
  if (!car._predAt || !(car._predRaw! > 0)) return projectedTime(elapsed, share, fallback);
  if (!(elapsed > 0) || !(share > PROJ_MIN_SHARE)) return fallback;
  const planned = car._predAt(Math.min(covered, finish));
  const own = planned > 0 ? car._predRaw! * elapsed / planned : elapsed / Math.min(1, share);
  return blendProjection(own, share, fallback);
}

/**
 * Estimated finish of a stage car still on the stage when the event ends.
 * @param state the race-flow state
 * @param entry the entry
 * @param finish the stage's finish distance, m
 * @returns {{t: number, extra: number}} time and penalty seconds
 */
function estimateStageFinish(state: FlowState, entry: FlowEntry, finish: number) {
  const { flow } = state, prog = raceProgressOf(entry), extra = entry.car._cutPen || 0;
  // (its fallback: its plan x the field's driven ratio x its own skill part)
  const predicted = (entry.car._predT || Infinity) * (entry.car._skillK ?? 1)
    * fieldRatio(flow, finish);
  const projected = plannedProjection(entry.car, entry.start == null ? 0 : flow.t - entry.start,
    prog, finish, predicted);
  // (the penalty for not finishing: the part of the stage still unknown x the measured error)
  const unknown = 1 - Math.max(0, Math.min(1, prog / finish));
  // (to the 1/100 s, as the times are: the table prints it as it is)
  const penalty = isFinite(projected) ? Math.round(PROJ_PENALTY * projected * unknown * 100) / 100
    : 0;
  return { t: projected, extra: extra + penalty };
}

/**
 * A stage car's estimated finish now (time and penalty seconds), as the results table gives it.
 * @param flow the race flow
 * @param entry the entry (not finished)
 * @param finish the stage's length, m
 * @returns the time and the penalty, s
 */
export function stageEstimate(flow: RaceFlow, entry: FlowEntry, finish: number) {
  return estimateStageFinish({ flow, entries: flow.entries, total: 0, laps: 1, joker: null,
    stage: { finish } }, entry, finish);
}

/**
 * The time a stage car is projected to have at a distance, where it has not got there
 * yet - its projected finish (with its penalty) spread over the stage by its own plan, so at the
 * finish it is the time the results table gives (game/stagepos.ts: the live place).
 * @param flow the race flow
 * @param entry the entry (not finished)
 * @param finish the stage's length, m
 * @param dist m from the start
 * @returns s from its own start (Infinity where nothing is known)
 */
export function projectedStageTimeAt(flow: RaceFlow, entry: FlowEntry, finish: number,
  dist: number): number {
  const car = entry.car, { t, extra } = stageEstimate(flow, entry, finish);
  const frac = finish > 0 ? Math.min(1, dist / finish) : 1,
    along = car._predAt && car._predRaw ? car._predAt(Math.min(dist, finish)) / car._predRaw : frac,
    elapsed = entry.start == null ? 0 : Math.max(0, flow.t - entry.start);
  return Math.max(elapsed, t * along) + extra * frac;
}

/**
 * Estimated finish of an entry still running when the race ends.
 * @param state the race-flow state
 * @param entry the entry
 * @returns {{t: number, extra: number}} time and penalty seconds
 */
function estimateFinish(state: FlowState, entry: FlowEntry) {
  const { flow, stage, total, laps, joker } = state;
  if (stage) return estimateStageFinish(state, entry, stage.finish);
  const prog = raceProgressOf(entry), left = Math.max(0, laps * total - prog);
  const pace = entry.laps.length ? total / entry.laps[entry.laps.length - 1] : Math.max(1,
    prog) / Math.max(1, flow.t);
  let estT = flow.t + left / Math.max(1, pace), extra = addPenalty(state, entry);
  // (its own run's pace over the whole race, the old estimate where the run is short)
  estT = projectedTime(flow.t, prog / Math.max(1, laps * total), estT);
  if (joker && (entry.car._jokers || 0) === 0 && left > JOKER_LEFT * total) {
    extra -= joker.penalty;
    // (the venue's measured cost, below 0 where its joker is the shorter way)
    estT += joker.estCost ?? JOKER_EST_S;
  }
  return { t: estT, extra };
}

/**
 * The order of two rows on EXACTLY the same total (owner 12-15): the player takes the
 * higher place; between AI a seeded pick (the car number hashed, so a replay matches).
 * @param rowA a row
 * @param rowB the other
 * @returns negative where rowA ranks ahead
 */
export function tieBreak(rowA: { player: boolean; num: number }, rowB: { player: boolean;
  num: number }): number {
  if (rowA.player !== rowB.player) return rowA.player ? -1 : 1;
  const hash = (num: number) => Math.imul((num | 0) ^ 0x5bd1e995, 0x9e3779b1) >>> 0;
  return hash(rowA.num) - hash(rowB.num);
}

/**
 * Ends the race and builds the classified results table into flow.results.
 * @param state the race-flow state
 * @returns {void}
 */
function endRace(state: FlowState) {
  const { flow, entries, stage } = state;
  flow.state = 'done'; flow.endT = flow.t;
  const rows: FlowResult[] = entries.map((entry) => {
    const est = entry.finish == null, outcome: { t: number; extra: number } = est
      ? estimateFinish(state, entry)
      : { t: (stage ? entry.time : entry.finish)!, extra: addPenalty(state, entry) };
    return { car: entry.car, player: entry.player, num: entry.car.num || 1,
      paint: entry.car.spec.paint, time: outcome.t, penalty: outcome.extra,
      total: outcome.t + outcome.extra, est,
      best: entry.best, laps: entry.lapDone, jokers: entry.car._jokers || 0,
        bill: Math.round(entry.car.dmgBill || 0) };
  });
  // DNF: an estimate more than DNF_X x the winner's time (parked, beached, wrong way) is not a
  // finish — classified last, as in real racing
  const win = Math.min(...rows.filter((row) => !row.est).map((row) => row.total));
  for (const row of rows) row.dnf = row.est
    && (!isFinite(row.total) || (isFinite(win) && row.total > DNF_X * win));
  rows.sort((rowA, rowB) => (Number(rowA.dnf) - Number(rowB.dnf))
    || (rowA.dnf ? rowB.laps - rowA.laps : rowA.total - rowB.total)
    || tieBreak(rowA, rowB));
  rows.forEach((row, i) => { row.pos = i + 1; row.gap = row.total - rows[0].total; });
  flow.results = rows;
  // the player's place on the results table (penalties in, stages too): the finish jingle's place
  // (game/menuflow.ts stepResults); a stage never set it, a lapped race set the crossing order
  const mine = rows.find((row) => row.player);
  if (mine) flow.myPlace = mine.pos;
}

/**
 * A stage car home before your green (game/grid.ts placeStageCar): finished at its start
 * plus its time, its time its result.
 * @param stage the stage, or null
 * @param entry the new entry
 * @returns the entry
 */
function homeBefore(stage: { finish: number } | null, entry: FlowEntry): FlowEntry {
  const time = entry.car._stageTime;
  if (!stage || time == null || entry.start == null) return entry;
  entry.finish = entry.start + time;
  entry.time = time;
  entry.lapDone = 1;
  return entry;
}

// cars: [{ car, player }]; total: lap length (m); laps; joker: LEVEL.joker or null
export function createRaceFlow({ cars, total, laps, joker = null, stage = null }: {
  cars: { car: FlowCar; player?: boolean }[]; total: number; laps: number;
  joker?: JokerRule | null; stage?: { finish: number } | null;
}): RaceFlow {
  const entries: FlowEntry[] = cars.map(({ car, player }) => homeBefore(stage,
    { car, player: !!player, lapDone: 0, lapT0: 0, laps: [], best: null, finish: null,
      start: stage && car._stageStart != null ? car._stageStart : null }));
  const flow = { state: 'racing', t: 0, laps, entries: entries, flags: [], endT: null,
    results: null, graceT: null, firstHome: null } as unknown as RaceFlow;   // step / end below
  // shared by the step functions: the flow object and the race setup
  const state: FlowState = { flow, entries, total, laps, joker, stage };
  flow.stage = stage;
  flow.step = (dt: number) => stepRace(state, dt);
  flow.end = () => endRace(state);
  return flow;
}
