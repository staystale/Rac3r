// menu/roomwall.ts - THE BACK OF A TROPHY ROOM (?trophyhome): the wall, the floor, the light, what
// hangs and stands about, and the caravan's grime. Everything is painted once into one canvas
// (menu/roomlayout.ts), in art pixels. The furniture the trophies stand on is menu/roomfurn.ts.
import { INK, SPRITES, blit } from './roomart.ts';
import type { RoomLook } from './roomart.ts';

// art pixels: the wall tile's side
const TILE = 24;

/**
 * A repeatable pseudo-random number, 0..1, from a place (the same every time, so a room is the
 * same picture every visit).
 * @param col the column
 * @param row the row
 * @returns the number
 */
export function scatter(col: number, row: number): number {
  let hash = Math.imul(col * 374761393 + row * 668265263, 1274126177);
  hash ^= hash >>> 13;
  return ((Math.imul(hash, 1103515245) >>> 8) % 1000) / 1000;
}

/**
 * One wall tile's mark: stripes, dots, diamonds, panels, slats, marble veins or stone blocks.
 * @param ctx the tile's context
 * @param wall the room's wall
 */
function markTile(ctx: CanvasRenderingContext2D, wall: RoomLook['wall']): void {
  ctx.fillStyle = wall.mark;
  const pattern = wall.pattern;
  for (let line = 0; line < TILE; line++) for (let col = 0; col < TILE; col++) {
    const isStripe = pattern === 'stripe' && col % 8 < 2;
    const isDot = pattern === 'dots' && (col + line * 2) % 9 === 0;
    const isDiamond = pattern === 'diamond' && Math.abs((col % 12) - 6) + Math.abs((line % 12) - 6)
      === 3;
    const isPanel = pattern === 'panel' && (line === 0 || line >= TILE - 3);
    const isSlat = pattern === 'slat' && col % 6 === 0;
    const isVein = pattern === 'marble' && (col * 3 + line * 5 + Math.floor(line / 5) * 7) % 23
      < 2;
    const isStone = pattern === 'stone' && (line % 12 === 0 || (col + (line < 12 ? 0 : 12)) % 24
      === 0);
    if (isStripe || isDot || isDiamond || isPanel || isSlat || isVein || isStone) {
      ctx.fillRect(col, line, 1, 1);
    }
  }
}

/**
 * The wall tile as a canvas.
 * @param room the room
 * @returns the tile
 */
export function wallTile(room: RoomLook): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = tile.height = TILE;
  const ctx = tile.getContext('2d')!;
  ctx.fillStyle = room.wall.base;
  ctx.fillRect(0, 0, TILE, TILE);
  markTile(ctx, room.wall);
  return tile;
}

/**
 * Paints the floor: lino squares, carpet, boards, a patterned carpet, polished wood, marble or
 * flagstones, with a skirting board along the wall.
 * @param ctx the room's context
 * @param room the room
 * @param spot where the floor starts (row) and how wide the room is (columns)
 * @param spot.top the floor's first row
 * @param spot.width the room's width
 * @param spot.bottom the room's last row + 1
 */
export function paintFloor(ctx: CanvasRenderingContext2D, room: RoomLook,
  spot: { top: number; width: number; bottom: number }): void {
  const { kind, a, b } = room.floor, { top, width, bottom } = spot;
  ctx.fillStyle = a;
  ctx.fillRect(0, top, width, bottom - top);
  ctx.fillStyle = b;
  for (let row = top; row < bottom; row++) for (let col = 0; col < width; col++) {
    const down = row - top, noise = scatter(col, row);
    const isMark = kind === 'lino' ? (Math.floor(col / 8) + Math.floor(down / 8)) % 2 === 0
      : kind === 'carpet' ? noise < 0.18
        : kind === 'boards' || kind === 'wood' ? down % 6 === 0
          || (col + Math.floor(down / 6) * 17) % 40 === 0
          : kind === 'pattern' ? Math.abs((col % 10) - 5) + Math.abs((down % 10) - 5) === 4
            : kind === 'marble' ? (Math.floor(col / 14) + Math.floor(down / 14)) % 2 === 0
              : down % 12 === 0 || (col + (Math.floor(down / 12) % 2) * 14) % 28 === 0;
    if (isMark) ctx.fillRect(col, row, 1, 1);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, top, width, 2);
  ctx.fillStyle = room.wall.mark;
  ctx.fillRect(0, top - 4, width, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, top - 1, width, 1);
}

/**
 * Rings of soft colour round a point (steps, as the game's own lamp pools).
 * @param ctx the context
 * @param spot the centre, art pixels
 * @param radius the outer ring's radius
 * @param colour the light
 */
function glowAt(ctx: CanvasRenderingContext2D, spot: { col: number; row: number },
  radius: number, colour: string): void {
  ctx.fillStyle = colour;
  for (let ring = 4; ring >= 1; ring--) {
    ctx.globalAlpha = 0.09;
    const reach = radius * ring / 4;
    for (let line = -reach; line <= reach; line++) {
      const half = Math.floor(Math.sqrt(reach * reach - line * line));
      ctx.fillRect(Math.round(spot.col - half), Math.round(spot.row + line), half * 2 + 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * The light of the room: bulbs and lamps glow, spots throw cones to the shelf, torches burn.
 * @param ctx the room's context
 * @param room the room
 * @param width the room's width
 */
export function paintLight(ctx: CanvasRenderingContext2D, room: RoomLook, width: number): void {
  const light = room.light, rows = room.headRows;
  for (const share of light.at) {
    const col = Math.round(width * share);
    if (light.kind === 'spots') {
      ctx.fillStyle = light.glow;
      for (let row = 0; row < rows + 20; row++) {
        ctx.globalAlpha = Math.max(0.03, 0.15 - row * 0.002);
        const half = 1 + Math.floor(row / 3);
        ctx.fillRect(col - half, row, half * 2 + 1, 1);
      }
      ctx.globalAlpha = 1;
      blit(ctx, 'spot', col - 1, 0);
    } else {
      const row = light.kind === 'torch' ? rows * 0.4 : light.kind === 'sconce' ? rows * 0.4 : 7;
      glowAt(ctx, { col, row: Math.round(row) }, Math.round(rows * 0.6), light.glow);
    }
  }
}

/**
 * A pillar: capital, shaft and base, from a row to a row.
 * @param ctx the context
 * @param col its left column
 * @param span where it runs
 * @param span.top the first row
 * @param span.bottom the last row + 1
 */
function paintPillar(ctx: CanvasRenderingContext2D, col: number,
  span: { top: number; bottom: number }): void {
  ctx.fillStyle = '#9a9eb4';
  ctx.fillRect(col - 1, span.top, 7, span.bottom - span.top);
  ctx.fillStyle = INK.M;
  ctx.fillRect(col, span.top, 3, span.bottom - span.top);
  ctx.fillStyle = INK.m;
  ctx.fillRect(col + 4, span.top, 2, span.bottom - span.top);
  ctx.fillStyle = '#ffc928';
  ctx.fillRect(col - 2, span.top, 9, 3);
  ctx.fillRect(col - 2, span.bottom - 3, 9, 3);
}

/**
 * Where a dressing piece's top row is, and whether it is a pillar.
 * @param item the piece
 * @param floorTop the floor's first row
 * @returns the row
 */
function topOf(item: RoomLook['dressing'][number], floorTop: number): number {
  const height = SPRITES[item.sprite].length * (item.scale ?? 1);
  if (item.fix === 'ceil') return 0;
  return item.fix === 'floor' ? floorTop + (item.down ?? 0) - height : item.high ?? 6;
}

/**
 * The dressing: what hangs and stands in the room (pillars run from the ceiling to the floor).
 * @param ctx the room's context
 * @param room the room
 * @param spot the room's width and floor row
 * @param spot.width the width
 * @param spot.floorTop the floor's first row
 */
export function paintDressing(ctx: CanvasRenderingContext2D, room: RoomLook,
  spot: { width: number; floorTop: number }): void {
  for (const item of room.dressing) {
    const scale = item.scale ?? 1;
    const across = Math.round(spot.width * item.at - SPRITES[item.sprite][0].length * scale / 2);
    if (item.sprite === 'pillar') paintPillar(ctx, across, { top: 4, bottom: spot.floorTop });
    else blit(ctx, item.sprite, across, topOf(item, spot.floorTop), scale);
  }
}

/**
 * The caravan's grime: black mould in the corners, a damp patch spreading down the wall over the
 * trophies, a drip, and a cracked window held with tape.
 * @param ctx the room's context
 * @param spot the room's width and the first row of trophies
 * @param spot.width the width
 * @param spot.bottom the row the damp reaches
 */
export function paintGrime(ctx: CanvasRenderingContext2D,
  spot: { width: number; bottom: number }): void {
  const { width, bottom } = spot;
  // (a smoke stain round the bulb, streaks down the wall, a cobweb in the corner)
  ctx.fillStyle = '#3a3418';
  for (let row = 0; row < 26; row++) {
    ctx.globalAlpha = 0.34 - row * 0.012;
    const left = Math.round(width * 0.55) - 16 + Math.floor(row / 4);
    ctx.fillRect(left, row, 32 - Math.floor(row / 2), 1);
  }
  for (let col = 14; col < width; col += 17) {
    ctx.globalAlpha = 0.12;
    ctx.fillRect(col, 0, 2, bottom);
  }
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#d8d4c8';
  for (let step = 3; step < 24; step++) {
    ctx.fillRect(width - 1 - step, 0, 1, 1);
    ctx.fillRect(width - 1, step, 1, 1);
    ctx.fillRect(width - 1 - Math.floor(step * 0.7), Math.floor(step * 0.7), 1, 1);
    if (step % 7 === 0) {
      for (let arc = 0; arc < step; arc++) ctx.fillRect(width - 1 - arc, step - arc, 1, 1);
    }
  }
  ctx.globalAlpha = 1;
  for (let row = 0; row < 22; row++) for (let col = 0; col < 30 - row; col++) {
    if (scatter(col, row) < 0.9) {
      ctx.fillStyle = scatter(row, col) < 0.5 ? '#1a2a14' : '#2a3a1c';
      ctx.fillRect(col, row, 1, 1);
      ctx.fillRect(width - 1 - col, row, 1, 1);
    }
  }
  ctx.fillStyle = '#3a3418';
  for (let row = 24; row < bottom; row++) {
    const reach = Math.floor(26 + 18 * Math.sin(row / 9)), left = Math.floor(width * 0.3);
    ctx.globalAlpha = Math.max(0.22, 0.6 - (row - 24) / 160);
    ctx.fillRect(left - reach / 2, row, reach * 2, 1);
  }
  ctx.globalAlpha = 1;
  const pane = { col: Math.round(width * 0.22), row: 8 };
  ctx.fillStyle = '#4a3a2a';
  ctx.fillRect(pane.col - 1, pane.row - 1, 22, 17);
  ctx.fillStyle = '#7ab0c8';
  ctx.fillRect(pane.col, pane.row, 20, 15);
  ctx.fillStyle = '#4a3a2a';
  ctx.fillRect(pane.col + 9, pane.row, 2, 15);
  ctx.fillStyle = '#e8e4da';
  for (let step = 0; step < 12; step++) {
    ctx.fillRect(pane.col + 3 + step, pane.row + 1 + step, 1, 1);
    ctx.fillRect(pane.col + 15 - step, pane.row + 2 + step, 1, 1);
  }
  ctx.fillStyle = '#d8ccb8';
  ctx.fillRect(pane.col + 2, pane.row - 2, 7, 2);
  ctx.fillRect(pane.col + 12, pane.row + 14, 7, 2);
  ctx.fillStyle = '#4a8fd8';
  const drip = Math.round(width * 0.1) + 6;
  for (let row = 30; row < 60; row += 5) ctx.fillRect(drip, row, 1, 2);
}
