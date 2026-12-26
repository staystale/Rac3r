// render/trophyprop.ts - A TROPHY STANDING OUTSIDE YOUR HOME (?trophyhome): seen from above in the
// game's own sprite scale (17.3 px a metre, so about a metre across), a square plinth with the
// cup's round top on it and the place's number on its front, or, for a diamond, the cut gem. Gold,
// silver, bronze and the diamond are plainly different at a glance. The sprites are painted once
// each; the shadow falls down and to the right as the cars' and the tyre stacks' do.
import type { MakeSprite } from './tyresprite.ts';
import type { RenderCone } from './types.ts';

// sprite px: the sprite's side and the plinth's
const SIDE_PX = 15, PLINTH_PX = 13;
// how dark the shadow is and how far it falls, sprite px
const SHADOW_ALPHA = 0.35, SHADOW_FALL_PX = 2;

/** The cup's metal by place: its body, its light side and its dark side. */
const METAL: Record<string, [string, string, string]> = {
  '1': ['#ffc928', '#fff0a0', '#c07c10'], '2': ['#c4ccd8', '#ffffff', '#7c8698'],
  '3': ['#d08444', '#f4b880', '#8c4c20'] };

// the digits 1 to 3, 3 px wide and 5 high
const DIGITS: Record<string, string[]> = {
  '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['##.', '..#', '.#.', '#..', '###'],
  '3': ['##.', '..#', '.#.', '..#', '##.'] };

// the gem's rows from its top, each [first column, last column]: a cut stone
const GEM_ROWS: [number, number][] = [[6, 8], [4, 10], [3, 11], [4, 10], [5, 9], [6, 8], [7, 7]];
// the gem's facet tints, round and round
const GEM_TINTS = ['#ffffff', '#c9f1ff', '#ffc2e6', '#c7a6ff', '#8ef0ff', '#a6ffd6'];

/**
 * Paints the plinth: a square of the menu's dark wood with a light edge, in a trim colour.
 * @param ctx the sprite's context
 * @param trim the plinth's edge colour (gold for the diamond)
 */
function paintPlinth(ctx: CanvasRenderingContext2D, trim: string): void {
  ctx.fillStyle = '#1a1218';
  ctx.fillRect(1, 1, PLINTH_PX, PLINTH_PX);
  ctx.fillStyle = trim;
  ctx.fillRect(2, 2, PLINTH_PX - 2, PLINTH_PX - 2);
  ctx.fillStyle = '#4a3440';
  ctx.fillRect(3, 3, PLINTH_PX - 4, PLINTH_PX - 4);
}

/**
 * Paints a cup from above: the round rim in the place's metal, the dark hollow, a handle on each
 * side and a glint, over the plinth, then the place's number under it.
 * @param ctx the sprite's context
 * @param place 1, 2 or 3
 */
function paintCup(ctx: CanvasRenderingContext2D, place: string): void {
  const [body, light, dark] = METAL[place] ?? METAL['3'];
  paintPlinth(ctx, '#7a5868');
  for (let row = -3; row <= 3; row++) for (let col = -3; col <= 3; col++) {
    const reach = row * row + col * col;
    if (reach > 11) continue;
    ctx.fillStyle = reach > 6 ? body : reach > 2 ? '#1a1218' : dark;
    ctx.fillRect(7 + col, 5 + row, 1, 1);
  }
  ctx.fillStyle = body;
  for (const side of [-5, 5]) ctx.fillRect(7 + side, 4, 1, 3);
  ctx.fillStyle = dark;
  for (const side of [-4, 4]) ctx.fillRect(7 + side, 5, 1, 1);
  ctx.fillStyle = light;
  ctx.fillRect(5, 3, 2, 1);
  ctx.fillRect(5, 4, 1, 1);
  ctx.fillStyle = body;
  (DIGITS[place] ?? DIGITS['3']).forEach((line, row) => [...line].forEach((cell, col) => {
    if (cell === '#') ctx.fillRect(6 + col, 9 + row, 1, 1);
  }));
}

/**
 * Paints the diamond: a cut gem of rainbow facets with white sparkles, on a gold-trimmed plinth.
 * @param ctx the sprite's context
 */
function paintGem(ctx: CanvasRenderingContext2D): void {
  paintPlinth(ctx, '#ffc928');
  GEM_ROWS.forEach(([first, last], row) => {
    for (let col = first; col <= last; col++) {
      ctx.fillStyle = GEM_TINTS[(col + row * 2) % GEM_TINTS.length];
      ctx.fillRect(col, 2 + row, 1, 1);
    }
  });
  ctx.fillStyle = '#6fc6f2';
  ctx.fillRect(7, 9, 1, 1);
  ctx.fillStyle = '#ffffff';
  for (const [col, row] of [[3, 3], [11, 4], [10, 11], [4, 11]]) ctx.fillRect(col, row, 1, 1);
}

/**
 * Draws a home trophy at the origin (the context is at its place).
 * @param ctx the screen context
 * @param unit screen px per sprite px
 * @param cone the trophy: its `num` is "1", "2", "3" or "D" (the diamond)
 * @param make the sprite cache
 * @returns true (it was drawn)
 */
export function drawHomeTrophy(ctx: CanvasRenderingContext2D, unit: number, cone: RenderCone,
  make: MakeSprite): boolean {
  const kind = cone.num ?? '3';
  const sprite = make('home-trophy|' + kind, SIDE_PX, (paint) => {
    if (kind === 'D') paintGem(paint);
    else paintCup(paint, kind);
  });
  ctx.globalAlpha = SHADOW_ALPHA;
  ctx.fillStyle = '#000';
  ctx.fillRect((SHADOW_FALL_PX - PLINTH_PX / 2) * unit, (SHADOW_FALL_PX - PLINTH_PX / 2) * unit,
    PLINTH_PX * unit, PLINTH_PX * unit);
  ctx.globalAlpha = 1;
  ctx.drawImage(sprite.c, -sprite.size / 2 * unit, -sprite.size / 2 * unit, sprite.size * unit,
    sprite.size * unit);
  return true;
}
