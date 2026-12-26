// menu/roomlayout.ts - THE TROPHY ROOM AS ONE PICTURE (?trophyhome): lays the rows of furniture
// down a whole screen's wall (as tall as it needs to be, more when the screen is taller), paints
// the title board, wall, floor, light, dressing, furniture, tickets and a small plaque under every
// trophy into one canvas, once, and says where every trophy stands. The trophies and the words on
// the plaques are the screen's (menu/trophyroom.ts); nothing here moves, so it costs nothing per
// frame.
import { lookOfHome } from './roomart.ts';
import { paintDressing, paintFloor, paintGrime, paintLight, wallTile } from './roomwall.ts';
import { paintCarstle, paintFireplace, paintMansion, paintSemiRug, paintTitleBoard }
  from './roomextra.ts';
import { SURFACE, paintSurface } from './roomfurn.ts';
import type { RowBox } from './roomfurn.ts';
import { paintTickets } from './roomtickets.ts';
import type { TicketPlaque } from './roomtickets.ts';

// art pixels: the tallest trophy, the plaque's height and its gap under the board, the title
// board's height at the top of every room
const TROPHY_HIGH = 44, PLAQUE_HIGH = 12, PLAQUE_GAP = 1;
export const TITLE_ROWS = 50;

/** Where one trophy stands and where its plaque is, art pixels. */
export interface Slot { col: number; feet: number; plaqueTop: number; plaqueWide: number }

/** The room as a picture. */
export interface RoomPicture {
  canvas: HTMLCanvasElement; width: number; height: number; slots: Slot[];
  ticketPlaque: TicketPlaque;   // where the words about the tickets go
}

/** What the screen offers the room. */
export interface RoomView { widthPx: number; heightPx: number; scale: number }

/**
 * Paints one row: its furniture, a soft shadow under each trophy and a plaque under each.
 * @param ctx the room's context
 * @param room the room's data
 * @param box the row
 * @param count how many trophies stand in this row
 * @param slots where the slots are put
 */
function paintRow(ctx: CanvasRenderingContext2D, room: ReturnType<typeof lookOfHome>, box: RowBox,
  count: number, slots: Slot[]): void {
  paintSurface(ctx, room.surface, box);
  const thick = SURFACE[room.surface].thick;
  for (const col of box.slots.slice(0, count)) {
    const feet = box.base;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(col - 16, feet - 1, 32, 2);
    const plaque = { col: col - Math.floor(room.cell / 2) + 1, row: feet + thick + PLAQUE_GAP,
      wide: room.cell - 2 };
    ctx.fillStyle = room.plaque.edge;
    ctx.fillRect(plaque.col - 1, plaque.row - 1, plaque.wide + 2, PLAQUE_HIGH + 2);
    ctx.fillStyle = room.plaque.back;
    ctx.fillRect(plaque.col, plaque.row, plaque.wide, PLAQUE_HIGH);
    slots.push({ col, feet, plaqueTop: plaque.row, plaqueWide: plaque.wide });
  }
}

/**
 * Lays out and paints the room.
 * @param homeId the home's id (the room's look)
 * @param view the screen's size and the art scale
 * @param held what the room holds
 * @param held.count how many trophies have a place
 * @param held.tickets how many police tickets are held
 * @returns the picture and the trophies' places, in order
 */
export function layoutRoom(homeId: string, view: RoomView,
  held: { count: number; tickets: number }): RoomPicture {
  const room = lookOfHome(homeId), width = Math.max(40, Math.ceil(view.widthPx / view.scale));
  const isUpright = view.heightPx > view.widthPx;
  const perRow = Math.max(1, Math.min(room.perRow[isUpright ? 0 : 1], Math.floor((width - 8)
    / room.cell)));
  const rows = Math.ceil(held.count / perRow);
  // (the furniture runs this far past the outer trophies: bricks, sides)
  const ext = Math.max(2, Math.min(14, Math.floor((width - perRow * room.cell) / 2) - 3));
  const pitch = TROPHY_HIGH + SURFACE[room.surface].thick + PLAQUE_GAP + PLAQUE_HIGH
    + SURFACE[room.surface].under;
  const lowTop = TITLE_ROWS + room.headRows + rows * pitch, floorTop = lowTop + room.lowRows;
  const height = Math.max(Math.ceil(view.heightPx / view.scale), floorTop + room.floorRows);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.style.cssText = `width:${width * view.scale}px;height:${height * view.scale}px;`
    + 'image-rendering:pixelated;display:block;max-width:none';
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = ctx.createPattern(wallTile(room), 'repeat')!;
  ctx.fillRect(0, 0, width, height);
  paintFloor(ctx, room, { top: floorTop, width, bottom: height });
  const spot = { width, titleRows: 0, lowTop: lowTop - TITLE_ROWS, floorTop: floorTop - TITLE_ROWS,
    bottom: height - TITLE_ROWS };
  // (the wall dressing is laid out from under the title board)
  ctx.save();
  ctx.translate(0, TITLE_ROWS);
  paintLight(ctx, room, width);
  if (room.id === 'caravan') paintGrime(ctx, { width, bottom: lowTop - TITLE_ROWS });
  paintDressing(ctx, room, { width, floorTop: spot.floorTop });
  if (room.id === 'terrace') paintFireplace(ctx, spot);
  if (room.id === 'semi') paintSemiRug(ctx, spot);
  if (room.id === 'mansion') paintMansion(ctx, spot);
  if (room.id === 'carstle') paintCarstle(ctx, spot);
  const ticketPlaque = paintTickets(ctx, room, { width, count: held.tickets });
  ctx.restore();
  paintTitleBoard(ctx, room, { ...spot, titleRows: TITLE_ROWS });
  const slots: Slot[] = [], span = perRow * room.cell, left = Math.floor((width - span) / 2);
  for (let row = 0; row < rows; row++) {
    const box: RowBox = { left: left - ext, right: left + span + ext, index: row, rows,
      base: TITLE_ROWS + room.headRows + row * pitch + TROPHY_HIGH,
      slots: Array.from({ length: perRow }, (unused, index) => left + room.cell * index
        + Math.floor(room.cell / 2)) };
    paintRow(ctx, room, box, Math.min(perRow, held.count - row * perRow), slots);
  }
  return { canvas, width, height, slots,
    ticketPlaque: { ...ticketPlaque, row: ticketPlaque.row + TITLE_ROWS } };
}
