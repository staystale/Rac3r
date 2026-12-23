// game/hubrack.ts - THE TYRE RACK AT HOME (?storymoney): every set in your rack stands outside
// your home as a stack of four of the game's own tyre stacks (cones.ts), in the rows
// world/levels/storyhubmap.ts rackSpots lays out. The stacks are added to and taken from the
// live loose objects as the rack changes (a purchase, a fit, a sale, SPUM's auto-sale), so the
// level is never rebuilt; a worn set's stack is drawn greyer (render/tyresprite.ts).
import { FIX } from '../core/fixes.ts';
import { rackSpots } from '../world/levels/storyhubmap.ts';
import { LEVEL } from '../world/state.ts';
import { meanWear } from '../story/tyrebuy.ts';
import { tyreOf } from '../cars.ts';
import { brandColourOf, fittedBrandColour } from '../render/tyrebrand.ts';
import { treadOf } from '../render/treadlook.ts';
import { storyStore, watchStore } from '../story/store.ts';
import { game, shared } from './state.ts';
import type { LevelObj } from '../cones/coneTypes.ts';

// the tyres in each home stack (owner: a stack of 4)
export const HOME_STACK_TYRES = 4;

// the rack place the TYRE RACK looks at (null: none), marked in the scene
let pickedSet: number | null = null;

/**
 * Marks one stack as the one looked at (none: no mark) and redraws the rack's stacks.
 * @param index the rack place (0 is the oldest), or null
 */
export function pickStack(index: number | null): void {
  pickedSet = index;
  syncHomeRack();
}

/** @returns the stacks the rack asks for now: one a set, at its place, with its wear */
function wantedStacks(): LevelObj[] {
  const sets = storyStore().save?.rack ?? [];
  const spots = rackSpots(sets.length);
  return sets.map((set, i): LevelObj => ({ kind: 'tyrestack', x: spots[i][0], y: spots[i][1],
    rot: 0, tyres: HOME_STACK_TYRES, wear: meanWear(set), rack: i, picked: i === pickedSet,
    // (?realtyres: the rack's tyres are the track tyres' size, with the set's own brand strip
    // and tread whether ?tyrebrand is on or not)
    ...(FIX.realtyres ? { brand: fittedBrandColour(tyreOf(set.tyre)) ?? undefined,
      tread: treadOf(tyreOf(set.tyre)) }
      : { brand: brandColourOf(tyreOf(set.tyre)) ?? undefined }) }));
}

/**
 * Brings the stacks at home to the rack as it is now (the loose objects are only touched when
 * a stack's place or wear differs). Does nothing away from home or with ?storymoney off.
 */
export function syncHomeRack(): void {
  if (!FIX.storymoney || !shared.hub || LEVEL.id !== 'storyhub') return;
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
