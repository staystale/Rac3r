// menu/homecartaps.ts - THE TAPS OVER YOUR PARKED CARS (?homecars): a tap zone laid over each car
// standing outside the home, kept on the car as the camera moves. The home opens the garage with
// a tap, the TYRE RACK switches the rack's car.
import { addButton } from './widgets.ts';
import { homeLineup } from './storycars.ts';
import type { Menu } from '../menu.ts';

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
