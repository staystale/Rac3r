// menu/roomlayout.ts - THE TROPHY ROOM AS ONE PICTURE (?trophyhome): lays the rows of furniture
// down a whole screen's wall (as tall as it needs to be, more when the screen is taller), paints
// the wall, floor, light, dressing, furniture, tickets and a small plaque under every trophy into
// one canvas, once, and says where every trophy stands. The trophies and the plaques' words are
// the screen's (menu/trophyroom.ts); nothing here moves, so it costs nothing per frame.
import { roomFor } from './roomart.ts';
import { paintDressing, paintFloor, paintGrime, paintLight, wallTile } from './roomwall.ts';
import { SURFACE, paintSurface, sagAt } from './roomfurn.ts';
import type { RowBox } from './roomfurn.ts';
import { paintTickets } from './roomtickets.ts';

// art pixels: the tallest trophy, the plaque's height and its gap under the board
const TROPHY_HIGH = 44, PLAQUE_HIGH = 8, PLAQUE_GAP = 1;

/** Where one trophy stands and where its plaque is, art pixels. */
export interface Slot { col: number; feet: number; plaqueTop: number; plaqueWide: number }

/** The room as a picture. */
export interface RoomPicture {
  canvas: HTMLCanvasElement; width: number; height: number; slots: Slot[];
}

/** What the screen offers the room. */
export interface RoomView { widthPx: number; heightPx: number; scale: number }

/**
 * A mansion's rug on its floor: red with a gold border and a lighter middle.
 * @param ctx the room's context
 * @param spot the room's width and the floor's rows
 * @param spot.width the width
 * @param spot.top the floor's first row
 * @param spot.bottom the room's last row + 1
 */
function paintRug(ctx: CanvasRenderingContext2D,
  spot: { width: number; top: number; bottom: number }): void {
  const left = Math.round(spot.width * 0.14), wide = Math.round(spot.width * 0.72);
  const top = spot.top + 8, high = spot.bottom - spot.top - 14;
  ctx.fillStyle = '#ffc928';
  ctx.fillRect(left, top, wide, high);
  ctx.fillStyle = '#8a1c2c';
  ctx.fillRect(left + 2, top + 2, wide - 4, high - 4);
  ctx.fillStyle = '#a8283c';
  ctx.fillRect(left + 8, top + 7, wide - 16, high - 14);
}

/**
 * Paints one row: its furniture, a soft shadow under each trophy and a plaque under each.
 * @param ctx the room's context
 * @param room the room's data
 * @param box the row
 * @param place the row's furniture and how many trophies stand on it
 * @param place.kind the furniture
 * @param place.count the trophies in this row
 * @param slots where the slots are put
 */
function paintRow(ctx: CanvasRenderingContext2D, room: ReturnType<typeof roomFor>, box: RowBox,
  place: { kind: Parameters<typeof paintSurface>[1]; count: number }, slots: Slot[]): void {
  paintSurface(ctx, place.kind, box);
  const thick = SURFACE[place.kind].thick;
  for (const col of box.slots.slice(0, place.count)) {
    const down = place.kind === 'plank' ? sagAt(box, col) : 0, feet = box.base + down;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(col - 16, feet - 1, 32, 2);
    const plaque = { col: col - Math.floor(room.cell / 2) + 3, row: feet + thick + PLAQUE_GAP,
      wide: room.cell - 6 };
    ctx.fillStyle = room.plaque.edge;
    ctx.fillRect(plaque.col - 1, plaque.row - 1, plaque.wide + 2, PLAQUE_HIGH + 2);
    ctx.fillStyle = room.plaque.back;
    ctx.fillRect(plaque.col, plaque.row, plaque.wide, PLAQUE_HIGH);
    slots.push({ col, feet, plaqueTop: plaque.row, plaqueWide: plaque.wide });
  }
}

/**
 * Lays out and paints the room.
 * @param id the home's id (the room's look)
 * @param view the screen's size and the art scale
 * @param held what the room holds
 * @param held.count how many trophies have a place
 * @param held.tickets how many police tickets are held
 * @returns the picture and the trophies' places, in order
 */
export function layoutRoom(id: string, view: RoomView, held: { count: number; tickets: number }):
RoomPicture {
  const room = roomFor(id), width = Math.max(40, Math.ceil(view.widthPx / view.scale));
  const isUpright = view.heightPx > view.widthPx;
  const perRow = Math.max(1, Math.min(room.perRow[isUpright ? 0 : 1], Math.floor((width - 8)
    / room.cell)));
  const rows = Math.ceil(held.count / perRow);
  // (the furniture runs this far past the outer trophies: bricks, legs, sides)
  const ext = Math.max(2, Math.min(14, Math.floor((width - perRow * room.cell) / 2) - 3));
  const kinds = Array.from({ length: rows }, (unused, row) => room.surfaces[row
    % room.surfaces.length]);
  const pitches = kinds.map((kind) => TROPHY_HIGH + SURFACE[kind].thick + PLAQUE_GAP + PLAQUE_HIGH
    + SURFACE[kind].under);
  const content = room.headRows + pitches.reduce((sum, each) => sum + each, 0);
  const height = Math.max(Math.ceil(view.heightPx / view.scale), content + room.floorRows);
  const floorTop = height - Math.max(room.floorRows, height - content);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.style.cssText = `width:${width * view.scale}px;height:${height * view.scale}px;`
    + 'image-rendering:pixelated;display:block;max-width:none';
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = ctx.createPattern(wallTile(room), 'repeat')!;
  ctx.fillRect(0, 0, width, height);
  paintFloor(ctx, room, { top: floorTop, width, bottom: height });
  if (room.id === 'mansion') paintRug(ctx, { width, top: floorTop, bottom: height });
  paintLight(ctx, room, width);
  if (room.id === 'caravan') paintGrime(ctx, { width, bottom: Math.min(content, floorTop) });
  paintDressing(ctx, room, { width, floorTop });
  paintTickets(ctx, room, width, held.tickets);
  const slots: Slot[] = [], span = perRow * room.cell, left = Math.floor((width - span) / 2);
  let top = room.headRows;
  kinds.forEach((kind, row) => {
    const count = Math.min(perRow, held.count - row * perRow);
    const box: RowBox = { left: left - ext, right: left + span + ext, base: top + TROPHY_HIGH,
      index: row, rows,
      slots: Array.from({ length: perRow }, (unused, at) => left + room.cell * at
        + Math.floor(room.cell / 2)) };
    paintRow(ctx, room, box, { kind, count }, slots);
    top += pitches[row];
  });
  return { canvas, width, height, slots };
}
