// game/tandemview.ts - WHAT THE TANDEM BOARD AND SHEET SHOW (?driftevent, docs/specs/drift.md
// section 13): the bracket as the drift sheet's own table (menu/driftsheet.ts QualView): a row a
// driver, its qualifying best, then a column a round with its battle's points. One results system:
// no new widget, no banner.
import { LEVEL } from '../world/state.ts';
import { placings, roundName, totalsOf } from './tandembracket.ts';
import type { Battle } from './tandembracket.ts';
import type { QualCell, QualRun, QualView } from '../menu/driftsheet.ts';
import type { ResultRow } from '../menu/menutypes.ts';

/** A driver of the battles: its sheet row and its qualifying best. */
export interface Entrant { racer: ResultRow; best: number }

/** What the view reads of the bracket. */
export interface BracketState {
  field: Entrant[];          // by qualifying rank
  size: number;
  rounds: Battle[][];
  you: number;               // your index, -1 when you are not in the field's bracket
  played: number;            // battles decided
  total: number;             // battles in the bracket
  playing: Battle | null;    // the battle in play
}

/**
 * One driver's cell for a round: its battle's points and who it met.
 * @param state the bracket
 * @param idx the driver
 * @param round the round
 * @returns the cell
 */
function roundCell(state: BracketState, idx: number, round: number): QualRun {
  const battle = state.rounds[round].find((each) => each.a === idx || each.b === idx);
  if (!battle) return { big: '-', small: '' };
  const other = battle.a === idx ? battle.b : battle.a;
  const rival = other >= 0 ? state.field[other].racer : null;
  const versus = rival ? 'V ' + (rival.player ? 'YOU' : rival.num) : '';
  if (!battle.runs.length) return { big: '-', small: versus };
  const sums = totalsOf(battle), mine = sums[battle.a === idx ? 0 : 1];
  const tag = battle.winner < 0 ? (battle === state.playing ? 'LIVE' : '...')
    : battle.winner === idx ? 'WON' : 'LOST';
  return { big: String(mine), small: tag + ' ' + versus };
}

/**
 * The bracket as the sheet's table.
 * @param state the bracket
 * @param line the status line when it is your turn
 * @param wait the status line while the field's battles are run, or null
 * @param button your next run's button, or null
 * @param isSheet the last battle is done
 * @returns the view
 */
export function bracketView(state: BracketState, line: string, wait: string | null,
  button: QualView['go'], isSheet: boolean): QualView {
  const order = placings(state.field.length, state.rounds);
  const heads = ['POS', 'CAR', 'QUAL', ...state.rounds.map((_none, round) =>
    roundName(state.size, round))];
  const rows: QualCell[] = order.map((idx, place) => ({
    racer: { ...state.field[idx].racer, pos: place + 1 }, best: String(state.field[idx].best),
    runs: state.rounds.map((_none, round) => roundCell(state, idx, round)) }));
  const final = state.rounds[state.rounds.length - 1][0];
  const winner = final.winner >= 0 ? state.field[final.winner].racer : null;
  return { title: isSheet ? 'TANDEM RESULT' : 'TANDEM BATTLES',
    sub: LEVEL.name + ' · TOP ' + state.size + ' · ' + state.played + ' OF ' + state.total
      + ' BATTLES' + (isSheet && winner ? ' · WINNER ' + winner.num : ''),
    line, rows, wait, go: button, youPlace: Math.max(1, order.indexOf(state.you) + 1), heads };
}
