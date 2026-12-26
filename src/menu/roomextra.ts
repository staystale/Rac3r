// menu/roomextra.ts - WHAT MAKES EACH HOME'S ROOM A STEP UP (?trophyhome): the title board the
// home's name goes on, the terraced house's fireplace with the clock on its mantelpiece, the
// mansion's cornice, drapes and chandelier and rug, the Carstle's stained glass and red runner.
// Painted once into the room's canvas (menu/roomlayout.ts), in art pixels.
import { blit } from './roomart.ts';
import type { RoomLook } from './roomart.ts';

/** Where things go in a room: its size and the rows its zones start at. */
export interface RoomSpot { width: number; titleRows: number; lowTop: number; floorTop: number;
  bottom: number }

type Area = [number, number, number, number];
const fill = (ctx: CanvasRenderingContext2D, colour: string, area: Area): void => {
  ctx.fillStyle = colour;
  ctx.fillRect(...area);
};

/**
 * The board the home's name is written on, at the top: card taped to the wall in the caravan,
 * white plastic in the flat, wood, brass, black glass, gold, and gold on stone, by the plaque's
 * own colours.
 * @param ctx the room's context
 * @param room the room
 * @param spot the room's size and zones
 */
export function paintTitleBoard(ctx: CanvasRenderingContext2D, room: RoomLook,
  spot: RoomSpot): void {
  const { back, edge } = room.plaque, wide = spot.width - 12, high = spot.titleRows - 8;
  fill(ctx, 'rgba(0,0,0,0.35)', [8, 7, wide, high]);
  fill(ctx, edge, [6, 4, wide, high]);
  fill(ctx, back, [8, 6, wide - 4, high - 4]);
  if (room.id === 'caravan') {
    fill(ctx, '#e8e4da', [2, 2, 9, 3]);
    fill(ctx, '#e8e4da', [spot.width - 12, spot.titleRows - 8, 9, 3]);
  } else if (room.id === 'mansion' || room.id === 'carstle') {
    fill(ctx, '#fff0a0', [10, 8, wide - 8, 1]);
    fill(ctx, '#8a6a10', [10, high - 1, wide - 8, 1]);
  }
}

/**
 * The terraced house's fireplace under its last shelf: a mantelpiece with Nan's clock and two
 * candles, a stone surround, a black opening with a grate and a fire, and the glow it throws.
 * @param ctx the room's context
 * @param spot the room's size and zones
 */
export function paintFireplace(ctx: CanvasRenderingContext2D, spot: RoomSpot): void {
  const middle = Math.round(spot.width / 2), top = spot.lowTop + 6;
  const high = spot.floorTop - top;
  fill(ctx, '#8a6244', [middle - 48, top, 96, 2]);
  fill(ctx, '#6b4a32', [middle - 48, top + 2, 96, 3]);
  fill(ctx, '#3a2418', [middle - 48, top + 5, 96, 1]);
  blit(ctx, 'clock', middle - 3, top - 6);
  blit(ctx, 'candle', middle - 32, top - 6);
  blit(ctx, 'candle', middle + 29, top - 6);
  fill(ctx, '#a8a498', [middle - 32, top + 6, 64, high - 6]);
  fill(ctx, '#7a766a', [middle - 32, top + 6, 64, 2]);
  fill(ctx, '#1a1218', [middle - 22, top + 12, 44, high - 12]);
  fill(ctx, '#3a3038', [middle - 22, spot.floorTop - 4, 44, 4]);
  ctx.fillStyle = '#ff8a2a';
  ctx.globalAlpha = 0.16;
  ctx.fillRect(middle - 54, top + 4, 108, high);
  ctx.globalAlpha = 1;
  for (const col of [middle - 14, middle - 4, middle + 6]) {
    blit(ctx, 'fire', col, spot.floorTop - 10);
  }
}

/**
 * The mansion's rug on its floor: red with a gold border and a lighter middle.
 * @param ctx the room's context
 * @param spot the room's size and zones
 */
function paintRug(ctx: CanvasRenderingContext2D, spot: RoomSpot): void {
  const left = Math.round(spot.width * 0.14), wide = Math.round(spot.width * 0.72);
  const top = spot.floorTop + 8, high = spot.bottom - spot.floorTop - 14;
  fill(ctx, '#ffc928', [left, top, wide, high]);
  fill(ctx, '#8a1c2c', [left + 2, top + 2, wide - 4, high - 4]);
  fill(ctx, '#a8283c', [left + 8, top + 7, wide - 16, high - 14]);
}

/**
 * The mansion's chandelier: a chain from the ceiling, a stem, three gold tiers with an arm and a
 * candle at each end and one in the middle, crystal drops, and its glow.
 * @param ctx the room's context
 * @param spot the room's size and zones
 */
function paintChandelier(ctx: CanvasRenderingContext2D, spot: RoomSpot): void {
  const middle = Math.round(spot.width / 2), top = 4;
  ctx.fillStyle = '#fffbe0';
  for (let ring = 4; ring >= 1; ring--) {
    ctx.globalAlpha = 0.06;
    ctx.fillRect(middle - ring * 14, top + 6, ring * 28 + 1, ring * 8 + 24);
  }
  ctx.globalAlpha = 1;
  for (let row = 0; row < 10; row += 3) fill(ctx, '#ffc928', [middle, top + row, 1, 2]);
  fill(ctx, '#ffc928', [middle - 1, top + 10, 3, 3]);
  fill(ctx, '#b8901c', [middle, top + 13, 1, 26]);
  [[46, 14], [32, 25], [18, 36]].forEach(([wide, down]) => {
    const half = wide / 2;
    fill(ctx, '#ffc928', [middle - half, top + down, wide, 2]);
    fill(ctx, '#b8901c', [middle - half, top + down + 2, wide, 1]);
    for (const col of [middle - half, middle, middle + half - 1]) {
      fill(ctx, '#ffc928', [col, top + down - 3, 1, 3]);
      fill(ctx, '#f6eee6', [col, top + down - 8, 1, 5]);
      fill(ctx, '#ffe680', [col, top + down - 10, 1, 2]);
    }
    for (let col = middle - half + 3; col < middle + half - 2; col += 5) {
      fill(ctx, '#c9f1ff', [col, top + down + 3, 1, 3]);
      fill(ctx, '#ffffff', [col, top + down + 6, 1, 1]);
    }
  });
}

/**
 * The semi's rug: a cream rug with a brown border on its patterned carpet.
 * @param ctx the room's context
 * @param spot the room's size and zones
 */
export function paintSemiRug(ctx: CanvasRenderingContext2D, spot: RoomSpot): void {
  const left = Math.round(spot.width * 0.3), wide = Math.round(spot.width * 0.5);
  const top = spot.floorTop + 14, high = Math.min(14, spot.bottom - top - 6);
  fill(ctx, '#6a4a32', [left, top, wide, high]);
  fill(ctx, '#e8dcc0', [left + 2, top + 2, wide - 4, high - 4]);
  fill(ctx, '#c8a878', [left + 6, top + 5, wide - 12, high - 10]);
}

/**
 * The mansion's finery: a gold cornice, red drapes with gold ties, the chandelier and the rug.
 * @param ctx the room's context
 * @param spot the room's size and zones
 */
export function paintMansion(ctx: CanvasRenderingContext2D, spot: RoomSpot): void {
  fill(ctx, '#ffc928', [0, spot.titleRows, spot.width, 2]);
  fill(ctx, '#b8901c', [0, spot.titleRows + 2, spot.width, 1]);
  for (const share of [0.11, 0.86]) {
    const left = Math.round(spot.width * share), wide = Math.round(spot.width * 0.06);
    fill(ctx, '#8a1c2c', [left, spot.titleRows + 3, wide, spot.floorTop - spot.titleRows - 3]);
    for (let col = left + 2; col < left + wide; col += 4) {
      fill(ctx, '#a8283c', [col, spot.titleRows + 3, 1, spot.floorTop - spot.titleRows - 3]);
    }
    fill(ctx, '#ffc928', [left, Math.round(spot.floorTop * 0.55), wide, 2]);
  }
  paintChandelier(ctx, spot);
  paintRug(ctx, spot);
}

// the colours of the stained glass, leaded in a grid
const GLASS = ['#c0392b', '#2c6fb8', '#e6b422', '#3e8a46', '#8a3ab8'];

/**
 * A tall arched stained-glass window.
 * @param ctx the room's context
 * @param spot where: the middle column and the top row
 * @param spot.col the middle column
 * @param spot.row the top row
 */
function paintWindow(ctx: CanvasRenderingContext2D, spot: { col: number; row: number }): void {
  const wide = 22, high = 44, left = spot.col - wide / 2;
  fill(ctx, '#3a3744', [left - 2, spot.row - 2, wide + 4, high + 2]);
  for (let row = 0; row < high; row++) for (let col = 0; col < wide; col++) {
    const edge = Math.abs(col - wide / 2 + 0.5);
    if (row < 11 && edge > Math.sqrt(121 - (11 - row) ** 2)) continue;
    const isLead = col % 5 === 0 || row % 6 === 0;
    const tint = GLASS[(Math.floor(col / 5) + Math.floor(row / 6)) % GLASS.length];
    ctx.fillStyle = isLead ? '#2a2a32' : tint;
    ctx.fillRect(left + col, spot.row + row, 1, 1);
  }
  ctx.fillStyle = '#ffe0a0';
  ctx.globalAlpha = 0.18;
  ctx.fillRect(left - 6, spot.row - 6, wide + 12, high + 12);
  ctx.globalAlpha = 1;
}

/**
 * The Carstle's grandeur: a gold cornice, two stained-glass windows and a red runner with gold
 * edges down the flagstones.
 * @param ctx the room's context
 * @param spot the room's size and zones
 */
export function paintCarstle(ctx: CanvasRenderingContext2D, spot: RoomSpot): void {
  fill(ctx, '#ffc928', [0, spot.titleRows, spot.width, 2]);
  fill(ctx, '#8a6a20', [0, spot.titleRows + 2, spot.width, 2]);
  for (const share of [0.3, 0.7]) {
    paintWindow(ctx, { col: Math.round(spot.width * share), row: spot.titleRows + 8 });
  }
  const left = Math.round(spot.width * 0.22), wide = Math.round(spot.width * 0.56);
  const top = spot.floorTop + 6, high = spot.bottom - top - 2;
  fill(ctx, '#ffc928', [left, top, wide, high]);
  fill(ctx, '#8a1c2c', [left + 2, top + 2, wide - 4, high - 4]);
}
