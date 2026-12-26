// menu/roomfurn.ts - THE FURNITURE THE TROPHIES STAND ON (?trophyhome): one kind to a room, the
// same on every row, the same length, height and spacing: the caravan's plank on two stacks of
// bricks; the flat's white flat-pack shelf; the terraced house's varnished wood shelf; the semi's
// glass shelf in a wood cabinet; the detached's slim wall shelf with a lamp over every trophy; the
// mansion's marble plinths; the Carstle's gold-edged stone alcoves between torches. One row each,
// painted into the room's canvas (menu/roomlayout.ts) in art pixels.
import { blit } from './roomart.ts';
import type { Surface } from './roomart.ts';

/** One row of trophies: where it stands, its trophies' middles and where it sits in the stack. */
export interface RowBox {
  left: number; right: number;   // the board's ends
  base: number;   // the board's top row: the trophies' feet
  slots: number[];   // the trophies' middle columns
  index: number; rows: number;   // this row's place among all
}

/** How thick a board is and how much room the furniture takes under it, art pixels. */
export const SURFACE: Record<Surface, { thick: number; under: number }> = {
  plank: { thick: 4, under: 12 }, bookcase: { thick: 3, under: 8 }, wood: { thick: 4, under: 10 },
  glass: { thick: 3, under: 8 }, floating: { thick: 3, under: 9 },
  plinth: { thick: 4, under: 24 }, alcove: { thick: 4, under: 12 } };

type Area = [number, number, number, number];
const fill = (ctx: CanvasRenderingContext2D, colour: string, area: Area): void => {
  ctx.fillStyle = colour;
  ctx.fillRect(...area);
};

/** A plank on two stacks of bricks, bowed a little in the middle. */
function paintPlank(ctx: CanvasRenderingContext2D, box: RowBox): void {
  for (const left of [box.left + 3, box.right - 11]) {
    for (let row = 0; row < 3; row++) {
      for (let course = 0; course < 8; course += 4) {
        const across = left + (row % 2) * 2 + course - (course ? 2 : 0);
        fill(ctx, '#a8402c', [across, box.base + 6 + row * 4, 4, 3]);
      }
    }
    fill(ctx, '#7a2a1c', [left, box.base + 6, 1, 12]);
  }
  fill(ctx, '#a89478', [box.left, box.base, box.right - box.left, 1]);
  fill(ctx, '#7a6a50', [box.left, box.base + 1, box.right - box.left, 2]);
  fill(ctx, '#4a3c2c', [box.left, box.base + 3, box.right - box.left, 1]);
}

/** The flat-pack shelf: white board, white sides, a fibreboard back, a screw head at each end. */
function paintBookcase(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const top = box.base - 44, pitch = 44 + SURFACE.bookcase.thick + 13 + SURFACE.bookcase.under;
  fill(ctx, '#c8b890', [box.left, top, box.right - box.left, pitch]);
  fill(ctx, '#e6e2d8', [box.left - 3, top, 3, pitch]);
  fill(ctx, '#e6e2d8', [box.right, top, 3, pitch]);
  fill(ctx, '#a8a498', [box.left - 1, top, 1, pitch]);
  fill(ctx, '#a8a498', [box.right, top, 1, pitch]);
  fill(ctx, '#f6f2ea', [box.left, box.base, box.right - box.left, 3]);
  fill(ctx, '#a8a498', [box.left, box.base + 3, box.right - box.left, 1]);
  fill(ctx, '#8a8678', [box.left + 2, box.base + 1, 1, 1]);
  fill(ctx, '#8a8678', [box.right - 3, box.base + 1, 1, 1]);
}

/** The varnished wood shelf: a dark board with a lighter edge and a bracket at each end. */
function paintWood(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const wide = box.right - box.left;
  fill(ctx, '#a87c58', [box.left, box.base, wide, 1]);
  fill(ctx, '#6b4a32', [box.left, box.base + 1, wide, 3]);
  fill(ctx, '#3a2418', [box.left, box.base + 4, wide, 1]);
  for (const col of [box.left + 4, box.right - 8]) {
    for (let step = 0; step < 5; step++) {
      fill(ctx, '#4a3020', [col + step, box.base + 5 + step, 4 - step, 1]);
    }
  }
}

/** One level of the semi's glass-fronted cabinet: wood sides, a mirror back, a glass shelf. */
function paintGlass(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const top = box.base - 44, pitch = 44 + SURFACE.glass.thick + 13 + SURFACE.glass.under;
  fill(ctx, '#c8d4d0', [box.left, top, box.right - box.left, pitch]);
  ctx.globalAlpha = 0.35;
  for (let col = box.left + 6; col < box.right; col += 18) {
    for (let row = 0; row < pitch; row++) {
      fill(ctx, '#ffffff', [col + Math.floor(row / 3), top + row, 2, 1]);
    }
  }
  ctx.globalAlpha = 1;
  fill(ctx, '#4a3226', [box.left - 4, top, 4, pitch]);
  fill(ctx, '#4a3226', [box.right, top, 4, pitch]);
  fill(ctx, '#aee0f0', [box.left, box.base, box.right - box.left, 3]);
  fill(ctx, '#e8fbff', [box.left, box.base, box.right - box.left, 1]);
  fill(ctx, '#5a90a8', [box.left, box.base + 3, box.right - box.left, 1]);
  if (box.slots.length % 2 === 0) {
    const half = box.slots.length / 2;
    const gap = Math.round((box.slots[half - 1] + box.slots[half]) / 2);
    fill(ctx, '#4a3226', [gap, top, 1, pitch]);
    fill(ctx, '#ffe680', [gap - 2, top + 20, 1, 4]);
  }
}

/** A slim black wall shelf with a lamp and its cone of light over every trophy. */
function paintFloating(ctx: CanvasRenderingContext2D, box: RowBox): void {
  fill(ctx, '#15151e', [box.left, box.base, box.right - box.left, 3]);
  fill(ctx, '#6a6a88', [box.left, box.base, box.right - box.left, 1]);
  for (const col of box.slots) {
    ctx.fillStyle = '#fff2c0';
    for (let row = 0; row < 44; row++) {
      ctx.globalAlpha = 0.04 + row * 0.0016;
      const half = 3 + Math.floor(row / 2.4);
      ctx.fillRect(col - half, box.base - 48 + row, half * 2 + 1, 1);
    }
    ctx.globalAlpha = 1;
    blit(ctx, 'spot', col - 1, box.base - 52);
  }
}

/** A marble plinth under every trophy: a gold-edged slab, a veined body and a wider foot. */
function paintPlinth(ctx: CanvasRenderingContext2D, box: RowBox): void {
  for (const col of box.slots) {
    fill(ctx, '#ffc928', [col - 22, box.base, 44, 1]);
    fill(ctx, '#e8e8f0', [col - 22, box.base + 1, 44, 3]);
    fill(ctx, '#d6d8e0', [col - 20, box.base + 4, 40, 19]);
    fill(ctx, '#8a8da0', [col + 16, box.base + 4, 4, 19]);
    for (let row = 5; row < 22; row += 3) {
      fill(ctx, '#b0b4c4', [col - 19 + (row % 2) * 9, box.base + row, 5, 1]);
    }
    fill(ctx, '#ffc928', [col - 22, box.base + 23, 44, 1]);
    fill(ctx, '#e8e8f0', [col - 22, box.base + 24, 44, 2]);
  }
}

/** A gold-edged stone alcove behind every trophy, an arched niche with a slab, torches between. */
function paintAlcove(ctx: CanvasRenderingContext2D, box: RowBox): void {
  for (const col of box.slots) {
    fill(ctx, '#2e2d36', [col - 20, box.base - 50, 40, 50]);
    fill(ctx, '#ffc928', [col - 22, box.base - 52, 44, 2]);
    fill(ctx, '#ffc928', [col - 22, box.base - 52, 2, 52]);
    fill(ctx, '#ffc928', [col + 20, box.base - 52, 2, 52]);
    for (let step = 0; step < 6; step++) {
      fill(ctx, '#8a6a20', [col - 20 + step, box.base - 50 + (5 - step), 1, 1]);
      fill(ctx, '#8a6a20', [col + 19 - step, box.base - 50 + (5 - step), 1, 1]);
    }
    fill(ctx, '#6a6674', [col - 22, box.base, 44, 4]);
    fill(ctx, '#ffc928', [col - 22, box.base, 44, 1]);
  }
  const gaps = [box.left - 6, ...box.slots.slice(1).map((col, index) => Math.round((col
    + box.slots[index]) / 2)), box.right + 6];
  for (const col of gaps) {
    ctx.fillStyle = '#ffb050';
    for (let ring = 3; ring >= 1; ring--) {
      ctx.globalAlpha = 0.1;
      ctx.fillRect(col - ring * 4, box.base - 34 - ring * 4, ring * 8 + 1, ring * 8 + 8);
    }
    ctx.globalAlpha = 1;
    blit(ctx, 'torch', col - 1, box.base - 30);
  }
}

const PAINTERS: Record<Surface, (ctx: CanvasRenderingContext2D, box: RowBox) => void> = {
  plank: paintPlank, bookcase: paintBookcase, wood: paintWood, glass: paintGlass,
  floating: paintFloating, plinth: paintPlinth, alcove: paintAlcove };

/**
 * Paints one row's furniture.
 * @param ctx the room's context
 * @param kind what the row is
 * @param box the row
 */
export function paintSurface(ctx: CanvasRenderingContext2D, kind: Surface, box: RowBox): void {
  PAINTERS[kind](ctx, box);
}
