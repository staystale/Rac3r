// menu/tyrefloor.ts - THE TYRE SCREEN'S MIDDLE IN TEST (?tyrescreens): a plain garage floor with
// the car, drawn with its own sprite (menu.api.carSprite), and the tyres in a row, each the game's
// own tyre stack sprite (render/tyresprite.ts) with its brand strip and tread; eight to a page.
// A tap on a stack picks it (the canvas hit-tests: nothing is laid over the stacks).
import { trackCanvas } from '../core/memorybudget.ts';
import { tyreOf } from '../cars.ts';
import { stackLook } from '../game/hubrack.ts';
import { tyreSprite } from '../render/tyresprite.ts';
import type { MakeSprite } from '../render/tyresprite.ts';
import type { FlickerShape } from './tyreflicker.ts';
import { meanOf } from './tyredata.ts';
import type { TyreEntry } from './tyredata.ts';

// how many stacks stand on the floor at once
export const FLOOR_PAGE = 8;

// the floor's two greys (a plain concrete floor in big squares), px
const FLOOR_COL = ['#3a3840', '#34323a'], SQUARE_PX = 32;

/** Where one stack stands on the screen, css px. */
interface Standing { x: number; y: number; radius: number }

/** A drawn floor: where its stacks stand, and where a tap lands. */
export interface Floor {
  stackAt: (index: number) => Standing | undefined;
  pickAt: (x: number, y: number) => number;
  ringOf: (index: number) => () => FlickerShape;
}

// the stack sprites, made once each (the sprite cache the objects layer would hold)
const sprites = new Map<string, { c: HTMLCanvasElement; size: number }>();
const make: MakeSprite = (key, size, paint) => {
  let sprite = sprites.get(key + '|' + size);
  if (!sprite) {
    const canvas = trackCanvas(document.createElement('canvas'));
    canvas.width = canvas.height = size;
    paint(canvas.getContext('2d')!, size);
    sprite = { c: canvas, size };
    sprites.set(key + '|' + size, sprite);
  }
  return sprite;
};

/** Paints the plain floor over the canvas. */
function paintFloor(ctx: CanvasRenderingContext2D, area: DOMRect): void {
  for (let top = 0; top < area.height; top += SQUARE_PX) {
    for (let left = 0; left < area.width; left += SQUARE_PX) {
      ctx.fillStyle = FLOOR_COL[((left + top) / SQUARE_PX) % 2];
      ctx.fillRect(left, top, SQUARE_PX, SQUARE_PX);
    }
  }
}

/**
 * Draws the car sprite on the floor, on whole pixels, its long side along the box's long side
 * (nose up in portrait, nose to the right in landscape).
 */
function paintCar(ctx: CanvasRenderingContext2D, car: { c: HTMLCanvasElement },
  box: { x: number; y: number; w: number; h: number }, isTall: boolean): void {
  const isNoseUp = car.c.height >= car.c.width;
  const turned = isNoseUp !== isTall;
  const spriteW = turned ? car.c.height : car.c.width;
  const spriteH = turned ? car.c.width : car.c.height;
  const scale = Math.max(1, Math.floor(Math.min(box.w / spriteW, box.h / spriteH)));
  ctx.save();
  ctx.translate(box.x + box.w / 2, box.y + box.h / 2);
  if (turned) ctx.rotate(isTall ? -Math.PI / 2 : Math.PI / 2);
  const width = car.c.width * scale, height = car.c.height * scale;
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(-width / 2 + 4, -height / 2 + 6, width, height);
  ctx.drawImage(car.c, -width / 2, -height / 2, width, height);
  ctx.restore();
}

/** Draws one stack standing at a place, its sprite whole device pixels across. */
function paintStack(ctx: CanvasRenderingContext2D, entry: TyreEntry, spot: Standing): void {
  const tyre = tyreOf(entry.tyre), look = stackLook(tyre);
  const sprite = tyreSprite(make, 'stack', { x: 0, y: 0, kind: 'tyrestack', down: 0, ang: 0,
    hx: 0, hy: 0, wear: meanOf(entry.wear), brand: look.brand, tread: look.tread });
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath();
  ctx.arc(spot.x + 4, spot.y + 5, spot.radius, 0, Math.PI * 2);
  ctx.fill();
  const side = spot.radius * 2;
  ctx.drawImage(sprite.c, spot.x - spot.radius, spot.y - spot.radius, side, side);
}

/**
 * Lays out and paints the Test floor.
 * @param canvas the floor's canvas (it is sized to the free band)
 * @param area the free band between the panels, css px
 * @param scene what stands on it
 * @param scene.car the car's sprite
 * @param scene.stacks the stacks of this page (up to FLOOR_PAGE)
 * @returns the floor
 */
export function paintTestFloor(canvas: HTMLCanvasElement, area: DOMRect,
  scene: { car: { c: HTMLCanvasElement }; stacks: TyreEntry[] }): Floor {
  const isTall = area.height > area.width;
  canvas.width = Math.round(innerWidth);
  canvas.height = Math.round(innerHeight);
  canvas.style.cssText = `width:${canvas.width}px;height:${canvas.height}px;`;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.fillStyle = '#2c2a31';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(area.left, area.top);
  ctx.beginPath();
  ctx.rect(0, 0, area.width, area.height);
  ctx.clip();
  paintFloor(ctx, area);
  const standing: Standing[] = [];
  const pad = 12, wide = isTall ? area.width : area.width / 2, rows = isTall ? 1 : 2;
  const cellW = isTall ? (area.width - pad * 2) / FLOOR_PAGE : (wide - pad * 2) / 4;
  const cellH = isTall ? area.height * 0.3 : (area.height - pad * 2) / rows;
  const radius = Math.max(8, Math.min(cellW * 0.42, cellH * 0.42, 36));
  scene.stacks.forEach((entry, index) => {
    const column = isTall ? index : index % 4, row = isTall ? 0 : Math.floor(index / 4);
    standing.push({ x: (isTall ? pad : wide) + cellW * (column + 0.5),
      y: isTall ? area.height - cellH / 2 : pad + cellH * (row + 0.5), radius });
  });
  const carBox = isTall ? { x: pad, y: pad, w: area.width - pad * 2,
    h: area.height - cellH - pad * 2 } : { x: pad, y: pad, w: wide - pad * 2,
    h: area.height - pad * 2 };
  paintCar(ctx, scene.car, carBox, isTall);
  scene.stacks.forEach((entry, index) => paintStack(ctx, entry, standing[index]));
  ctx.restore();
  const onScreen = (spot: Standing): Standing => ({ x: spot.x + area.left, y: spot.y + area.top,
    radius: spot.radius });
  return {
    stackAt: (index) => (standing[index] ? onScreen(standing[index]) : undefined),
    pickAt: (x, y) => standing.findIndex((spot) => Math.hypot(x - area.left - spot.x,
      y - area.top - spot.y) <= Math.max(spot.radius, 22)),
    ringOf: (index) => () => {
      const spot = standing[index];
      return spot ? { ring: { x: spot.x + area.left, y: spot.y + area.top },
        radius: spot.radius } : null;
    },
  };
}
