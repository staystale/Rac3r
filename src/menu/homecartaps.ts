// menu/homecartaps.ts - THE TAPS OVER YOUR PARKED CARS (?homecars): a tap zone laid over each car
// standing outside the home, kept on the car as the camera moves. The home opens the garage with
// a tap, the TYRE RACK switches the rack's car.
import { addButton } from './widgets.ts';
import { homeLineup } from './storycars.ts';
import { TYRE_DIA_M } from '../core/tyresize.ts';
import { homeRackSpots, homeScene } from '../world/levels/homes/scene.ts';
import type { Menu } from '../menu.ts';
import type { FlickerShape } from './tyreflicker.ts';

// px: the least a parked car's tap is, along the car, and across it where no car is beside it
const TOUCH_PX = 44;

/** Puts a tap zone on a screen point. */
export function placeTap(zone: HTMLElement, spot: { x: number; y: number },
  size: { w: number; h: number }): void {
  Object.assign(zone.style, { left: spot.x - size.w / 2 + 'px', top: spot.y - size.h / 2 + 'px',
    width: size.w + 'px', height: size.h + 'px' });
}

/**
 * A tap zone on every car standing outside.
 * @param menu the menu context
 * @param onTap what a tap on a car does, given its model and its own id
 * @returns the zones, in the order the cars stand
 */
export function addCarTaps(menu: Menu, onTap: (carId: string, uid: string) => void): HTMLElement[] {
  return homeLineup(menu).cars.map((car) => addButton(menu, menu.root, '',
    () => onTap(car.carId, car.key), 'htap'));
}

/** @returns whether two rectangles share any area */
const overlaps = (one: DOMRect, other: DOMRect): boolean => one.left < other.right
  && other.left < one.right && one.top < other.bottom && other.top < one.bottom;

/**
 * Lays the car taps over the cars: each is the box round its car's footprint, grown to the least
 * touch size across the car only as far as the next car beside it allows (so no two overlap).
 * @param menu the menu context
 * @param taps the zones, in the order the cars stand
 * @param panel a panel no tap may sit under (a zone that would touches it is left off)
 */
export function placeCarTaps(menu: Menu, taps: HTMLElement[], panel?: HTMLElement): void {
  const boxes = menu.api.hub!.carsOnScreen();
  taps.forEach((zone, index) => {
    const box = boxes[index];
    zone.hidden = !box;
    if (!box) return;
    const room = Math.min(...boxes.filter((other, spot) => other && spot !== index
      && Math.abs(other.y - box.y) < box.h).map((other) => Math.abs(other!.x - box.x)));
    placeTap(zone, box, { w: Math.max(box.w, Math.min(TOUCH_PX, room)),
      h: Math.max(box.h, TOUCH_PX) });
    if (panel) zone.hidden = overlaps(zone.getBoundingClientRect(), panel.getBoundingClientRect());
  });
}

/**
 * Calls fit on the first frame and then on every frame the scene's view differs from the last
 * fit's (two world points through the camera: a pan or a zoom changes them), until the menu goes.
 */
export function followView(menu: Menu, menuBox: HTMLElement, fitNow: () => void): void {
  const hub = menu.api.hub!;
  let seen = '';
  const frame = () => {
    if (!menuBox.isConnected) return;
    const origin = hub.screenAt(0, 0), unit = hub.screenAt(1, 0);
    const view = [origin.x, origin.y, unit.x].map((value) => value.toFixed(1)).join();
    if (view !== seen) {
      seen = view;
      fitNow();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}


// px: the least a rack stack's tap is across (rows packed tighter than this share their gap)
const STACK_TOUCH_PX = 44;

/**
 * ?tyrescreens: a tap zone on every stack standing at home, as the car taps are.
 * @param menu the menu context
 * @param count how many stacks stand
 * @param onTap what a tap on a stack does, given its place
 * @returns the zones, in the order the stacks stand
 */
export function addStackTaps(menu: Menu, count: number, onTap: (index: number) => void):
  HTMLElement[] {
  return Array.from({ length: count }, (unused, index) => addButton(menu, menu.root, '',
    () => onTap(index), 'htap'));
}

/**
 * Lays the stack taps over the stacks: a square of the stacks' own spacing, at most the least
 * touch size, so no two overlap.
 * @param menu the menu context
 * @param taps the zones, in the order the stacks stand
 * @param spots the stacks' places in the world, m
 */
export function placeStackTaps(menu: Menu, taps: HTMLElement[],
  spots: [number, number][]): void {
  const hub = menu.api.hub!, screen = spots.map(([x, y]) => hub.screenAt(x, y));
  const spacing = screen.length > 1 ? Math.hypot(screen[1].x - screen[0].x,
    screen[1].y - screen[0].y) : STACK_TOUCH_PX;
  const side = Math.max(1, Math.min(STACK_TOUCH_PX, spacing));
  taps.forEach((zone, index) => {
    zone.hidden = !screen[index];
    if (screen[index]) placeTap(zone, screen[index], { w: side, h: side });
  });
}

// px: the least the one tap over the whole group of stacks is, across and high
const GROUP_TOUCH_PX = 44;

/**
 * ?tyrescreens: lays the one tap over the whole group of stacks standing at home, at least
 * GROUP_TOUCH_PX each way (none when no stack stands).
 * @param menu the menu context
 * @param zone the tap zone
 * @param count how many stacks stand
 */
export function placeGroupTap(menu: Menu, zone: HTMLElement, count: number): void {
  zone.hidden = count <= 0;
  if (count <= 0) return;
  const hub = menu.api.hub!, spots = homeRackSpots(count).map(([x, y]) => hub.screenAt(x, y));
  const radius = (hub.screenAt(1, 0).x - hub.screenAt(0, 0).x) * TYRE_DIA_M / 2;
  const left = Math.min(...spots.map((spot) => spot.x)) - radius;
  const right = Math.max(...spots.map((spot) => spot.x)) + radius;
  const top = Math.min(...spots.map((spot) => spot.y)) - radius;
  const bottom = Math.max(...spots.map((spot) => spot.y)) + radius;
  placeTap(zone, { x: (left + right) / 2, y: (top + bottom) / 2 },
    { w: Math.max(GROUP_TOUCH_PX, right - left), h: Math.max(GROUP_TOUCH_PX, bottom - top) });
}

/**
 * ?trophyhome: a tap over your house, which opens the trophy room.
 * @param menu the menu context
 * @param open what a tap does
 * @returns the zone
 */
export function addHouseTap(menu: Menu, open: () => void): HTMLElement {
  const house = addButton(menu, menu.root, '', open, 'htap');
  house.setAttribute('aria-label', 'Trophy room');
  return house;
}

/** A footprint on the ground: its middle and size, m. */
interface Footprint { x: number; y: number; w: number; h: number }

/**
 * A footprint as the flicker outlines it, read again each frame.
 * @param menu the menu context
 * @param footprint gives the footprint
 * @returns gives the box of the footprint
 */
const outlineOf = (menu: Menu, footprint: () => Footprint) => (): FlickerShape => {
  const hub = menu.api.hub!, home = footprint(), box = hub.screenAt(home.x, home.y);
  const metre = hub.screenAt(1, 0).x - hub.screenAt(0, 0).x;
  return { box, half: { x: home.w * metre / 2, y: home.h * metre / 2 } };
};

/**
 * Your house as the flicker outlines it, read again each frame.
 * @param menu the menu context
 * @returns gives the box of the house's footprint
 */
export const houseOutline = (menu: Menu) => outlineOf(menu, () => homeScene().house);

/**
 * Lays a tap over a footprint (at least the touch size each way).
 * @param menu the menu context
 * @param zone the zone
 * @param footprint the footprint
 */
function placeOver(menu: Menu, zone: HTMLElement, footprint: Footprint): void {
  const hub = menu.api.hub!, spot = hub.screenAt(footprint.x, footprint.y);
  const metre = hub.screenAt(1, 0).x - hub.screenAt(0, 0).x;
  placeTap(zone, spot, { w: Math.max(TOUCH_PX, footprint.w * metre),
    h: Math.max(TOUCH_PX, footprint.h * metre) });
}

/**
 * Lays the house tap over the house's footprint (at least the touch size each way).
 * @param menu the menu context
 * @param house the zone
 */
export function placeHouseTap(menu: Menu, house: HTMLElement): void {
  placeOver(menu, house, homeScene().house);
}

/**
 * ?homegarage: a tap over the garage, which opens the tyre rack.
 * @param menu the menu context
 * @param open what a tap does
 * @returns the zone
 */
export function addGarageTap(menu: Menu, open: () => void): HTMLElement {
  const garage = addButton(menu, menu.root, '', open, 'htap');
  garage.setAttribute('aria-label', 'Garage: tyre rack');
  return garage;
}

/** The garage as the flicker outlines it (none at a home without one). */
export const garageOutline = (menu: Menu) => outlineOf(menu, () => homeScene().garage!);

/**
 * Cuts a zone back from every box it overlaps, along the way it overlaps least, so no two taps
 * share any area.
 * @param zone the zone
 * @param others the boxes to keep clear of
 */
function clearOfBoxes(zone: HTMLElement, others: DOMRect[]): void {
  for (const other of others) {
    const own = zone.getBoundingClientRect();
    if (!overlaps(own, other)) continue;
    const depthX = Math.min(own.right, other.right) - Math.max(own.left, other.left);
    const depthY = Math.min(own.bottom, other.bottom) - Math.max(own.top, other.top);
    const isCutX = depthX <= depthY, isAfter = isCutX ? other.left + other.width / 2
      > own.left + own.width / 2 : other.top + other.height / 2 > own.top + own.height / 2;
    const left = isCutX && !isAfter ? other.right : own.left;
    const right = isCutX && isAfter ? other.left : own.right;
    const top = !isCutX && !isAfter ? other.bottom : own.top;
    const bottom = !isCutX && isAfter ? other.top : own.bottom;
    Object.assign(zone.style, { left: left + 'px', top: top + 'px',
      width: Math.max(0, right - left) + 'px', height: Math.max(0, bottom - top) + 'px' });
  }
}

/**
 * ?homegarage: lays the garage tap over the garage (at least the touch size), cut back from the
 * car taps and the house tap beside it.
 * @param menu the menu context
 * @param garage the zone
 * @param beside the taps it must not overlap
 */
export function placeGarageTap(menu: Menu, garage: HTMLElement, beside: HTMLElement[]): void {
  placeOver(menu, garage, homeScene().garage!);
  clearOfBoxes(garage, beside.filter((zone) => !zone.hidden).map((zone) =>
    zone.getBoundingClientRect()));
}
