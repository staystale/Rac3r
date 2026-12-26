// guidegoal.ts - HOW THE GOAL CARD IS LAID OUT (guide.ts draws the pane, the title and the
// buttons): three blocks with room between them: what to do, then PASS IF and WHAT FAILS YOU under
// small coloured headings. The fails are a table: what on the left, its figure on the right in
// gold, a faint line between rows. On a low wide screen the fails stand beside the goal.
import { MENU_COL } from './menu/palette.ts';
import { STYLED_BODY_FONT, STYLED_LINE_PX } from './guidestyle.ts';
import type { CardFail } from './missions/goalfails.ts';

/** What a goal card says. */
export interface GoalView { what: string; pass: string; fails: CardFail[] }
/** A goal card laid out: the card's width, the height of its blocks and how to paint them. */
export interface GoalLayout {
  cardW: number; bodyH: number;
  paint: (ctx: CanvasRenderingContext2D, left: number, top: number) => void;
}
type Wrap = (ctx: CanvasRenderingContext2D, text: string, maxW: number) => string[];

const HEAD_FONT = '700 12px R3Head, monospace';
// px: the card upright, side by side, between the two columns, a heading's line, between blocks,
// a row of the fails
const TALL_W = 320, WIDE_W = 600, COLUMN_GAP = 28, HEAD_H = 19, BLOCK_GAP = 14, ROW_H = 21;
// a screen lower than this and wide enough gets the two columns, px
const LOW_H = 500;
const LINE_COLOUR = 'rgba(246,238,230,0.13)';

/** Paints a heading. */
function paintHead(ctx: CanvasRenderingContext2D, words: string, colour: string, left: number,
  top: number): void {
  ctx.font = HEAD_FONT;
  ctx.fillStyle = colour;
  ctx.fillText(words, left, top + HEAD_H / 2 - 1);
}

/** Paints the fails' table. */
function paintFails(ctx: CanvasRenderingContext2D, fails: CardFail[], left: number, top: number,
  width: number): void {
  paintHead(ctx, 'WHAT FAILS YOU', MENU_COL.bad, left, top);
  ctx.font = STYLED_BODY_FONT;
  fails.forEach((fail, row) => {
    const rowTop = top + HEAD_H + row * ROW_H;
    if (row) {
      ctx.fillStyle = LINE_COLOUR;
      ctx.fillRect(left, rowTop, width, 1);
    }
    ctx.fillStyle = MENU_COL.fg;
    ctx.fillText(fail.why, left, rowTop + ROW_H / 2 + 1);
    if (!fail.limit) return;
    ctx.fillStyle = MENU_COL.gold;
    ctx.textAlign = 'right';
    ctx.fillText(fail.limit, left + width, rowTop + ROW_H / 2 + 1);
    ctx.textAlign = 'left';
  });
}

/**
 * Lays a goal card out for the screen.
 * @param ctx canvas context
 * @param view what the card says
 * @param viewW view width, css px
 * @param viewH view height, css px
 * @param margin px kept clear round a card
 * @param pad card padding, css px
 * @param wrap the guide's word wrap
 * @returns the layout
 */
export function layGoal(ctx: CanvasRenderingContext2D, view: GoalView, viewW: number,
  viewH: number, margin: number, pad: number, wrap: Wrap): GoalLayout {
  const isWide = viewH < LOW_H && viewW >= WIDE_W + margin * 2;
  const cardW = isWide ? WIDE_W : Math.min(TALL_W, viewW - margin * 2), room = cardW - pad * 2;
  const width = isWide ? (room - COLUMN_GAP) / 2 : room;
  ctx.font = STYLED_BODY_FONT;
  const blocks = [{ head: '', colour: '', lines: wrap(ctx, view.what, width) },
    { head: 'PASS IF', colour: MENU_COL.good, lines: wrap(ctx, view.pass, width) }];
  const wordsH = blocks.reduce((sum, block) => sum + (block.head ? HEAD_H : 0)
    + block.lines.length * STYLED_LINE_PX, BLOCK_GAP);
  const failsH = HEAD_H + view.fails.length * ROW_H;
  return { cardW, bodyH: isWide ? Math.max(wordsH, failsH) : wordsH + BLOCK_GAP + failsH,
    paint(target, left, top) {
      target.textBaseline = 'middle';
      target.textAlign = 'left';
      let at = top;
      for (const block of blocks) {
        if (block.head) {
          paintHead(target, block.head, block.colour, left, at);
          at += HEAD_H;
        }
        target.font = STYLED_BODY_FONT;
        target.fillStyle = MENU_COL.fg;
        block.lines.forEach((line, row) => target.fillText(line, left,
          at + (row + 0.5) * STYLED_LINE_PX));
        at += block.lines.length * STYLED_LINE_PX + BLOCK_GAP;
      }
      paintFails(target, view.fails, isWide ? left + width + COLUMN_GAP : left, isWide ? top : at,
        width);
    } };
}
