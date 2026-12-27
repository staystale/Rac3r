// menu/storycars.ts - YOUR CARS IN STORY (?storyhub): which cars the Story garage lists, which one
// stands at home, and the levels they carry. Story keeps its own, apart from Test mode's profile
// (profile.active, profile.levels), which Story never reads or changes. The levels come from the
// cars you own (each bought car's own levels, as advertised) and go through the SAME path as Test
// mode's: the garage, the car's looks and a launch read one store, this module says which.
import { FIX } from '../core/fixes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { PAINT_KEYS, bringForward, carOfModel, homeModel, ownedModels } from '../story/save.ts';
import type { OwnedCar, OwnedPaint } from '../story/save.ts';
import { startHome } from '../story/homes.ts';
import { storyLivery } from '../story/stickerdeals.ts';
import { lookOfOwned } from '../story/hurtlook.ts';
import type { HurtLook } from '../story/hurtlook.ts';
import type { Menu } from '../menu.ts';
import type { CarLevels } from '../carlevels.ts';
import type { Livery, Profile } from './profile.ts';

// the levels the cars you own carry while Story is up, by model (null: Test mode's profile's)
let levelsHeld: Record<string, Partial<CarLevels>> | null = null;

/** The models of the cars you own, each once (the ?hubcar test car when none is owned). */
export function ownedCars(): string[] {
  const save = storyStore().save;
  if (save && save.owned.length) return ownedModels(save);
  const test = new URLSearchParams(location.search).get('hubcar');
  return test ? [test] : [];
}

/** @returns the model that stands at home, or null (an empty pitch) */
export function homeCar(): string | null {
  const save = storyStore().save, owned = ownedCars();
  const pick = save ? homeModel(save) : null;
  return pick && owned.includes(pick) ? pick : owned[0] ?? null;
}

/**
 * Binds the menu to Story's cars: the garage's list, the car at home, and the levels (your
 * car of each model, the one brought forward; a TRY in the garage lasts until you are home again).
 * @param menu the menu context
 */
export function bindStoryCars(menu: Menu): void {
  menu.storyOwned = ownedCars();
  menu.storyCar = { get: homeCar, set: (carId) => {
    const save = storyStore().save;
    if (!save) return;
    save.pick = carId;
    autoSave();
  } };
  levelsHeld = {};
  const save = storyStore().save;
  for (const model of save ? ownedModels(save) : []) {
    levelsHeld[model] = { ...carOfModel(save!, model)!.levels };
  }
}

/**
 * Brings one of your cars forward of the others of its model: the garage, the home and the next
 * race use it.
 * @param menu the menu context
 * @param car the owned car
 */
export function showCopy(menu: Menu, car: OwnedCar): void {
  const save = storyStore().save;
  if (!save || carOfModel(save, car.carId)?.id === car.id) return;
  bringForward(save, car);
  if (levelsHeld) levelsHeld[car.carId] = { ...car.levels };
  autoSave();
  if (homeCar() === car.carId) standHomeCars(menu);
}

/**
 * Stands your cars outside again as they are now (?homecars, while the home is up): another one
 * brought forward, or one repaired.
 * @param menu the menu context
 */
export function standHomeCars(menu: Menu): void {
  const hub = menu.api.hub;
  if (!FIX.homecars || !hub?.up()) return;
  const lineup = homeLineup(menu);
  hub.park(lineup.cars, lineup.current);
}

/**
 * The damage your car of a model shows in the garage (?damagelook).
 * @param menu the menu context
 * @param carId the model
 * @returns the look, or null (whole, or Test mode)
 */
export function hurtOfModel(menu: Menu, carId: string): HurtLook | null {
  const save = FIX.damagelook && menu.storyCar ? storyStore().save : null;
  return save ? lookOfOwned(carOfModel(save, carId)) : null;
}

/** Lets go of Story's cars (Story is left: Test mode's own car and levels are back in use). */
export function unbindStoryCars(menu: Menu): void {
  if (menu.storyOwned) menu.garage = undefined;
  menu.storyOwned = null;
  menu.storyCar = null;
  levelsHeld = null;
  menu.testDriveBack = null;
}

/**
 * The levels the garage and the car's looks read: Story's while Story is up, else the profile's.
 * @param profile the profile (Test mode's levels)
 * @returns car id -> saved levels (none: stock)
 */
export const levelsStoreOf = (profile: Profile): Record<string, Partial<CarLevels>> | undefined =>
  levelsHeld ?? profile.levels;

/**
 * Puts a car's levels into the store in use (the garage's FIT).
 * @param menu the menu context
 * @param carId the car
 * @param levels the levels to keep for it
 */
export function setLevelsOf(menu: Menu, carId: string, levels: Partial<CarLevels>): void {
  if (levelsHeld) {
    levelsHeld[carId] = levels;
    return;
  }
  menu.profile.levels = menu.profile.levels || {};
  menu.profile.levels[carId] = levels;
}

/** @returns the car the garage opens on: the one at home in Story, else Test mode's pick */
export const activeCarOf = (menu: Menu): string => (menu.storyCar?.get() ?? menu.profile.active);

/**
 * The tyre set a car is on, as the garage and the stats show it: with ?storymoney in Story, the
 * set bought for the car you own (none: its factory set, unworn); else the profile's.
 * @param menu the menu context
 * @param carId the model
 * @returns the tyre id and the wear of its four tyres (each none when not known)
 */
export function tyreSetOf(menu: Menu, carId: string): { tyre?: string; wear?: number[] } {
  const save = FIX.storymoney && menu.storyCar ? storyStore().save : null;
  if (save) return { tyre: ownedOfModel(save, carId)?.set?.tyre,
    wear: ownedOfModel(save, carId)?.set?.wear };
  return { tyre: (menu.profile.tyres || {})[carId], wear: (menu.profile.tyreWear || {})[carId] };
}

// the vehicle the home's scene shows now (undefined: the scene is not up)
let sceneCar: string | null | undefined;

/** @returns the vehicle the home's scene shows now (undefined: the scene is not up) */
export const shownCar = (): string | null | undefined => sceneCar;

/** @param carId the vehicle the home's scene now shows (undefined: the scene is gone) */
export function setShownCar(carId: string | null | undefined): void {
  sceneCar = carId;
}

/**
 * Makes another of your cars the one at home: the pick is kept, the garage looks at it, and (with
 * ?homecars) the scene moves the running engine, puffs and lights to it.
 * @param menu the menu context
 * @param carId the model
 * @param uid which of your cars of the model (none: the one brought forward)
 */
export function switchHomeCar(menu: Menu, carId: string, uid?: string): void {
  const picked = storyStore().save?.owned.find((car) => car.id === uid);
  if (picked) showCopy(menu, picked);
  if (!menu.storyCar || menu.storyCar.get() === carId) return;
  menu.storyCar.set(carId);
  if (menu.garage) menu.garage.viewing = carId;
  const hub = menu.api.hub;
  if (!FIX.homecars || !hub?.up()) return;
  const lineup = homeLineup(menu);
  sceneCar = carId;
  hub.park(lineup.cars, lineup.current);
}

/**
 * A car at home as the scene gets it: its model, paint, what its wonkiness comes from, and the
 * damage it shows (none: whole).
 */
export interface LineupCar {
  carId: string; livery: Livery | null; key: string; uses: number; hurt?: HurtLook | null;
}

/**
 * The cars standing outside the home (?homecars): every car you own in the order bought, each in
 * the paint and stickers of its model, as many as the home holds; the car at home is the one
 * of its model brought forward (past the last place it takes the last place's).
 * @param menu the menu context
 * @returns the cars and which of them is at home (-1: none)
 */
export function homeLineup(menu: Menu): { cars: LineupCar[]; current: number } {
  const save = storyStore().save, owned = save?.owned ?? [];
  const mine: { id: string; carId: string; uses?: number }[] = owned.length ? owned
    : ownedCars().map((carId) => ({ id: carId, carId }));
  const places = startHome().cars, pick = homeCar();
  const cars = mine.map((car) => ({ carId: car.carId, key: car.id,
    uses: car.uses ?? 0,
    livery: storyDress(menu, car.carId, car.id),
    hurt: FIX.damagelook ? lookOfOwned(owned.find((each) => each.id === car.id)) : null }));
  const home = save && pick ? carOfModel(save, pick)?.id : undefined;
  const found = mine.findIndex((car) => (home ? car.id === home : car.carId === pick));
  const current = Math.min(found, places - 1);
  if (found > current && current >= 0) [cars[found], cars[current]] = [cars[current], cars[found]];
  return { cars: cars.slice(0, places), current };
}

/**
 * A car's own paint in Story (?storypaint): what the car holds; a save from before has none, so
 * it takes the profile's paint for its model, once.
 * @param menu the menu context
 * @param car the owned car
 * @returns its paint
 */
export function paintOfOwned(menu: Menu, car: OwnedCar): OwnedPaint {
  if (!car.paint) {
    const shared = (menu.profile.livery || {})[car.carId] || {};
    car.paint = Object.fromEntries(PAINT_KEYS.filter((key) => shared[key] !== undefined)
      .map((key) => [key, shared[key]]));
  }
  return car.paint;
}

/**
 * The car Story paints for a model: the one with that id, else the one brought forward.
 * @param carId the model
 * @param uid the owned car's id, if known
 * @returns the owned car (none: not owned, or ?storypaint off)
 */
export function paintedCarOf(carId: string, uid?: string): OwnedCar | undefined {
  const save = FIX.storypaint ? storyStore().save : undefined;
  if (!save) return undefined;
  return uid ? save.owned.find((car) => car.id === uid) : carOfModel(save, carId);
}

/**
 * A car's livery as Story dresses it: its own paint and stickers (?storypaint; else the
 * profile's, shared with the Test garage, its stickers filtered to the deals Story has).
 * @param menu the menu context
 * @param carId the model
 * @param uid the owned car's id, if known
 * @returns the livery, or null for the car's own colours
 */
export function storyDress(menu: Menu, carId: string, uid?: string): Livery | null {
  const shared = (menu.profile.livery || {})[carId], car = paintedCarOf(carId, uid);
  if (!car) return storyLivery(shared, storyStore().save);
  const base: Livery = { ...shared };
  for (const key of PAINT_KEYS) delete base[key];
  delete base.stickers;
  return storyLivery({ ...base, ...paintOfOwned(menu, car) }, storyStore().save);
}
