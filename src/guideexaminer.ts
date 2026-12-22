// guideexaminer.ts - THE EXAMINER'S WORDS IN THE WALKTHROUGH'S OWN BOX (?tcexaminer): the same
// pane, title face and body face as the guide's cards (guidestyle.ts bodyStyled), but nothing is
// dimmed, there are no buttons, the sim runs and every tap goes through. The box sits where no HUD
// piece is and as far from the middle of the screen (where the car is, the road ahead) as it
// can; the camera keeps the car out from under it as it does for the HUD (hud/keepclear.ts).
import { STYLED_BODY_FONT, STYLED_LINE_PX, STYLED_TITLE_PX, bodyStyled } from './guidestyle.ts';

/** A screen rectangle, css px. */
interface Rect { x: number; y: number; w: number; h: number }

// px: the box's widest, its padding, the gap kept to every HUD piece and to the screen's edge,
// and the step the free place is looked for in
const BOX_W = 280, PAD = 10, GAP = 8, EDGE = 12, SEARCH_STEP = 12;

// ms: the READING TIME of a line: a base and a share per character, held between a least and a
// most (a line of 40 letters is 3.6 s, of 90 is 6.6 s); then the box goes, and comes back for the
// next line (the cards, H, still hold every step)
const READ_BASE_MS = 1200, READ_PER_CHAR_MS = 60, READ_MIN_MS = 2500, READ_MAX_MS = 7000;

// the box drawn last frame (the camera keeps clear of it; null: none)
let lastBox: Rect | null = null;
// the words in hand and when they first showed, wall ms
let shownText: string | null = null, shownAtMs = 0;

/** @returns how long a line stays up, ms */
export const readingMs = (text: string): number => Math.max(READ_MIN_MS,
  Math.min(READ_MAX_MS, READ_BASE_MS + READ_PER_CHAR_MS * text.length));

/** @returns the box drawn last frame, or null (hud/keepclear.ts) */
export const examinerRect = (): Rect | null => lastBox;

/** Wraps words to a width with the context's font. */
function wrapWords(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const trial = line ? line + ' ' + word : word;
    if (line && ctx.measureText(trial).width > maxW) {
      out.push(line);
      line = word;
    } else line = trial;
  }
  if (line) out.push(line);
  return out;
}

/** @returns whether two rects overlap, the first grown by GAP all round */
const isNear = (box: Rect, other: Rect): boolean => box.x < other.x + other.w + GAP
  && other.x < box.x + box.w + GAP && box.y < other.y + other.h + GAP
  && other.y < box.y + box.h + GAP;

/**
 * The free place for a box: the one clear of every piece that is farthest from the screen's
 * middle; with none clear, the bottom middle.
 * @param size the box's width and height
 * @param pieces the HUD pieces
 * @param viewW the screen's width
 * @param viewH the screen's height
 * @returns the box
 */
function freePlace(size: { w: number; h: number }, pieces: Rect[], viewW: number,
  viewH: number): Rect {
  let best: Rect | null = null, bestFar = -1;
  for (let top = EDGE; top <= viewH - EDGE - size.h; top += SEARCH_STEP) {
    for (let left = EDGE; left <= viewW - EDGE - size.w; left += SEARCH_STEP) {
      const box = { x: left, y: top, w: size.w, h: size.h };
      if (pieces.some((piece) => isNear(box, piece))) continue;
      const far = Math.hypot(left + size.w / 2 - viewW / 2, top + size.h / 2 - viewH / 2);
      if (far > bestFar) {
        bestFar = far;
        best = box;
      }
    }
  }
  return best ?? { x: Math.round((viewW - size.w) / 2), y: viewH - EDGE - size.h, w: size.w,
    h: size.h };
}

/**
 * Draws what the examiner says (or nothing) and remembers where.
 * @param ctx canvas context
 * @param text the words, or null for none
 * @param title the box's title (TEACHER or EXAMINER)
 * @param pieces the HUD pieces the box keeps clear of (hud.keepout; the last box is left out)
 * @param viewW the screen's width, css px
 * @param viewH the screen's height, css px
 */
export function drawExaminer(ctx: CanvasRenderingContext2D, text: string | null, title: string,
  pieces: Rect[], viewW: number, viewH: number): void {
  const nowMs = performance.now();
  if (text !== shownText) {
    shownText = text;
    shownAtMs = nowMs;
  }
  if (!text || nowMs - shownAtMs > readingMs(text)) {
    lastBox = null;
    return;
  }
  ctx.save();
  ctx.font = STYLED_BODY_FONT;
  const width = Math.min(BOX_W, viewW - EDGE * 2);
  const lines = wrapWords(ctx, text, width - PAD * 2);
  const height = PAD + STYLED_TITLE_PX + 6 + lines.length * STYLED_LINE_PX + PAD;
  const others = pieces.filter((piece) => piece !== lastBox && piece.w > 0 && piece.h > 0);
  lastBox = freePlace({ w: width, h: height }, others, viewW, viewH);
  bodyStyled(ctx, title, lastBox, lines, PAD);
  ctx.restore();
}
