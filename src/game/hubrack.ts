// game/hubrack.ts - THE TYRE RACK AT HOME (?storymoney): every set in your rack stands outside
// your home as a stack of four of the game's own tyre stacks (cones.ts), in the rows
// world/levels/homes (the home scene's rack) lays out. The stacks are added to and taken from the
// live loose objects as the rack changes (a purchase, a fit, a sale, SPUM's auto-sale), so the
// level is never rebuilt; a worn set's stack is drawn greyer (render/tyresprite.ts).
import { FIX } from '../core/fixes.ts';
import { homeRackSpots, homeScene } from '../world/levels/homes/scene.ts';
import { LEVEL } from '../world/state.ts';
import { isHomeLevel } from '../story/homes.ts';
import { meanWear } from '../story/tyrebuy.ts';
import { tyreOf } from '../cars.ts';
import { brandColourOf, fittedBrandColour } from '../render/tyrebrand.ts';
import { treadOf } from '../render/treadlook.ts';
import { storyStore, watchStore } from '../story/store.ts';
import { game, shared } from './state.ts';
import type { LevelObj } from '../cones/coneTypes.ts';
import type { TyreSet } from '../story/save.ts';
import type { Tyre } from '../cars.ts';
import type { TreadKind } from '../render/treadlook.ts';

// the tyres in each home stack (owner: a stack of 4)
export const HOME_STACK_TYRES = 4;

// the rack place the TYRE RACK looks at (null: none), marked in the scene
let pickedSet: number | null = null;

// ?tyrescreens: the sets the stacks show instead of the save's rack (null: the rack itself); the
// save is never touched by it
let shownSets: TyreSet[] | null = null;
// the stacks stand outside even at a home whose sets are in the garage: from the garage tap
// until the camera is back (stacksOut)
let isScreenUp = false;

/**
 * Marks one stack as the one looked at (none: no mark) and redraws the rack's stacks.
 * @param index the rack place (0 is the oldest), or null
 */
export function pickStack(index: number | null): void {
  pickedSet = index;
  syncHomeRack();
}

/**
 * ?tyrescreens: raises one stack off the ground and turns it, and lets the one raised before down.
 * The stacks' shadows fall the way the cars' do, so each takes the car at home's heading.
 * @param index the stack's place (none: all down)
 * @param startMs when it starts to rise, wall clock
 */
export function liftStack(index: number | null, startMs: number): void {
  for (const stack of game.cones.list) {
    if (stack.rack === undefined) continue;
    stack.ang = game.car.heading;
    if (stack.rack === index) {
      stack.liftAt ??= startMs;
      stack.dropAt = undefined;
    } else if (stack.liftAt !== undefined) {
      stack.dropAt = performance.now();
      stack.liftAt = undefined;
    }
  }
}

/**
 * ?tyrescreens: the stacks at home show these sets (the shop's choice) in place of the rack, until
 * called with null (every way out of the screen does).
 * @param sets the sets to show, or null for the real rack
 */
export function showSets(sets: TyreSet[] | null): void {
  shownSets = sets;
  syncHomeRack();
}

/**
 * ?homegarage: the sets come out of the garage and stand in their places (at the tap, before the
 * camera moves), or go back in (once the camera is back at the home's view).
 * @param isOut true to stand them out
 */
export function stacksOut(isOut: boolean): void {
  if (isScreenUp === isOut) return;
  isScreenUp = isOut;
  syncHomeRack();
}

/** @returns whether the sets stand out at a home whose sets are in the garage (stacksOut) */
export const areStacksOut = (): boolean => isScreenUp;

/**
 * The brand strip and the tread a set's stack is drawn with (?realtyres: the real tyres' own).
 * @param tyre the tyre
 * @returns the stack's brand colour and tread
 */
export function stackLook(tyre: Tyre): { brand?: string; tread?: TreadKind } {
  return FIX.realtyres ? { brand: fittedBrandColour(tyre) ?? undefined, tread: treadOf(tyre) }
    : { brand: brandColourOf(tyre) ?? undefined };
}

/** @returns the stacks the rack asks for now: one a set, at its place, with its wear */
function wantedStacks(): LevelObj[] {
  // (?homegarage: the sets are inside the garage, outside only while a tyre screen is up)
  if (FIX.homegarage && homeScene().garage && !isScreenUp) return [];
  const sets = shownSets ?? storyStore().save?.rack ?? [];
  const spots = homeRackSpots(sets.length);
  return sets.map((set, i): LevelObj => ({ kind: 'tyrestack', x: spots[i][0], y: spots[i][1],
    rot: FIX.tyrescreens ? game.car.heading : 0, tyres: HOME_STACK_TYRES,
    wear: meanWear(set), rack: i,
    picked: !FIX.tyrescreens && i === pickedSet,
    // (?realtyres: the rack's tyres are the track tyres' size, with the set's own brand strip
    // and tread whether ?tyrebrand is on or not)
    ...stackLook(tyreOf(set.tyre)) }));
}

/**
 * Brings the stacks at home to the rack as it is now (the loose objects are only touched when
 * a stack's place or wear differs). Does nothing away from home or with ?storymoney off.
 */
export function syncHomeRack(): void {
  if (!FIX.storymoney || !shared.hub || !isHomeLevel(LEVEL.id)) return;
  const want = wantedStacks();
  const have = game.cones.list.filter((obj) => obj.rack !== undefined);
  const same = have.length === want.length && want.every((stack, i) => have[i].x === stack.x
    && have[i].y === stack.y && have[i].wear === stack.wear
    && have[i].brand === stack.brand && have[i].tread === stack.tread
    && !!have[i].picked === stack.picked);
  if (same) return;
  game.cones.cull((obj) => obj.rack === undefined);
  game.cones.spawn(want);
}

/** Stands the rack's stacks at home now and keeps them following the rack (once is enough). */
export function watchHomeRack(): void {
  watchStore(syncHomeRack);
  syncHomeRack();
}
