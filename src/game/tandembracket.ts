// game/tandembracket.ts - THE TANDEM BRACKET (?driftevent, docs/specs/drift.md section 12): who
// qualifies for the battles, who meets whom, who wins a battle and where everyone finished. Pure
// data and rules, no game state: the flow is game/tandem.ts.
import { OMT_MARGIN } from '../ai/tandemJudge.ts';
import type { RunEnd } from '../ai/driftRun.ts';

// the most drivers in a bracket (Formula DRIFT's Top 16)
const MAX_BRACKET = 16;
// the most extra pairs of runs a drawn battle has (ONE MORE TIME)
const MAX_OMT = 1;

/** One run of a battle as its result. */
export interface BattleRun {
  lead: 0 | 1;           // which of the battle's two (a = 0, b = 1) led
  leadPts: number;
  chasePts: number;
  leadEnd: RunEnd | null;
  chaseEnd: RunEnd | null;
}

/** One battle: two entrants (index = qualifying rank - 1; -1 not yet known), their runs. */
export interface Battle {
  round: number;
  slot: number;
  a: number;
  b: number;
  runs: BattleRun[];
  winner: number;        // an entrant, -1 until decided
}

/**
 * The bracket's size: the largest power of two within the field, at most 16 (Top 16 / 8 / 4, and a
 * final alone for 2 or 3 drivers); none for a field of one.
 * @param count drivers who qualified (the field)
 * @returns 0, 2, 4, 8 or 16
 */
export function bracketSize(count: number): number {
  if (count < 2) return 0;
  let size = 2;
  while (size * 2 <= Math.min(count, MAX_BRACKET)) size *= 2;
  return size;
}

/**
 * The seeds in bracket order, the first against the last: 1 v 16, 8 v 9, 4 v 13 ... so the top
 * seeds meet last.
 * @param size the bracket's size
 * @returns seeds (1-based), each two in a row a battle
 */
export function seedOrder(size: number): number[] {
  let order = [1];
  while (order.length < size) {
    const total = order.length * 2 + 1;
    order = order.flatMap((seed) => [seed, total - seed]);
  }
  return order;
}

/**
 * The bracket's battles, every round: the first round's drivers are set, the rest not yet known.
 * @param size the bracket's size
 * @returns rounds of battles
 */
export function newRounds(size: number): Battle[][] {
  const order = seedOrder(size), rounds: Battle[][] = [];
  for (let round = 0, count = size / 2; count >= 1; round++, count /= 2) {
    rounds.push(Array.from({ length: count }, (_none, slot) => ({ round, slot,
      a: round ? -1 : order[2 * slot] - 1, b: round ? -1 : order[2 * slot + 1] - 1, runs: [],
      winner: -1 })));
  }
  return rounds;
}

/** @returns a round's name by the drivers left in it */
export function roundName(size: number, round: number): string {
  const left = size / 2 ** round;
  return left > 2 ? 'TOP ' + left : 'FINAL';
}

/** @returns each driver's battle total: its lead run's points and its chase run's, all runs */
export function totalsOf(battle: Battle): [number, number] {
  const sums: [number, number] = [0, 0];
  for (const run of battle.runs) {
    sums[run.lead] += run.leadPts;
    sums[1 - run.lead as 0 | 1] += run.chasePts;
  }
  return sums;
}

/**
 * Whether a battle is over, and who won: after its pair of runs the higher total wins; within
 * OMT_MARGIN points it is ONE MORE TIME (another pair, once); still within, the higher seed.
 * @param battle the battle
 * @returns 'a', 'b', 'omt' (run another pair) or null (runs still to do)
 */
export function decide(battle: Battle): 'a' | 'b' | 'omt' | null {
  const pairs = battle.runs.length / 2;
  if (pairs < 1 || pairs !== Math.floor(pairs)) return null;
  const [first, second] = totalsOf(battle), draw = Math.abs(first - second) < OMT_MARGIN;
  if (draw && pairs <= MAX_OMT) return 'omt';
  if (draw) return battle.a < battle.b ? 'a' : 'b';
  return first > second ? 'a' : 'b';
}

/**
 * Records a won battle in the next round.
 * @param rounds the bracket
 * @param battle the decided battle (winner set)
 */
export function advance(rounds: Battle[][], battle: Battle): void {
  const next = rounds[battle.round + 1]?.[battle.slot >> 1];
  if (!next) return;
  if (battle.slot % 2 === 0) next.a = battle.winner;
  else next.b = battle.winner;
}

/**
 * Where each driver finished: the winner, the final's loser, the semifinals' losers by seed and so
 * on, then those who did not make the bracket by their qualifying rank.
 * @param count the field
 * @param rounds the bracket (empty: none)
 * @returns driver indices, first place first
 */
export function placings(count: number, rounds: Battle[][]): number[] {
  const rank = new Map<number, number>();
  for (let idx = 0; idx < count; idx++) rank.set(idx, -1);
  for (const round of rounds) for (const battle of round) {
    if (battle.a < 0 || battle.b < 0) continue;
    for (const idx of [battle.a, battle.b]) {
      rank.set(idx, Math.max(rank.get(idx)!, battle.round + (battle.winner === idx ? 1 : 0)));
    }
  }
  const out = [...rank.keys()];
  out.sort((first, second) => (rank.get(second)! - rank.get(first)!) || first - second);
  return out;
}
