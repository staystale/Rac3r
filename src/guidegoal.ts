// guidegoal.ts - HOW THE GOAL CARD IS LAID OUT (guide.ts draws the pane and the buttons): the
// goal as a headline in the title face, as big as fits, one line on how, then YOU FAIL FOR under a small red heading: the ways with a figure as a
// table (the figure on the right in gold, a faint line between rows), the others on one line.
import { MENU_COL } from './menu/palette.ts';
import { STYLED_BODY_FONT, STYLED_LINE_PX } from './guidestyle.ts';
import type { CardFail } from './missions/goalfails.ts';

/** What a goal card says. */
export interface GoalView { head: string; how: string; fails: CardFail[] }
/** A goal card laid out: the height of its blocks and how to paint them. */
export interface GoalLayout {
  bodyH: number;
  paint: (ctx: CanvasRenderingContext2D, left: number, top: number) => void;
}
type Wrap = (ctx: CanvasRenderingContext2D, text: string, maxW: number) => string[];

const HEAD_FONT = '700 12px R3Head, monospace';
// px: a heading's line, between the two blocks, a row of the table, over the last line
const HEAD_H = 20, BLOCK_GAP = 14, ROW_H = 21, LAST_GAP = 4;
// the headline's faces, biggest first (the pixel face is sharp at eights), and its lines, px
const HEADLINES = [{ size: 24, line: 30 }, { size: 16, line: 22 }];
const LINE_COLOUR = 'rgba(246,238,230,0.13)';

/** @returns the headline in the biggest face it fits on one line, else wrapped in the smallest */
function layHeadline(ctx: CanvasRenderingContext2D, words: string, width: number, wrap: Wrap) {
  let font = '', lines: string[] = [], line = 0;
  for (const each of HEADLINES) {
    font = each.size + 'px R3Title, monospace';
    line = each.line;
    ctx.font = font;
    lines = wrap(ctx, words, width);
    if (lines.length === 1) break;
  }
  return { font, lines, line };
}

/** Paints a row of the table: its words, its figure on the right, the line under it. */
function paintRow(ctx: CanvasRenderingContext2D, fail: CardFail, left: number, top: number,
  width: number): void {
  ctx.fillStyle = MENU_COL.fg;
  ctx.fillText(fail.why, left, top + ROW_H / 2);
  ctx.fillStyle = MENU_COL.gold;
  ctx.textAlign = 'right';
  ctx.fillText(fail.limit ?? '', left + width, top + ROW_H / 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = LINE_COLOUR;
  ctx.fillRect(left, top + ROW_H - 1, width, 1);
}

/**
 * Lays a goal card out.
 * @param ctx canvas context
 * @param view what the card says
 * @param width px between the card's paddings
 * @param wrap the guide's word wrap
 * @returns the layout
 */
export function layGoal(ctx: CanvasRenderingContext2D, view: GoalView, width: number,
  wrap: Wrap): GoalLayout {
  const headline = layHeadline(ctx, view.head, width, wrap);
  ctx.font = STYLED_BODY_FONT;
  const how = wrap(ctx, view.how, width), rows = view.fails.filter((fail) => fail.limit);
  const last = wrap(ctx, view.fails.filter((fail) => !fail.limit).map((fail) => fail.why)
    .join(' · '), width);
  const howTop = headline.lines.length * headline.line + 2;
  const rowsTop = howTop + how.length * STYLED_LINE_PX + BLOCK_GAP + HEAD_H;
  const lastTop = rowsTop + rows.length * ROW_H + (rows.length ? LAST_GAP : 0);
  return { bodyH: lastTop + last.length * STYLED_LINE_PX,
    paint(target, left, top) {
      target.textBaseline = 'middle';
      target.textAlign = 'left';
      target.font = headline.font;
      headline.lines.forEach((words, row) => {
        const lineY = top + (row + 0.5) * headline.line;
        target.fillStyle = MENU_COL.black;
        target.fillText(words, left + 2, lineY + 2);
        target.fillStyle = MENU_COL.title;
        target.fillText(words, left, lineY);
      });
      target.font = HEAD_FONT;
      target.fillStyle = MENU_COL.bad;
      target.fillText('YOU FAIL FOR', left, top + rowsTop - HEAD_H / 2 - 1);
      target.font = STYLED_BODY_FONT;
      rows.forEach((fail, row) => paintRow(target, fail, left, top + rowsTop + row * ROW_H, width));
      target.fillStyle = MENU_COL.fg;
      const lines = (words: string[], from: number) => words.forEach((line, row) =>
        target.fillText(line, left, top + from + (row + 0.5) * STYLED_LINE_PX));
      lines(how, howTop);
      lines(last, lastTop);
    } };
}
