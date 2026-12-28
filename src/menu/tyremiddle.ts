// menu/tyremiddle.ts - THE TYRE SCREEN'S MIDDLE IN STORY (?tyrescreens): the home scene as the hub
// frames it (game/hubscene.ts frameRack), cars parked and tyre stacks in rows, in the band the two
// panels leave free; a tap zone on every car and every stack (menu/homecartaps.ts), laid over them
// and shown as NOTHING; the sets the stacks show - the rack's, or the shop's choice
// (game/hubrack.ts showSets) - put back the moment the screen goes, whatever the way out. The
// save is never touched.
import { FIX } from '../core/fixes.ts';
import { TYRE_DIA_M } from '../core/tyresize.ts';
import { homeRackSpots } from '../world/levels/homes/scene.ts';
import { homeCarCorners } from '../game/hubcars.ts';
import { liftStack, showSets } from '../game/hubrack.ts';
import { addCarTaps, addStackTaps, followView, placeCarTaps, placeStackTaps } from
  './homecartaps.ts';
import { flickerLengthMs } from './tyreflicker.ts';
import type { FlickerShape } from './tyreflicker.ts';
import type { Menu } from '../menu.ts';
import type { TyreSet } from '../story/save.ts';

/** What the screen asks of its middle. */
export interface MiddleCalls {
  onCar: (carId: string, uid: string) => void;
  onStack: (index: number) => void;
}

/** The Story middle: what the screen does with it. */
export interface StoryMiddle {
  /** Shows these sets in the stacks (null: the rack as it is) and frames the scene. */
  show: (sets: TyreSet[] | null, count: number) => void;
  /** Frames the scene again (the screen turned, or a band changed size). */
  reframe: () => void;
  /** Re-makes the taps on the cars (a car was switched). */
  retapCars: () => void;
  /** @returns the outline of the car now at this place in the line-up, as the flicker wants it */
  carOutline: (index: number) => () => FlickerShape;
  /** @returns the outline of the stack at this place */
  stackOutline: (index: number) => () => FlickerShape;
  /** Raises and turns the stack at this place (none: all down) once the flicker is over. */
  lift: (index: number | null) => void;
  /** Puts the real rack back and takes the taps off (the screen is going). */
  end: () => void;
}

/** @returns whether two rectangles share any area */
const overlaps = (one: DOMRect, other: DOMRect): boolean => one.left < other.right
  && other.left < one.right && one.top < other.bottom && other.top < one.bottom;

/**
 * The outline of a car standing at home, as the flicker wants it.
 * @param menu the menu context (its hub is up)
 * @param index the car's place in the line-up
 * @returns a function giving the car's corners on the screen now (none: not shown)
 */
export function carOutline(menu: Menu, index: number): () => FlickerShape {
  return () => {
    const corners = homeCarCorners()[index];
    if (!corners) return null;
    const [first, second, third, fourth] = corners.map((corner) =>
      menu.api.hub!.screenAt(corner.x, corner.y));
    return { corners: [first, second, fourth, third] };
  };
}

/**
 * The ring round a stack standing at home.
 * @param menu the menu context (its hub is up)
 * @param place the stack's place and how many stand
 * @param place.index the stack's place
 * @param place.count how many stacks stand
 * @returns a function giving the ring on the screen now (none: no such stack)
 */
export function stackRing(menu: Menu, place: { index: number; count: number }):
  () => FlickerShape {
  return () => {
    const spot = homeRackSpots(Math.max(1, place.count))[place.index], hub = menu.api.hub!;
    if (!spot) return null;
    const here = hub.screenAt(spot[0], spot[1]), unit = hub.screenAt(spot[0] + 1, spot[1]);
    return { ring: here, radius: (unit.x - here.x) * TYRE_DIA_M / 2 };
  };
}

/**
 * A ring round every stack standing at home.
 * @param menu the menu context (its hub is up)
 * @param count how many stacks stand
 * @returns a function giving all the rings
 */
export function allStackRings(menu: Menu, count: number): () => FlickerShape {
  return () => ({ many: Array.from({ length: count }, (unused, index) =>
    stackRing(menu, { index, count })()) });
}

/**
 * Makes the Story middle.
 * @param menu the menu context (its hub is up)
 * @param bands the top and bottom panels (the scene is framed between them)
 * @param bands.top the top panel
 * @param bands.bottom the bottom panel
 * @param calls what a tap on a car or a stack does
 * @returns the middle
 */
export function createStoryMiddle(menu: Menu, bands: { top: HTMLElement; bottom: HTMLElement },
  calls: MiddleCalls): StoryMiddle {
  const hub = menu.api.hub!;
  let carZones: HTMLElement[] = [], stackZones: HTMLElement[] = [], stackCount = 0;
  let isOver = false;
  const spots = () => homeRackSpots(Math.max(1, stackCount));
  const place = () => {
    if (isOver) return;
    placeCarTaps(menu, carZones, bands.top);
    for (const zone of carZones) {
      zone.hidden = zone.hidden || overlaps(zone.getBoundingClientRect(),
        bands.bottom.getBoundingClientRect());
    }
    placeStackTaps(menu, stackZones, spots().slice(0, stackCount));
  };
  const makeCarZones = () => {
    carZones.forEach((zone) => zone.remove());
    carZones = FIX.homecars ? addCarTaps(menu, calls.onCar) : [];
    carZones.forEach((zone) => zone.classList.add('tytap'));
  };
  const reframe = () => {
    const screen = hub.size(), top = bands.top.getBoundingClientRect().bottom;
    const bottom = bands.bottom.getBoundingClientRect().top;
    hub.frameRack(stackCount, { x: 0, y: top, w: screen.w, h: Math.max(1, bottom - top) });
  };
  makeCarZones();
  followView(menu, bands.bottom, place);
  const watch = () => {
    if (isOver) return;
    if (!bands.bottom.isConnected) end();
    else requestAnimationFrame(watch);
  };
  const end = () => {
    if (isOver) return;
    isOver = true;
    liftStack(null, 0);
    showSets(null);
    carZones.forEach((zone) => zone.remove());
    stackZones.forEach((zone) => zone.remove());
  };
  requestAnimationFrame(watch);
  return {
    show(sets, count) {
      stackCount = count;
      stackZones.forEach((zone) => zone.remove());
      stackZones = addStackTaps(menu, count, calls.onStack);
      stackZones.forEach((zone) => zone.classList.add('tytap'));
      showSets(sets);
      reframe();
      place();
    },
    reframe,
    retapCars() {
      makeCarZones();
      place();
    },
    carOutline: (index) => carOutline(menu, index),
    stackOutline: (index) => stackRing(menu, { index, count: stackCount }),
    lift: (index) => liftStack(index, performance.now() + flickerLengthMs()),
    end,
  };
}
