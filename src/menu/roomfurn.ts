// menu/roomfurn.ts - THE FURNITURE THE TROPHIES STAND ON (?trophyhome): the caravan's sagging
// plank on two bricks, an upturned crate and a tea-stained worktop; the flat's wonky flat-pack
// bookcase; the front room's mantelpiece with its fire; the semi's glass cabinet; the detached's
// lit wall shelves; the mansion's marble plinths; the Carstle's stone alcoves between torches. One
// row each, painted into the room's canvas (menu/roomlayout.ts) in art pixels.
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
  plank: { thick: 4, under: 12 }, crate: { thick: 3, under: 10 }, worktop: { thick: 4, under: 16 },
  bookcase: { thick: 3, under: 8 }, mantel: { thick: 5, under: 24 }, sideboard: { thick: 4,
    under: 14 }, sill: { thick: 3, under: 9 }, glass: { thick: 3, under: 8 }, floating: { thick: 3,
    under: 9 }, plinth: { thick: 4, under: 24 }, alcove: { thick: 4, under: 12 } };

// art pixels a plank sags in the middle
const SAG = 3;

type Area = [number, number, number, number];
const fill = (ctx: CanvasRenderingContext2D, colour: string, area: Area): void => {
  ctx.fillStyle = colour;
  ctx.fillRect(...area);
};

/**
 * How far a trophy sinks on a sagging plank (0 at the ends, SAG in the middle).
 * @param box the row
 * @param col the trophy's column
 * @returns art pixels down
 */
export function sagAt(box: RowBox, col: number): number {
  const half = (box.right - box.left) / 2, off = (col - (box.left + box.right) / 2) / half;
  return Math.round(SAG * (1 - off * off));
}

/** A plank on two stacks of bricks, bowed in the middle. */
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
  for (let col = box.left; col < box.right; col++) {
    const down = sagAt(box, col);
    fill(ctx, '#a89478', [col, box.base + down, 1, 1]);
    fill(ctx, '#7a6a50', [col, box.base + down + 1, 1, 2]);
    fill(ctx, '#4a3c2c', [col, box.base + down + 3, 1, 1]);
  }
}

/** An upturned crate: slats, a lighter lid edge, a few nails. */
function paintCrate(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const wide = box.right - box.left;
  fill(ctx, '#c89058', [box.left, box.base, wide, 3]);
  fill(ctx, '#a8703a', [box.left, box.base + 3, wide, 10]);
  for (let col = box.left + 6; col < box.right - 3; col += 7) {
    fill(ctx, '#6b4a32', [col, box.base + 3, 1, 10]);
    fill(ctx, '#3a2418', [col - 1, box.base + 4, 1, 1]);
    fill(ctx, '#3a2418', [col - 1, box.base + 11, 1, 1]);
  }
  fill(ctx, '#4a3020', [box.left, box.base + 12, wide, 1]);
}

/** A tea-stained worktop on cupboard doors, a mug and an ashtray at its ends. */
function paintWorktop(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const wide = box.right - box.left;
  fill(ctx, '#8a8070', [box.left, box.base, wide, 4]);
  fill(ctx, '#4a4438', [box.left, box.base + 4, wide, 1]);
  ctx.globalAlpha = 0.5;
  for (const share of [0.3, 0.72]) {
    fill(ctx, '#6a4a2a', [box.left + wide * share, box.base + 1, 5, 2]);
  }
  ctx.globalAlpha = 1;
  for (let col = box.left + 1; col < box.right - 12; col += 15) {
    fill(ctx, '#d8d0b8', [col, box.base + 5, 13, 14]);
    fill(ctx, '#a89c84', [col, box.base + 18, 13, 1]);
    fill(ctx, '#1a1218', [col + 9, box.base + 8, 1, 3]);
  }
  blit(ctx, 'ashtray', box.left + 1, box.base - 4);
  blit(ctx, 'mugtea', box.right - 7, box.base - 5);
}

/** The flat-pack bookcase: sides, a fibreboard back with a panel missing, a wonky shelf. */
function paintBookcase(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const top = box.base - 44, pitch = 44 + SURFACE.bookcase.thick + 9 + SURFACE.bookcase.under;
  // (the second level has lost the right half of its back panel: the wall shows through)
  const missing = box.index === 1, whole = box.right - box.left;
  fill(ctx, '#c8b890', [box.left, top, missing ? Math.round(whole * 0.5) : whole, pitch]);
  if (missing) {
    fill(ctx, '#7a7050', [box.left + Math.round(whole * 0.5), top, 1, pitch]);
    ctx.globalAlpha = 0.25;
    fill(ctx, '#000000', [box.left + Math.round(whole * 0.5) + 1, top, 3, pitch]);
    ctx.globalAlpha = 1;
  }
  fill(ctx, '#e6e2d8', [box.left - 3, top, 3, pitch]);
  fill(ctx, '#e6e2d8', [box.right, top, 3, pitch]);
  fill(ctx, '#a8a498', [box.left - 1, top, 1, pitch]);
  fill(ctx, '#a8a498', [box.right, top, 1, pitch]);
  const half = Math.round((box.right - box.left) / 2);
  fill(ctx, '#f6f2ea', [box.left, box.base, half, 3]);
  fill(ctx, '#f6f2ea', [box.left + half, box.base + (box.index % 2), box.right - box.left - half,
    3]);
  fill(ctx, '#a8a498', [box.left, box.base + 3, box.right - box.left, 1]);
}

/** The mantelpiece with its fire under it: a stone surround, the grate, flames and their glow. */
function paintMantel(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const middle = Math.round((box.left + box.right) / 2);
  fill(ctx, '#8a6244', [box.left - 6, box.base, box.right - box.left + 12, 2]);
  fill(ctx, '#6b4a32', [box.left - 6, box.base + 2, box.right - box.left + 12, 3]);
  for (const col of [box.left - 4, box.right + 1]) fill(ctx, '#4a3020', [col, box.base + 5, 3, 5]);
  const hearth = { col: middle - 22, row: box.base + 6 };
  fill(ctx, '#a8a498', [hearth.col, hearth.row, 44, 22]);
  fill(ctx, '#7a766a', [hearth.col, hearth.row, 44, 2]);
  fill(ctx, '#1a1218', [hearth.col + 6, hearth.row + 4, 32, 18]);
  fill(ctx, '#3a3038', [hearth.col + 6, hearth.row + 19, 32, 3]);
  ctx.fillStyle = '#ff8a2a';
  ctx.globalAlpha = 0.18;
  ctx.fillRect(hearth.col - 6, hearth.row + 2, 56, 24);
  ctx.globalAlpha = 1;
  for (const col of [middle - 12, middle - 3, middle + 6]) blit(ctx, 'fire', col, hearth.row + 14);
}

/** A sideboard: top, two drawers with knobs. */
function paintSideboard(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const wide = box.right - box.left;
  fill(ctx, '#8a6244', [box.left - 2, box.base, wide + 4, 4]);
  fill(ctx, '#6b4a32', [box.left, box.base + 4, wide, 14]);
  const half = Math.floor(wide / 2);
  for (const col of [box.left + 2, box.left + half + 1]) {
    fill(ctx, '#7a5a3c', [col, box.base + 6, half - 3, 10]);
    fill(ctx, '#ffe680', [col + Math.floor(half / 2) - 2, box.base + 10, 3, 1]);
  }
}

/** A windowsill: a white board with the dark of the glass behind and a net curtain's edge. */
function paintSill(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const wide = box.right - box.left;
  fill(ctx, '#f6f2ea', [box.left - 3, box.base, wide + 6, 3]);
  fill(ctx, '#a8a498', [box.left - 3, box.base + 3, wide + 6, 1]);
  fill(ctx, '#e8e4da', [box.left, box.base + 4, wide, 5]);
}

/** One level of the semi's glass-fronted cabinet: wood sides, a mirror back, a glass shelf. */
function paintGlass(ctx: CanvasRenderingContext2D, box: RowBox): void {
  const top = box.base - 44, pitch = 44 + SURFACE.glass.thick + 9 + SURFACE.glass.under;
  fill(ctx, '#b8d0d8', [box.left, top, box.right - box.left, pitch]);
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
    fill(ctx, '#e8e8f0', [col - 22, box.base + 23, 44, 3]);
  }
}

/** A stone alcove behind every trophy, an arched niche with a slab, torches between them. */
function paintAlcove(ctx: CanvasRenderingContext2D, box: RowBox): void {
  for (const col of box.slots) {
    fill(ctx, '#2e2d36', [col - 20, box.base - 50, 40, 50]);
    fill(ctx, '#8a8994', [col - 22, box.base - 52, 44, 2]);
    fill(ctx, '#8a8994', [col - 22, box.base - 52, 2, 52]);
    fill(ctx, '#8a8994', [col + 20, box.base - 52, 2, 52]);
    for (let step = 0; step < 6; step++) {
      fill(ctx, '#6b6a74', [col - 20 + step, box.base - 50 + (5 - step), 1, 1]);
      fill(ctx, '#6b6a74', [col + 19 - step, box.base - 50 + (5 - step), 1, 1]);
    }
    fill(ctx, '#6b6a74', [col - 22, box.base, 44, 4]);
    fill(ctx, '#8a8994', [col - 22, box.base, 44, 1]);
  }
  const gaps = [box.left - 6, ...box.slots.slice(1).map((col, at) => Math.round((col
    + box.slots[at]) / 2)), box.right + 6];
  for (const col of gaps) {
    ctx.fillStyle = '#ff9a3a';
    for (let ring = 3; ring >= 1; ring--) {
      ctx.globalAlpha = 0.08;
      ctx.fillRect(col - ring * 4, box.base - 34 - ring * 4, ring * 8 + 1, ring * 8 + 8);
    }
    ctx.globalAlpha = 1;
    blit(ctx, 'torch', col - 1, box.base - 30);
  }
}

const PAINTERS: Record<Surface, (ctx: CanvasRenderingContext2D, box: RowBox) => void> = {
  plank: paintPlank, crate: paintCrate, worktop: paintWorktop, bookcase: paintBookcase,
  mantel: paintMantel, sideboard: paintSideboard, sill: paintSill, glass: paintGlass,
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

