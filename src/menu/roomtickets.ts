// menu/roomtickets.ts - WHERE THE POLICE TICKETS YOU WERE GIVEN ARE KEPT (?trophyhome): a holder
// on the wall that fits the home (tape in the caravan, a corkboard, a frame, a gilt frame, a
// nail); empty, one slip, or a stack of three with a "+n" on a dark chip for the rest. The tickets
// themselves are another step; this only draws the place and the count it is given.
import { INK } from './roomart.ts';
import type { RoomLook } from './roomart.ts';

// the ticket's paper and its lines
const TICKET_ROWS = ['kkkkk', 'khhhk', 'khkhk', 'khhhk', 'khrrk', 'khhhk', 'kkkkk'];
// the tiny digits of a count (3 wide, 5 high)
const TINY: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['##.', '..#', '.#.', '#..', '###'], '3': ['##.', '..#', '.#.', '..#', '##.'],
  '4': ['#.#', '#.#', '###', '..#', '..#'], '5': ['###', '#..', '##.', '..#', '##.'],
  '6': ['###', '#..', '###', '#.#', '###'], '7': ['###', '..#', '.#.', '.#.', '.#.'],
  '8': ['###', '#.#', '###', '#.#', '###'], '9': ['###', '#.#', '###', '..#', '###'],
  '+': ['...', '.#.', '###', '.#.', '...'] };
// most tickets a stack is drawn with (the rest are the count)
const STACK_MAX = 3;
// art pixels: the holder's width, and the room's row the holders' tops sit at (their `high`)
const HOLDER_WIDE = 18, HOLDER_HIGH = 11;

/**
 * One ticket: a small slip of paper.
 * @param ctx the context
 * @param spot the top left, art pixels
 */
function drawTicket(ctx: CanvasRenderingContext2D, spot: { col: number; row: number }): void {
  TICKET_ROWS.forEach((line, row) => [...line].forEach((letter, col) => {
    ctx.fillStyle = INK[letter];
    ctx.fillRect(spot.col + col, spot.row + row, 1, 1);
  }));
}

/**
 * The holder of the tickets: tape, a corkboard, a plain or gilt frame, a nail and parchment.
 * @param ctx the context
 * @param room the room
 * @param spot the top left of the holder, art pixels
 */
function drawHolder(ctx: CanvasRenderingContext2D, room: RoomLook,
  spot: { col: number; row: number }): void {
  const hold = room.tickets.hold, { col, row } = spot;
  if (hold === 'cork') {
    ctx.fillStyle = '#4a3020';
    ctx.fillRect(col - 1, row - 1, HOLDER_WIDE + 2, HOLDER_HIGH + 2);
    ctx.fillStyle = '#b08050';
    ctx.fillRect(col, row, HOLDER_WIDE, HOLDER_HIGH);
  } else if (hold === 'frame' || hold === 'gilt') {
    ctx.fillStyle = hold === 'gilt' ? '#ffc928' : '#c8ccd4';
    ctx.fillRect(col - 1, row - 1, HOLDER_WIDE + 2, HOLDER_HIGH + 2);
    ctx.fillStyle = hold === 'gilt' ? '#f6eee6' : '#2a2a36';
    ctx.fillRect(col + 1, row + 1, HOLDER_WIDE - 2, HOLDER_HIGH - 2);
  } else if (hold === 'nail') {
    ctx.fillStyle = '#1a1218';
    ctx.fillRect(col + HOLDER_WIDE / 2, row - 3, 1, 3);
    ctx.fillStyle = '#c4a878';
    ctx.fillRect(col, row, HOLDER_WIDE, HOLDER_HIGH);
    ctx.fillStyle = '#8a6a40';
    ctx.fillRect(col, row + HOLDER_HIGH, HOLDER_WIDE, 1);
  }
}

/**
 * The "+n" for the tickets beneath the stack: red digits, doubled in size, on a dark chip under
 * the holder, so it reads against any wall and clear of a light or frame beside it.
 * @param ctx the context
 * @param spot the chip's top left
 * @param more how many more there are
 */
function drawMore(ctx: CanvasRenderingContext2D, spot: { col: number; row: number },
  more: number): void {
  const letters = [...'+' + more], wide = letters.length * 8 + 1;
  ctx.fillStyle = '#1a1218';
  ctx.fillRect(spot.col, spot.row, wide, 13);
  ctx.fillStyle = '#ff5a4a';
  letters.forEach((letter, index) => TINY[letter]?.forEach((line, row) =>
    [...line].forEach((cell, col) => {
      if (cell !== '#') return;
      ctx.fillRect(spot.col + 2 + index * 8 + col * 2, spot.row + 2 + row * 2, 2, 2);
    })));
}

/**
 * The tickets on the wall: none (the empty holder), one, or a stack of three with "+n" under it
 * for the rest.
 * @param ctx the room's context
 * @param room the room
 * @param width the room's width, art pixels
 * @param count how many tickets you hold
 */
export function paintTickets(ctx: CanvasRenderingContext2D, room: RoomLook, width: number,
  count: number): void {
  const spot = { col: Math.round(width * room.tickets.at - HOLDER_WIDE / 2),
    row: room.tickets.high };
  drawHolder(ctx, room, spot);
  const shown = Math.min(count, STACK_MAX), isTaped = room.tickets.hold === 'tape';
  for (let slip = 0; slip < shown; slip++) {
    const col = spot.col + 2 + slip * 5 + (shown === 1 ? 5 : 0), row = spot.row + 2 + (slip % 2);
    drawTicket(ctx, { col, row });
    if (isTaped) {
      ctx.fillStyle = '#e8e4da';
      ctx.fillRect(col + 1, row - 1, 3, 1);
    }
  }
  if (count > STACK_MAX) {
    drawMore(ctx, { col: spot.col + HOLDER_WIDE / 2 - 8, row: spot.row + HOLDER_HIGH + 3 },
      count - STACK_MAX);
  }
}
