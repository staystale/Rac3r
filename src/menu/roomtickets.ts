// menu/roomtickets.ts - WHERE THE POLICE TICKETS YOU WERE GIVEN ARE KEPT (?trophyhome): one slip
// that plainly reads as a police fine (yellow paper, a blue-and-white check strip along the top, a
// pound mark), held by a holder that fits the home (tape in the caravan, a corkboard, a frame, a
// gilt frame, a nail), with a small plaque under it in the room's own plaque style that says how
// many ("1 POLICE TICKET", "5 POLICE TICKETS", "NO TICKETS. YET."; menu/trophyroom.ts writes the
// words). Empty when there are none. The tickets themselves are another step; this only draws the
// place and the count it is given.
import { blit } from './roomart.ts';
import type { RoomLook } from './roomart.ts';

// art pixels: the holder's size (the slip sits 2 in from each edge), the plaque's size under it
// and the gap between them
export const HOLDER = { wide: 13, high: 15 };
export const TICKET_PLAQUE = { wide: 60, high: 10, gap: 1 };

/** Where the plaque under the holder is, art pixels in the room (the words go over it). */
export interface TicketPlaque { col: number; row: number; wide: number; high: number }

/**
 * The holder of the slip: tape, a corkboard, a plain or gilt frame, a nail and parchment.
 * @param ctx the context
 * @param room the room
 * @param spot the top left of the holder, art pixels
 */
function drawHolder(ctx: CanvasRenderingContext2D, room: RoomLook,
  spot: { col: number; row: number }): void {
  const hold = room.tickets.hold, { col, row } = spot, { wide, high } = HOLDER;
  if (hold === 'cork') {
    ctx.fillStyle = '#4a3020';
    ctx.fillRect(col - 1, row - 1, wide + 2, high + 2);
    ctx.fillStyle = '#b08050';
    ctx.fillRect(col, row, wide, high);
  } else if (hold === 'frame' || hold === 'gilt') {
    ctx.fillStyle = hold === 'gilt' ? '#ffc928' : '#c8ccd4';
    ctx.fillRect(col - 1, row - 1, wide + 2, high + 2);
    ctx.fillStyle = hold === 'gilt' ? '#f6eee6' : '#2a2a36';
    ctx.fillRect(col + 1, row + 1, wide - 2, high - 2);
  } else if (hold === 'nail') {
    ctx.fillStyle = '#1a1218';
    ctx.fillRect(col + Math.floor(wide / 2), row - 3, 1, 3);
    ctx.fillStyle = '#c4a878';
    ctx.fillRect(col, row, wide, high);
    ctx.fillStyle = '#8a6a40';
    ctx.fillRect(col, row + high, wide, 1);
  }
}

/**
 * The ticket place: the holder, the slip in it (when there is a ticket) and the plaque under it.
 * @param ctx the room's context
 * @param room the room
 * @param spot the room's width and the count
 * @param spot.width the room's width, art pixels
 * @param spot.count how many tickets you hold
 * @returns where the plaque is, for its words
 */
export function paintTickets(ctx: CanvasRenderingContext2D, room: RoomLook,
  spot: { width: number; count: number }): TicketPlaque {
  const holder = { col: Math.round(spot.width * room.tickets.at - HOLDER.wide / 2),
    row: room.tickets.high };
  drawHolder(ctx, room, holder);
  if (spot.count > 0) {
    blit(ctx, 'ticket', holder.col + 2, holder.row + 2);
    if (room.tickets.hold === 'tape') {
      ctx.fillStyle = '#e8e4da';
      ctx.fillRect(holder.col + 3, holder.row + 1, 7, 2);
    }
  }
  const plaque = { col: Math.round(holder.col + HOLDER.wide / 2 - TICKET_PLAQUE.wide / 2),
    row: holder.row + HOLDER.high + TICKET_PLAQUE.gap, wide: TICKET_PLAQUE.wide,
    high: TICKET_PLAQUE.high };
  ctx.fillStyle = room.plaque.edge;
  ctx.fillRect(plaque.col - 1, plaque.row - 1, plaque.wide + 2, plaque.high + 2);
  ctx.fillStyle = room.plaque.back;
  ctx.fillRect(plaque.col, plaque.row, plaque.wide, plaque.high);
  return plaque;
}
