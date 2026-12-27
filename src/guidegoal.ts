// guidegoal.ts - HOW THE GOAL CARD IS LAID OUT (guide.ts draws the pane and the buttons): the
// goal as a headline in the title face, as big as fits, its figures in gold; one line on how; then
// YOU FAIL FOR under a small red heading: the ways with a figure as a table (the figure on the
// right in gold, a faint line between rows), the others on one line.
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
// the headline's faces, biggest first, and its lines, px
const HEADLINES = [{ size: 24, line: 32 }, { size: 20, line: 28 }, { size: 16, line: 23 }];
// the title face takes its figures from another face, shorter: this much bigger they match
const FIGURE_GROW = 1.4;
const LINE_COLOUR = 'rgba(246,238,230,0.13)';

/** A headline's words and figures apart, each at its own size (a time's : and . are the words'). */
const runsOf = (words: string, size: number) => words.split(/(\d+|[:.])/).filter(Boolean)
  .map((text) => ({ text, isFigure: /^[\d:.]/.test(text),
    font: size * (/^\d/.test(text) ? FIGURE_GROW : 1) + 'px R3Title, monospace' }));

/** @returns a headline's width, px */
const widthOf = (ctx: CanvasRenderingContext2D, words: string, size: number): number =>
  runsOf(words, size).reduce((sum, run) => {
    ctx.font = run.font;
    return sum + ctx.measureText(run.text).width;
  }, 0);

/** @returns the headline in the biggest face it fits on one line, else wrapped in the smallest */
function layHeadline(ctx: CanvasRenderingContext2D, words: string, width: number) {
  const smallest = HEADLINES[HEADLINES.length - 1];
  const whole = HEADLINES.find((each) => widthOf(ctx, words, each.size) <= width);
  if (whole) return { ...whole, lines: [words] };
  const lines = [''];
  for (const word of words.split(' ')) {
    const last = lines.length - 1, trial = (lines[last] + ' ' + word).trim();
    if (lines[last] && widthOf(ctx, trial, smallest.size) > width) lines.push(word);
    else lines[last] = trial;
  }
  return { ...smallest, lines };
}

/** Paints a line of the headline: words in ember, figures in gold, on one baseline. */
function paintHeadline(ctx: CanvasRenderingContext2D, words: string, size: number, left: number,
  base: number): void {
  let from = left;
  ctx.textBaseline = 'alphabetic';
  for (const run of runsOf(words, size)) {
    ctx.font = run.font;
    ctx.fillStyle = MENU_COL.black;
    ctx.fillText(run.text, from + 2, base + 2);
    ctx.fillStyle = run.isFigure ? MENU_COL.gold : MENU_COL.title;
    ctx.fillText(run.text, from, base);
    from += ctx.measureText(run.text).width;
  }
  ctx.textBaseline = 'middle';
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
  const headline = layHeadline(ctx, view.head, width);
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
      headline.lines.forEach((words, row) => paintHeadline(target, words, headline.size, left,
        top + row * headline.line + headline.size));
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
