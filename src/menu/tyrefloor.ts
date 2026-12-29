// menu/tyrefloor.ts - THE TYRE SCREEN'S MIDDLE IN TEST (?tyrescreens): a plain garage floor with
// the car, drawn with its own sprite (menu.api.carSprite), and the tyres in a row, each the game's
// own tyre stack sprite (render/tyresprite.ts) with its brand strip and tread; eight to a page.
// A tap on a stack picks it (the canvas hit-tests: nothing is laid over the stacks).
// ?tyresimple: the floor may stand several cars (the Story floor of the bigger homes) and shows
// the picked car with its lights and exhaust and the picked stack raised and turning
// (menu/tyrefloorfx.ts).
import { trackCanvas } from '../core/memorybudget.ts';
import { tyreOf } from '../cars.ts';
import { stackLook } from '../game/hubrack.ts';
import { tyreSprite } from '../render/tyresprite.ts';
import type { MakeSprite } from '../render/tyresprite.ts';
import type { FlickerShape } from './tyreflicker.ts';
import { meanOf } from './tyredata.ts';
import { growOf, liftOf, paintCarEffects } from './tyrefloorfx.ts';
import type { FloorBox } from './tyrefloorfx.ts';
import type { TyreEntry } from './tyredata.ts';

// how many stacks stand on the floor at once
export const FLOOR_PAGE = 8;

// the floor's two greys (a plain concrete floor in big squares), px
const FLOOR_COL = ['#3a3840', '#34323a'], SQUARE_PX = 32;

/** Where one stack stands on the screen, css px. */
interface Standing { x: number; y: number; radius: number }

/** What stands on the floor. */
export interface FloorScene {
  car?: { c: HTMLCanvasElement };   // Test: the one car
  cars?: { c: HTMLCanvasElement }[];   // ?tyresimple: your cars (up to FLOOR_CARS)
  stacks: TyreEntry[];
  lit?: number;   // the car (its place in cars) with its lights and exhaust on
  lifted?: { index: number; startMs: number };   // the stack raised and turning
  nowMs?: number;   // the wall clock, for what moves
}

// how many cars stand on the floor at once, when it stands several
export const FLOOR_CARS = 3;

/** A drawn floor: where its stacks and cars stand, and where a tap lands. */
export interface Floor {
  stackAt: (index: number) => Standing | undefined;
  pickAt: (x: number, y: number) => number;
  ringOf: (index: number) => () => FlickerShape;
  pickCarAt: (x: number, y: number) => number;
  carRingOf: (index: number) => () => FlickerShape;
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
  box: FloorBox, isTall: boolean): FloorBox {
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
  const across = turned ? height : width, along = turned ? width : height;
  return { x: box.x + box.w / 2 - across / 2, y: box.y + box.h / 2 - along / 2, w: across,
    h: along };
}

/** Draws one stack standing at a place, its sprite whole device pixels across. */
function paintStack(ctx: CanvasRenderingContext2D, entry: TyreEntry, spot: Standing,
  lift?: { raised: number; angle: number }): void {
  const tyre = tyreOf(entry.tyre), look = stackLook(tyre), raised = lift?.raised ?? 0;
  const sprite = tyreSprite(make, 'stack', { x: 0, y: 0, kind: 'tyrestack', down: 0, ang: 0,
    hx: 0, hy: 0, wear: meanOf(entry.wear), brand: look.brand, tread: look.tread });
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath();
  ctx.arc(spot.x + 4 + raised * 4, spot.y + 5 + raised * 5, spot.radius * growOf(raised), 0,
    Math.PI * 2);
  ctx.fill();
  const side = spot.radius * 2 * growOf(raised);
  ctx.save();
  ctx.translate(spot.x, spot.y);
  if (lift) ctx.rotate(lift.angle);
  ctx.drawImage(sprite.c, -side / 2, -side / 2, side, side);
  ctx.restore();
}

/** @returns where each car of a scene stands: the box it is drawn in, css px, in the area */
function carBoxes(count: number, area: DOMRect, cellH: number): FloorBox[] {
  const isTall = area.height > area.width, pad = 12, wide = isTall ? area.width : area.width / 2;
  if (count <= 1) {
    return [isTall ? { x: pad, y: pad, w: area.width - pad * 2, h: area.height - cellH - pad * 2 }
      : { x: pad, y: pad, w: wide - pad * 2, h: area.height - pad * 2 }];
  }
  return Array.from({ length: count }, (unused, index) => (isTall
    ? { x: pad + (area.width - pad * 2) / count * index, y: pad,
      w: (area.width - pad * 2) / count, h: area.height - cellH - pad * 2 }
    : { x: pad, y: pad + (area.height - pad * 2) / count * index, w: wide - pad * 2,
      h: (area.height - pad * 2) / count }));
}

/**
 * Lays out and paints the floor.
 * @param canvas the floor's canvas (it is sized to the free band)
 * @param area the free band between the panels, css px
 * @param scene what stands on it
 * @returns the floor
 */
export function paintTestFloor(canvas: HTMLCanvasElement, area: DOMRect,
  scene: FloorScene): Floor {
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
  const cars = scene.cars ?? (scene.car ? [scene.car] : []), nowMs = scene.nowMs ?? 0;
  const drawn = carBoxes(cars.length, area, cellH).map((box, index) => {
    const placed = paintCar(ctx, cars[index], box, isTall);
    if (index === scene.lit) paintCarEffects(ctx, placed, { isTall, nowMs });
    return placed;
  });
  scene.stacks.forEach((entry, index) => paintStack(ctx, entry, standing[index],
    scene.lifted?.index === index ? liftOf(scene.lifted.startMs, nowMs) : undefined));
  ctx.restore();
  return floorOf(area, standing, drawn);
}

/** @returns the floor's hit-testing and outlines for what was drawn */
function floorOf(area: DOMRect, standing: Standing[], cars: FloorBox[]): Floor {
  const onScreen = (spot: Standing): Standing => ({ x: spot.x + area.left, y: spot.y + area.top,
    radius: spot.radius });
  const corners = (box: FloorBox) => [{ x: box.x, y: box.y }, { x: box.x + box.w, y: box.y },
    { x: box.x + box.w, y: box.y + box.h }, { x: box.x, y: box.y + box.h }]
    .map((spot) => ({ x: spot.x + area.left, y: spot.y + area.top }));
  return {
    stackAt: (index) => (standing[index] ? onScreen(standing[index]) : undefined),
    pickAt: (x, y) => standing.findIndex((spot) => Math.hypot(x - area.left - spot.x,
      y - area.top - spot.y) <= Math.max(spot.radius, 22)),
    ringOf: (index) => () => {
      const spot = standing[index];
      return spot ? { ring: { x: spot.x + area.left, y: spot.y + area.top },
        radius: spot.radius } : null;
    },
    pickCarAt: (x, y) => cars.findIndex((box) => x - area.left >= box.x - 6
      && x - area.left <= box.x + box.w + 6 && y - area.top >= box.y - 6
      && y - area.top <= box.y + box.h + 6),
    carRingOf: (index) => () => (cars[index] ? { corners: corners(cars[index]) } : null),
  };
}
