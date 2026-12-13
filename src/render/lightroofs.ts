// ROOFS AND BODIES OVER THE LIGHT (?draworder): a headlight beam on the road under or beside a roof
// lights the road, never the roof (a petrol canopy, a shop, a services hall, a shack, a rock arch's
// span: the night layer, render/light.ts, puts the dark back over them after every light), and a
// spark under a car does not open the dark through its body (the spark is drawn under the car, so
// its glow was brightening the roof: sparkClipBodies).
import { PROPS } from '../world/state.ts';
import { GAS_CANOPY, GAS_SHOP, SHACK_M } from '../world/desertjunk.ts';
import { SERVICES_HALL } from '../world/stationbrands.ts';
import { archShape } from '../world/formations.ts';
import { darkenCovers, isOnLevel } from './lightdecks.ts';
import type { CarLevel, DeckMapping } from './lightdecks.ts';
import type { PoolPainter } from './lamppools.ts';
import type { Prop } from '../world/types.ts';
import { rigOf } from './riglamps.ts';
import { FIX } from '../core/fixes.ts';
import type { RenderCar, RenderGame } from './types.ts';

/** The light map's mapping with its context (a pass over the roofs). */
export interface RoofPainter extends DeckMapping {
  lightCtx: CanvasRenderingContext2D;
}

// the roofs (kind -> its box in the prop's own frame: centre x, y, width, depth, m)
const ROOF_BOXES: Record<string, [number, number, number, number][]> = {
  canopy: [GAS_CANOPY],
  gasstation: [GAS_SHOP],
  services: [SERVICES_HALL],
  shack: [[0, 0, SHACK_M[0], SHACK_M[1]]],
};

/**
 * Adds a box in a prop's own frame (turned by its rot) to the path, when it reaches the map.
 * @param ctx the light map's context (identity transform)
 * @param map the world-to-art-px mapping
 * @param prop the prop
 * @param box centre x, y, width, depth in the prop's frame, m
 * @returns true when added
 */
function traceRoofBox(ctx: CanvasRenderingContext2D, map: DeckMapping, prop: Prop,
  box: [number, number, number, number]): boolean {
  const [boxX, boxY, wide, deep] = box;
  const cos = Math.cos(prop.rot || 0), sin = Math.sin(prop.rot || 0);
  const centreX = map.artX(prop.x + cos * boxX - sin * boxY);
  const centreY = map.artY(prop.y + sin * boxX + cos * boxY);
  if (!map.isNear(centreX, centreY, Math.max(wide, deep) * map.artPerMetre())) return false;
  for (let corner = 0; corner < 4; corner++) {
    const localX = boxX + (corner === 0 || corner === 3 ? -wide : wide) / 2;
    const localY = boxY + (corner < 2 ? -deep : deep) / 2;
    const pointX = map.artX(prop.x + cos * localX - sin * localY);
    const pointY = map.artY(prop.y + sin * localX + cos * localY);
    if (corner === 0) ctx.moveTo(pointX, pointY);
    else ctx.lineTo(pointX, pointY);
  }
  ctx.closePath();
  return true;
}

/**
 * Adds a rock arch's span (the stroke along its top) to the path as a thin quad strip.
 * @param ctx the light map's context (identity transform)
 * @param map the world-to-art-px mapping
 * @param prop the arch
 * @returns true when added
 */
function traceArchSpan(ctx: CanvasRenderingContext2D, map: DeckMapping, prop: Prop): boolean {
  const { span, width } = archShape(prop);
  if (!map.isNear(map.artX(prop.x), map.artY(prop.y), (prop.s || 18) * map.artPerMetre())) {
    return false;
  }
  const cos = Math.cos(prop.rot || 0), sin = Math.sin(prop.rot || 0), half = width / 2;
  const point = (x: number, y: number) => [map.artX(prop.x + cos * x - sin * y),
    map.artY(prop.y + sin * x + cos * y)];
  // (down one edge of the stroke and back up the other)
  const edge = [...span.map(([x, y]) => point(x, y - half)),
    ...span.map(([x, y]) => point(x, y + half)).reverse()];
  edge.forEach(([x, y], idx) => (idx ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  return true;
}

/**
 * The night's dark put back over every roof (canopy, shop, services hall, shack, arch's span) on
 * the map, last of all: no beam, glow or lamp pool lights a roof's top.
 * @param pools the light map and its mapping
 * @param darkFill the night's dark this frame
 */
function darkenRoofs(pools: RoofPainter, darkFill: string): void {
  if (!PROPS || !FIX.draworder) return;
  const ctx = pools.lightCtx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  let count = 0;
  for (const prop of PROPS) {
    const boxes = ROOF_BOXES[prop.kind];
    if (boxes) {
      for (const box of boxes) if (traceRoofBox(ctx, pools, prop, box)) count++;
    } else if (prop.kind === 'arch' && traceArchSpan(ctx, pools, prop)) count++;
  }
  if (!count) return;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  ctx.fill('nonzero');
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = darkFill;
  ctx.fill('nonzero');
}

/** What clipOutBodies reads from the glow painter: the context and its mapping. */
export interface BodyMapping {
  ctx: CanvasRenderingContext2D;
  mapX: (worldX: number) => number;
  mapY: (worldY: number) => number;
}

/**
 * The dark put back over what hangs above the cars, last of all: the tunnel covers, then (with
 * ?draworder) the roofs.
 * @param pools the light map and its mapping
 * @param darkFill the night's dark this frame
 */
export function darkenOverheads(pools: PoolPainter, darkFill: string): void {
  darkenCovers(pools, darkFill);
  darkenRoofs(pools, darkFill);
}

/**
 * Sets the light map's clip to everything but the cars' bodies (their footprints), so what is
 * painted next (the sparks' opened dark) never reaches a body: the spark under a car is hidden.
 * The caller saves the context before and restores it after.
 * @param map the light map's context and mapping
 * @param cars the cars drawn (each a footprint)
 * @param level which cars count
 */
export function clipOutBodies(map: BodyMapping, cars: RenderCar[], level: CarLevel) {
  const ctx = map.ctx, canvas = ctx.canvas;
  ctx.beginPath();
  ctx.rect(0, 0, canvas.width, canvas.height);
  for (const car of cars) {
    if (!isOnLevel(car, level)) continue;
    const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
    const halfLen = car.spec.len / 2, halfWid = car.spec.wid / 2;
    for (let corner = 0; corner < 4; corner++) {
      const along = corner === 0 || corner === 3 ? -halfLen : halfLen;
      const across = corner < 2 ? -halfWid : halfWid;
      const pointX = map.mapX(car.x + cos * along - sin * across);
      const pointY = map.mapY(car.y + sin * along + cos * across);
      if (corner === 0) ctx.moveTo(pointX, pointY);
      else ctx.lineTo(pointX, pointY);
    }
    ctx.closePath();
  }
  ctx.clip('evenodd');
}

// the cars the sparks' clip leaves out, reused each frame
const BODY_CARS: RenderCar[] = [];

/**
 * Collects the cars of a pass (traffic, the AI, the player's rig) into BODY_CARS.
 * @param game the game drawn
 * @param level which cars
 * @returns the cars
 */
export function bodiesOf(game: RenderGame, level: CarLevel): RenderCar[] {
  BODY_CARS.length = 0;
  const add = (car: RenderCar) => {
    if (isOnLevel(car, level)) BODY_CARS.push(car);
  };
  if (game.traffic) for (const car of game.traffic.cars) add(car);
  for (const rival of game.ai || []) add(rival.car);
  for (const car of rigOf(game.car)) add(car);
  return BODY_CARS;
}
