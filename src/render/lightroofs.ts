// ROOFS AND BODIES OVER THE LIGHT: a headlight beam on the road under or beside a roof
// lights the road, never the roof (a bumper-height beam never reaches a roof 3 m up: a petrol
// canopy, a shop, a services hall, a shack, the pit garages, grandstands, hangars, towers, official
// boxes, marshal huts, flat-roofed buildings, a rock arch's span). The roofs go in the decks' order
// (render/lightdecks.ts, render/light.ts paintUnderDecks): the cars' beams and glows, then the dark
// back over the roofs, then the lamps (a lamp hangs above and lights a roof). A spark under a car
// does not open the dark through its body (the spark is drawn under the car, so its glow was
// brightening the roof).
import { PROPS } from '../world/state.ts';
import { GAS_CANOPY, GAS_SHOP, SHACK_M } from '../world/desertjunk.ts';
import { SERVICES_HALL } from '../world/stationbrands.ts';
import { archShape } from '../world/formations.ts';
import { isOnLevel, traceDecks } from './lightdecks.ts';
import { propsMatching } from './overheadprops.ts';
import type { CarLevel, DeckMapping } from './lightdecks.ts';
import type { Prop } from '../world/types.ts';
import { rigOf } from './riglamps.ts';
import type { RenderCar, RenderGame } from './types.ts';

/** The light map's mapping with its context (a pass over the roofs). */
export interface RoofPainter extends DeckMapping {
  lightCtx: CanvasRenderingContext2D;
}

type RoofBox = [number, number, number, number];

// the roofs of the fixed-box kinds (kind -> its box in the prop's own frame: centre x, y, width,
// depth, m); the sized kinds are in roofBox
const FIXED_ROOFS: Record<string, RoofBox> = {
  canopy: GAS_CANOPY,
  gasstation: GAS_SHOP,
  services: SERVICES_HALL,
  shack: [0, 0, SHACK_M[0], SHACK_M[1]],
  // (the stilted cabin's roof, render/props/buildings.ts drawOfficialBox; the marshal hut's solid)
  official_box: [0, 0, 4.4, 3.6],
  marshal: [0, 0, 2.4, 2],
};
// a twin tower's side when it has no size, m (render/props/structures.ts)
const TWIN_TOWER_M = 11;
// a grandstand's size when it has none, m (render/props/buildings.ts drawGrandstand)
const STAND_W_M = 36, STAND_H_M = 7.5;

// the roofs sized by their prop (a stadium's lattice ring is open: left alone)
const SIZED_ROOFS: Record<string, (prop: Prop) => RoofBox | null> = {
  grandstand: (prop) => [0, 0, prop.w || STAND_W_M, prop.h || STAND_H_M],
  stadium_grandstand: (prop) => [0, 0, prop.w || STAND_W_M, prop.h || STAND_H_M],
  garages: (prop) => [0, 0, prop.w!, prop.h!],
  hangar: (prop) => [0, 0, prop.w!, prop.h!],
  block: (prop) => (prop.lattice ? null : [0, 0, prop.w!, prop.h!]),
  tower: (prop) => [0, 0, prop.w || prop.size || 9, prop.h || prop.size || 9],
  twintower: (prop) => [0, 0, prop.size || TWIN_TOWER_M, prop.size || TWIN_TOWER_M],
};

/**
 * The roof box of a prop, in its own frame.
 * @param prop the prop
 * @returns centre x, y, width, depth in m; null when the kind has no roof here
 */
function roofBox(prop: Prop): RoofBox | null {
  const sized = SIZED_ROOFS[prop.kind];
  return sized ? sized(prop) : FIXED_ROOFS[prop.kind] || null;
}

const hasRoof = (prop: Prop): boolean => roofBox(prop) !== null || prop.kind === 'arch'
  || prop.kind === 'garagerow';

/**
 * Adds a pit garage row's roof (its front and back lines, world m) to the path.
 * @param ctx the light map's context (identity transform)
 * @param map the world-to-art-px mapping
 * @param prop the garage row
 * @returns true when added
 */
function traceGarageRow(ctx: CanvasRenderingContext2D, map: DeckMapping, prop: Prop): boolean {
  const front = prop.front, back = prop.back;
  if (!front?.length || !back?.length) return false;
  const first = front[0];
  if (!map.isNear(map.artX(first[0]), map.artY(first[1]), 400 * map.artPerMetre())) return false;
  const line = [...front, ...[...back].reverse()];
  line.forEach(([x, y], idx) => {
    if (idx) ctx.lineTo(map.artX(x), map.artY(y));
    else ctx.moveTo(map.artX(x), map.artY(y));
  });
  ctx.closePath();
  return true;
}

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
 * Adds every roof on the map (canopy, shop, services hall, shack, pit garages, grandstands,
 * hangars, towers, boxes, huts, buildings, an arch's span) to the path, as the decks are: the
 * night layer puts the dark back over them after the cars' light and before the lamps' (a lamp
 * hangs above a roof and lights it; a bumper-height beam never does).
 * @param ctx the light map's context (identity transform)
 * @param map the world-to-art-px mapping
 * @returns how many were added (0 with the switch off)
 */
function traceRoofs(ctx: CanvasRenderingContext2D, map: DeckMapping): number {
  if (!PROPS) return 0;
  let count = 0;
  for (const prop of propsMatching(hasRoof)) {
    const box = roofBox(prop);
    if (box) {
      if (traceRoofBox(ctx, map, prop, box)) count++;
    } else if (prop.kind === 'arch') {
      if (traceArchSpan(ctx, map, prop)) count++;
    } else if (prop.kind === 'garagerow' && traceGarageRow(ctx, map, prop)) count++;
  }
  return count;
}

/**
 * Adds the decks and the roofs to the light map's path.
 * @param ctx the light map's context (identity transform)
 * @param map the world-to-art-px mapping
 * @returns how many were added
 */
export function traceOverheads(ctx: CanvasRenderingContext2D, map: DeckMapping): number {
  return traceDecks(ctx, map) + traceRoofs(ctx, map);
}

/** What clipOutBodies reads from the glow painter: the context and its mapping. */
export interface BodyMapping {
  ctx: CanvasRenderingContext2D;
  mapX: (worldX: number) => number;
  mapY: (worldY: number) => number;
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
