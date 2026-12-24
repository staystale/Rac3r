// game/tandem.ts - THE TANDEM BATTLES after the qualifying (docs/specs/drift.md 13):
// 12): the best qualifiers in a bracket (game/tandembracket.ts), a battle two runs (each driver
// leads once and chases once; a draw is ONE MORE TIME), the AI's battles computed in the background
// (both cars simulated together, game/tandemsim.ts), yours driven live with the other car on the
// track. The board between battles and the final sheet are the drift sheet's own table
// (game/tandemview.ts); no banner.
import { finishRun } from '../ai/driftRun.ts';
import { splitOf } from '../ai/driftJudge.ts';
import { rulesSeen } from '../guide.ts';
import { startHeld } from './order.ts';
import { readyPlayerCar } from './driftstart.ts';
import { game, shared } from './state.ts';
import { advance, bracketSize, decide, newRounds, roundName, totalsOf } from './tandembracket.ts';
import { bracketView } from './tandemview.ts';
import { chasePoints, judgePair, newPair, placePair, setChaseSplit, stepPairFor }
  from './tandemsim.ts';
import type { Battle } from './tandembracket.ts';
import type { BracketState, Entrant } from './tandemview.ts';
import type { PairRun, Side } from './tandemsim.ts';
import type { DriftHud } from './driftqual.ts';
import type { DriftEvent } from '../world/driftevent.ts';
import type { QualActions, QualView } from '../menu/driftsheet.ts';
import type { AiEntry, GameCar } from './state.ts';
import type { ResultRow } from '../menu/menutypes.ts';

// ms: how long the world shows the end of your run before the board comes up
const BOARD_DELAY_MS = 900;
// ms of each frame the background battles (and the rest of your run's pair) may take
const SIM_BUDGET_MS = 40;
// the runs of a battle, and the runs each pair of them is
const PAIR_RUNS = 2;

/** What the qualifying hands over: the drivers by rank. */
export interface Ranked { racer: ResultRow; entry: AiEntry | null; best: number }
/** What the board's and the sheet's buttons do besides your run. */
type EndActions = Omit<QualActions, 'start'>;

/** The battles in progress. */
interface Tandem extends BracketState {
  entries: (AiEntry | null)[];
  flat: Battle[];
  phase: 'board' | 'cards' | 'run' | 'ending' | 'finish' | 'sheet';
  pair: PairRun | null;
  live: boolean;                         // the pair in play is yours, in the world
  doneAt: number;
  last: string;                          // what your last run was, in words
  ui: { update: (view: QualView) => void } | null;
  simMs: number;
  actions: EndActions;
}

let tandem: Tandem | null = null;

/** Forgets the last bracket: a new qualifying begins. */
export function clearTandem(): void {
  tandem = null;
}

/** @returns the battle after the last decided one, or null */
function nextBattle(state: Tandem): Battle | null {
  return state.flat.find((each) => each.winner < 0 && each.a >= 0 && each.b >= 0) ?? null;
}

/** @returns the battle has you in it */
const hasYou = (state: Tandem, battle: Battle | null): boolean => !!battle
  && (battle.a === state.you || battle.b === state.you);

/** @returns who leads a battle's next run: its a on the first, b on the second, a on the OMT's */
const leadOf = (battle: Battle): number => (battle.runs.length % PAIR_RUNS === 0
  ? battle.a : battle.b);

/**
 * The qualifying is over: the bracket of the best, from the drivers by qualifying rank.
 * @param ranked the field, best first
 * @param actions what the buttons do
 * @returns false when there is no bracket (a field of one): the qualifying's sheet stays
 */
export function startTandem(ranked: Ranked[], actions: EndActions): boolean {
  tandem = null;
  const size = bracketSize(ranked.length);
  if (!size || !shared.menu) return false;
  const rounds = newRounds(size);
  const field: Entrant[] = ranked.map((each) => ({ racer: each.racer, best: each.best }));
  tandem = { field, size, rounds, flat: rounds.flat(), entries: ranked.map((each) => each.entry),
    you: ranked.findIndex((each) => each.racer.player), played: 0, total: size - 1, playing: null,
    phase: 'board', pair: null, live: false, doneAt: 0, last: '', ui: null, simMs: 0, actions };
  showBoard(tandem);
  return true;
}

/** @returns the view the board or the sheet shows now */
function viewOf(state: Tandem, isSheet: boolean): QualView {
  const next = nextBattle(state), turn = !isSheet && hasYou(state, next);
  const finishing = state.phase === 'finish';
  const wait = isSheet || (turn && !finishing) ? null : finishing
    ? 'FINISHING THE BATTLE RUN' : 'RUNNING THE BATTLES · ' + state.played + ' OF '
      + state.total + ' DONE';
  let line = state.last;
  let button: QualView['go'] = null;
  if (turn && next) {
    const run = next.runs.length, number = state.flat.indexOf(next) + 1;
    const youLead = leadOf(next) === state.you;
    line = 'BATTLE ' + number + ' · ' + roundName(state.size, next.round) + ' · V '
      + state.field[next.a === state.you ? next.b : next.a].racer.num + ' · RUN '
      + ((run % PAIR_RUNS) + 1) + ' OF ' + PAIR_RUNS + ' · YOU ' + (youLead ? 'LEAD' : 'CHASE')
      + (run >= PAIR_RUNS ? ' · ONE MORE TIME' : '');
    button = { label: run === 0 ? 'BATTLE ' + number + ' ▶' : run % PAIR_RUNS === 1 ? 'RUN 2 ▶'
      : 'ONE MORE TIME ▶', locked: finishing };
  } else if (!isSheet) button = { label: 'WAIT', locked: true };
  state.playing = next;
  return bracketView(state, line, wait, button, isSheet);
}

/** Opens the board (the menu) on the bracket as it stands. */
function showBoard(state: Tandem): void {
  if (!shared.menu) return;
  state.phase = 'board';
  shared.paused = true;
  state.ui = shared.menu.qualify(viewOf(state, false), { ...state.actions,
    start: () => beginBattleRun() });
}

/** The final sheet: the placings, the winner. */
function showSheet(state: Tandem): void {
  state.phase = 'sheet';
  state.ui = null;
  shared.paused = true;
  shared.menu?.qualifySheet(viewOf(state, true), { ...state.actions, start: () => undefined });
}

/**
 * A new run of a battle.
 * @param state the battles
 * @param battle the battle
 * @param live it is run in the world with you in it
 * @returns the pair
 */
function makePair(state: Tandem, battle: Battle, live: boolean): PairRun {
  const leadIdx = leadOf(battle), chaseIdx = leadIdx === battle.a ? battle.b : battle.a;
  const carOf = (idx: number) => state.field[idx].racer.car as GameCar;
  const number = state.flat.indexOf(battle) * 4 + battle.runs.length;
  const pair = newPair(carOf(leadIdx), state.entries[leadIdx], carOf(chaseIdx),
    state.entries[chaseIdx], number);
  state.live = live;
  placePair(pair);
  return pair;
}

/**
 * A run is done: its points in the battle; the battle decided, the winner on.
 * @param state the battles
 * @param battle the battle
 * @param pair the finished pair
 */
function recordRun(state: Tandem, battle: Battle, pair: PairRun): void {
  const lead = leadOf(battle) === battle.a ? 0 : 1;
  battle.runs.push({ lead, leadPts: pair.lead.run.points, chasePts: chasePoints(pair),
    leadEnd: pair.lead.run.end, chaseEnd: pair.chase.run.end });
  const result = decide(battle);
  if (result === 'a' || result === 'b') {
    battle.winner = result === 'a' ? battle.a : battle.b;
    advance(state.rounds, battle);
    state.played++;
  }
  if (hasYou(state, battle)) state.last = lastLine(state, battle, result);
}

/** @returns your last run in words, and the battle's result once it is decided */
function lastLine(state: Tandem, battle: Battle, result: ReturnType<typeof decide>): string {
  const mine = battle.a === state.you ? 0 : 1, run = battle.runs[battle.runs.length - 1];
  const number = state.flat.indexOf(battle) + 1;
  const led = (run.lead === mine);
  let text = 'BATTLE ' + number + ' · YOU ' + (led ? 'LED ' + run.leadPts : 'CHASED '
    + run.chasePts) + ' · THEM ' + (led ? 'CHASED ' + run.chasePts : 'LED ' + run.leadPts);
  const sums = totalsOf(battle);
  if (result === 'a' || result === 'b') {
    text += ' · ' + (battle.winner === state.you ? 'YOU WON ' : 'YOU LOST ') + sums[mine] + ' TO '
      + sums[1 - mine];
  } else if (result === 'omt') text += ' · A DRAW: ONE MORE TIME';
  return text;
}

/**
 * The AI's battles for the board's frame: from the next on, until it is your turn, the end or the
 * budget.
 * @param state the battles
 */
function simulate(state: Tandem): void {
  const until = performance.now() + SIM_BUDGET_MS;
  let changed = false;
  while (performance.now() < until) {
    const battle = nextBattle(state);
    if (!battle || hasYou(state, battle)) break;
    state.pair ??= makePair(state, battle, false);
    const sliceMs = performance.now();
    const isDone = stepPairFor(state.pair, until - sliceMs);
    state.simMs += performance.now() - sliceMs;
    if (!isDone) break;
    recordRun(state, battle, state.pair);
    state.pair = null;
    changed = true;
  }
  if (!changed) return;
  if (!nextBattle(state)) showSheet(state);
  else state.ui?.update(viewOf(state, false));
}

/** The board's button: your next run of your battle, behind the first-time cards. */
function beginBattleRun(): void {
  const state = tandem, battle = state && nextBattle(state);
  if (!state || !battle || !hasYou(state, battle)) return;
  state.pair = makePair(state, battle, true);
  const rival = state.entries[battle.a === state.you ? battle.b : battle.a];
  game.ai = rival ? [rival] : [];
  state.phase = 'cards';
  shared.paused = true;
  const setting = shared.settings.rules;
  const wants = setting === '1' || (setting !== '0' && !rulesSeen('tandem')
    && !navigator.webdriver);
  if (wants) shared.rulesPending = shared.rulesPending ? shared.rulesPending + '+tandem'
    : 'tandem';
}

/** Your run begins: the car on its start, the lights, the world running. */
function startLive(state: Tandem): void {
  readyPlayerCar(false);
  state.phase = 'run';
  shared.paused = false;
}

/** @returns your side of the pair in play */
function mySide(state: Tandem): Side | null {
  if (!state.pair || !state.live) return null;
  return state.pair.lead.entry === null ? state.pair.lead : state.pair.chase;
}

/**
 * Your run's judge, one physics step (game/driftqual.ts stepDriftRun).
 * @param dt the step, s
 */
export function stepTandemRun(dt: number): void {
  const state = tandem, mine = state && mySide(state);
  if (!state || !mine || state.phase !== 'run' || startHeld()) return;
  judgePair(state.pair!, dt);
  if (mine.run.end || state.pair!.done) {
    state.phase = 'ending';
    state.doneAt = performance.now();
  }
}

/** The RESET button ends your run (game/session.ts doReset). */
export function noteTandemReset(): void {
  const mine = tandem && mySide(tandem);
  if (tandem && tandem.phase === 'run' && mine) finishRun(mine.run, 'reset');
}

/**
 * The world is done with your run: its pair recorded, the other car off the track, the board.
 * @param state the battles
 */
function endLive(state: Tandem): void {
  const battle = nextBattle(state);
  if (battle && state.pair) recordRun(state, battle, state.pair);
  state.pair = null;
  state.live = false;
  game.ai = [];
  if (nextBattle(state)) showBoard(state);
  else showSheet(state);
}

/**
 * The tandem's frame (game/driftqual.ts stepDriftQual): the cards, your run's end, the field's
 * battles a slice a frame.
 * @param actions what the buttons do (the board is opened with them)
 */
export function stepTandem(actions: EndActions): void {
  const state = tandem;
  if (!state) return;
  state.actions = actions;
  if (state.phase === 'cards') {
    if (!shared.guide.active && !shared.guidePending && !shared.rulesPending) startLive(state);
  } else if (state.phase === 'ending') {
    if (performance.now() - state.doneAt < BOARD_DELAY_MS) return;
    if (state.pair!.done) {
      endLive(state);
      return;
    }
    // (your run is over, the other car's is not: its lap is run now, the world waits)
    showBoard(state);
    state.phase = 'finish';
    state.ui?.update(viewOf(state, false));
  } else if (state.phase === 'finish') {
    if (stepPairFor(state.pair!, SIM_BUDGET_MS)) endLive(state);
  } else if (state.phase === 'board') simulate(state);
}

/** @returns the battles are on (the pause menu's rules are the tandem's: game/menuflow.ts) */
export const tandemLive = (): boolean => !!tandem && tandem.phase !== 'sheet';

/**
 * The ask a live battle gives an AI car in the world (game/ai.ts aiWant): the lead's or the
 * chase's.
 * @param entry the AI
 * @returns its ask, or null when it is not in a live battle
 */
export function tandemAskFor(entry: AiEntry): DriftEvent | null {
  const state = tandem;
  if (!state || !state.pair || !state.live) return null;
  const side = [state.pair.lead, state.pair.chase].find((each) => each.entry === entry);
  return side ? side.ask : null;
}

/**
 * Your battle run for the HUD's score box: the role, the run, the points so far.
 * @returns the box's numbers, or null with no battles
 */
export function tandemHud(): DriftHud | null {
  const state = tandem;
  if (!state || state.phase === 'sheet') return null;
  const battle = state.live ? nextBattle(state) : null, mine = mySide(state);
  const number = (battle ? state.flat.indexOf(battle) : state.played) + 1;
  const role = mine === state.pair?.lead ? 'LEAD' : 'CHASE';
  let score = 0;
  if (mine && state.pair) {
    if (mine.run.end) score = role === 'LEAD' ? mine.run.points : chasePoints(state.pair);
    else if (role === 'LEAD') score = mine.run.event ? splitOf(mine.run.score.judge,
      mine.run.event).total : 0;
    else {
      setChaseSplit(state.pair);
      score = state.pair.chaseSplit.total;
    }
  }
  const run = battle ? (battle.runs.length % PAIR_RUNS) + 1 : 1;
  return { run, runs: PAIR_RUNS, score, best: null, battle: { n: number, role } };
}

/**
 * The battles as the tools read them (never the game).
 * @returns the phase, the battles with their runs; null when there are none
 */
export function tandemInfo() {
  const state = tandem;
  if (!state) return null;
  return { phase: state.phase, size: state.size, played: state.played, total: state.total,
    you: state.you, simMs: Math.round(state.simMs), live: state.live,
    battles: state.flat.map((each) => ({ round: each.round, a: each.a, b: each.b,
      winner: each.winner, runs: each.runs.map((run) => ({ ...run })) })),
    pair: state.pair ? { t: state.pair.t, done: state.pair.done, leadEnd: state.pair.lead.run.end,
      chaseEnd: state.pair.chase.run.end, contacts: state.pair.cj.contacts,
      passes: state.pair.cj.passes, prox: state.pair.cj.measS > 0
        ? state.pair.cj.proxSum / state.pair.cj.measS : 1, leadAlong: state.pair.lead.read.along,
      chaseAlong: state.pair.chase.read.along } : null };
}
