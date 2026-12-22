// world/dressreplace.ts - A SPONSOR BOARD WHERE AN OLD LABEL BOARD STOOD (?trackdressing with
// ?stagesigns): the old-style dark label boards (SPECTATORS, a place name, FINISH, RAC3R...) are
// not drawn under ?stagesigns; where one marked something, a sponsor board stands at its spot,
// along the road as it was, as big as fits. A road warning (STOP, CREST, JUMP, DIP) has none:
// the crest signs warn, and a built jump gets no sign.
import { isWarningLabel } from '../sponsorboards.ts';
import { awayFromRoad, layBoard } from './dressctx.ts';
import type { DressCtx } from './dressctx.ts';
import type { Prop } from './types.ts';

// m: the widths tried (the art's own, then half), how far the spot is slid along the old board's
// line, and how far outward from the road it is pushed
const WIDTHS_M = [18, 9], SLIDES_M = [0, 4, -4, 8, -8, 12, -12], PUSHES_M = [0, 1.5, 3, 5, 8];

/**
 * Lays a sponsor board in place of one old board, if one stands clear.
 * @param ctx the dressing
 * @param old the old board
 * @returns true when laid
 */
function replaceOne(ctx: DressCtx, old: Prop): boolean {
  const [awayX, awayY] = awayFromRoad(ctx.sub, old.x, old.y);
  const rot = old.rot || 0, widest = Math.min(WIDTHS_M[0], old.signW ?? WIDTHS_M[0]);
  for (const width of [widest, ...WIDTHS_M.filter((each) => each < widest)]) {
    for (const slide of SLIDES_M) {
      for (const push of PUSHES_M) {
        const spot = { x: old.x + awayX * push + Math.cos(rot) * slide,
          y: old.y + awayY * push + Math.sin(rot) * slide, rot };
        if (!layBoard(ctx, spot, width)) continue;
        ctx.laid[ctx.laid.length - 1].repl = old.label;
        return true;
      }
    }
  }
  return false;
}

/**
 * Replaces the old label boards that marked something with sponsor boards.
 * @param ctx the dressing
 * @param olds the old boards the level had
 * @returns how many were replaced
 */
export function replaceOldBoards(ctx: DressCtx, olds: Prop[]): number {
  let replaced = 0;
  for (const old of olds) {
    if (!isWarningLabel(old.label) && replaceOne(ctx, old)) replaced++;
  }
  return replaced;
}
