// game/hubcars.ts - YOUR CARS OUTSIDE YOUR HOME (?homecars): every car you own stands in the
// home's yard (story/yardpark.ts parks them in the yard the home scene gives), nose
// out and a little wonky, a real car of the game in its own paint, livery and stickers
// (ai/trafficParked.ts parkHome). The car at home - the one the garage opens on - is the
// player's own car, stood in its place; a rig at home stands along the first row as before and
// the other cars park beyond its tail. Tapping another car makes that one the car at home.
import { applyLivery, ROSTER } from '../cars.ts';
import { FIX } from '../core/fixes.ts';
import { parkCar, wakeCar } from '../ai/standing.ts';
import type { HomeStand } from '../ai/trafficParked.ts';
import { reset } from '../vehicle.ts';
import { SCANYAH_TRAILER } from '../newcars.ts';
import { TRACTOR_IDS } from '../physics/trailer.ts';
import { homeScene } from '../world/levels/homes/scene.ts';
import { startHome } from '../story/homes.ts';
import { parkInYard } from '../story/yardpark.ts';
import type { Standing, Yard } from '../story/yardpark.ts';
import { selectCar } from './controls.ts';
import { screenAt } from './hubscene.ts';
import { game, shared } from './state.ts';
import { wearLook } from '../hurtwear.ts';
import type { Livery } from '../menu/profile.ts';
import type { HurtLook } from '../story/hurtlook.ts';

/**
 * A car you own, in the order it stands: its model, its paint, what its wonkiness is from, and
 * the damage it shows (none: whole).
 */
export interface HomeCar {
  carId: string; livery: Livery | null; key: string; uses: number; hurt?: HurtLook | null;
}

// m: a trailer's kingpin sits this far in over the tractor's rear (story/homes.ts)
const KINGPIN_OVERLAP_M = 1;
// the least cold share the car at home's exhaust shows at, so a few puffs show on a mild day
const HOME_EXHAUST_SHARE = 0.35;
// m: the room left beyond a rig's tail
const RIG_TAIL_ROOM_M = 1;

/** Where a car at home stands, and how big it is (m, rad). */
interface Placed { x: number; y: number; heading: number; lengthM: number; widthM: number }

// where each car stands now, in the order they were given (the car at home: its own, live)
let standing: (Placed | null)[] = [];
let current = -1;

/** @returns how long the rig at home is, m (0: the car at home is not a rig) */
function rigLengthM(): number {
  const spec = game.car.spec;
  return TRACTOR_IDS.includes(String(spec.id)) ? spec.len + SCANYAH_TRAILER.len
    - KINGPIN_OVERLAP_M : 0;
}

/** @returns a model's length and width, m */
function sizeOf(carId: string): { lengthM: number; widthM: number } {
  const row = ROSTER.find((entry) => entry.id === carId)!;
  return { lengthM: row.len, widthM: row.wid };
}

/**
 * Parks the cars shown in the yard, all but the one that stands in its own bay (none: -1).
 * @param shown the cars
 * @param yard the yard
 * @param apart the index of the car that is not parked in the yard's rows
 * @returns each car's place (null: none)
 */
function placesOf(shown: HomeCar[], yard: Yard, apart: number): (Standing | null)[] {
  const rows = shown.filter((unused, index) => index !== apart);
  const parked = parkInYard(rows.map((car) => ({ ...sizeOf(car.carId), key: car.key,
    uses: car.uses })), yard);
  return shown.map((unused, index) => (index === apart ? null
    : parked[index - (apart >= 0 && index > apart ? 1 : 0)]));
}

/**
 * Stands your cars at home: the car at home in its place (made the player's car when it is not),
 * every other car in its own as a parked car. Cars beyond what the home holds are not shown.
 * @param cars the cars you own, in the order they stand
 * @param atHome which of them is at home
 */
export function parkHomeCars(cars: HomeCar[], atHome: number): void {
  current = atHome;
  const mine = cars[atHome];
  if (!mine) return;
  if (game.car.spec.id !== mine.carId) selectCar(mine.carId);
  applyLivery(game.car.spec, mine.livery);
  const rigM = rigLengthM(), { shown, places } = layOut(cars, atHome);
  const mineAt = places[atHome];
  if (!rigM && mineAt) {
    reset(game.car, mineAt.x, mineAt.y, mineAt.heading);
    shared.renderer.snap?.(game.car);
  }
  wearLook(game.car, mine.hurt ?? null);
  // (the car at home is the one with its engine running: exhaust, lights, idle voice)
  parkCar(game.car, { request: true }, 'hub');
  game.car.exhaustFloor = HOME_EXHAUST_SHARE;
  wakeCar(game.car, { request: true });
  standing = places.map((place, index) => (place ? { ...place, ...sizeOf(shown[index].carId) }
    : null));
  game.traffic.parkHome(standsOf(shown, places, atHome));
  if (FIX.homegarage) warmPictures();
}

/** The cars shown and the place of each (the rig at a home with its own lorry bay is not in the rows). */
function layOut(cars: HomeCar[], atHome: number): { shown: HomeCar[]; places: (Standing | null)[] } {
  const rigM = rigLengthM(), scene = homeScene(), yard = scene.yard();
  if (rigM && scene.isRigInRow) yard.eastX -= rigM + RIG_TAIL_ROOM_M;
  const shown = cars.slice(0, startHome().cars);
  return { shown, places: placesOf(shown, yard, rigM && !scene.isRigInRow ? atHome : -1) };
}

/** Every car but the one at home as a stand: its bay, paint and damage. */
function standsOf(shown: HomeCar[], places: (Standing | null)[], atHome: number): HomeStand[] {
  return shown.flatMap((car, index) => {
    const place = places[index];
    return index === atHome || !place ? []
      : [{ bay: { ...place, len: 0, wid: 0, kind: 'forward' as const, lot: 'home',
        carId: car.carId }, livery: car.livery, hurt: car.hurt }];
  });
}

/**
 * ?homegarage: the stands of your cars outside the home as they stand in its hub, all but the car
 * at home (the car being driven leaves its place empty): the Carstle's track parks them again.
 * @param cars the cars you own, in the order they stand
 * @param atHome which of them is at home
 * @returns the stands
 */
export function yardStands(cars: HomeCar[], atHome: number): HomeStand[] {
  const { shown, places } = layOut(cars, atHome);
  return standsOf(shown, places, atHome);
}

// the cars' pictures painted ahead of the first frame that draws them, this many a frame
const PICTURES_PER_FRAME = 6;

/**
 * ?homegarage: paints the pictures of the cars at home a few a frame, so the first frame that draws
 * a yard of them (the hub opening, the Carstle's track) does not paint one for each model in one go.
 */
export function warmPictures(): void {
  const specs = game.traffic.parked.filter((entry) => entry.isHome || entry.isYard)
    .map((entry) => entry.car.spec);
  let next = 0;
  const step = (): void => {
    const end = Math.min(specs.length, next + PICTURES_PER_FRAME);
    for (; next < end; next++) shared.renderer.pixelCar(specs[next] as never);
    if (next < specs.length) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * The four corners of every car at home in the world (the corners of its length and width, turned
 * to its heading), m, in the order the cars were given.
 * @returns the corners of each car (none for a car not shown)
 */
export function homeCarCorners(): ({ x: number; y: number }[] | null)[] {
  return standing.map((place, index) => {
    if (!place) return null;
    const pose = index === current && game.car ? { x: game.car.x, y: game.car.y,
      heading: game.car.heading } : place;
    const cos = Math.cos(pose.heading), sin = Math.sin(pose.heading);
    return [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([along, across]) => ({
      x: pose.x + (along * place.lengthM * cos - across * place.widthM * sin) / 2,
      y: pose.y + (along * place.lengthM * sin + across * place.widthM * cos) / 2 }));
  });
}

/**
 * Where each car at home is on the screen now: the box round its footprint through the hub
 * camera, css px, in the order the cars were given.
 * @returns the boxes' middles and sizes
 */
export function homeCarsOnScreen(): ({ x: number; y: number; w: number; h: number } | null)[] {
  return homeCarCorners().map((worldCorners) => {
    if (!worldCorners) return null;
    const corners = worldCorners.map((corner) => screenAt(corner.x, corner.y));
    const screenXs = corners.map((corner) => corner.x);
    const screenYs = corners.map((corner) => corner.y);
    const left = Math.min(...screenXs), top = Math.min(...screenYs);
    return { x: (left + Math.max(...screenXs)) / 2, y: (top + Math.max(...screenYs)) / 2,
      w: Math.max(...screenXs) - left, h: Math.max(...screenYs) - top };
  });
}
