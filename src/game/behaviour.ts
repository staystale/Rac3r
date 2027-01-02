// game/behaviour.ts - RACER BEHAVIOUR (?behaviour; owner 2 January: "add driver's choice to the AI
// link, or we should call it like racer behaviors"): the Test setup's picker deals the rivals a
// DRIVER KIND (story/eventmix.ts KIND_DIALS, the values the Story events use, unchanged) - one
// kind for the whole grid, or a mix of all of them. It rides the dials that exist: the kind
// is the driver's own offsets in AiTune.kinds (ai/traits.ts ownDials). Off, or TODAY'S: none.
import { FIX } from '../core/fixes.ts';
import { tuneOf } from '../ai/tune.ts';
import type { AiTune } from '../ai/tune.ts';
import { KIND_DIALS } from '../story/eventmix.ts';
import type { DriverKind } from '../story/events.ts';
import { shared } from './state.ts';

/** The picker's choices: its id ('' = today's), the button's word and the line under it. */
export const BEHAVIOUR_CHOICES: [string, string, string][] = [
  ['', "TODAY'S", 'THE RIVALS DRIVE AS THEY DO NOW'],
  ['AMATEURS', 'AMATEURS', 'SLOWER, MORE MISTAKES, GIVE WAY EASILY'],
  ['AGGRESSIVE', 'AGGRESSIVE', 'GO FOR EVERY GAP AND LEAN ON YOU'],
  ['DIRTY', 'DIRTY', 'BLOCK, BUMP AND SHOVE PAST'],
  ['PROS', 'PROS', 'QUICK, HARD TO PASS, FEW MISTAKES'],
  ['HOTHEADS', 'HOTHEADS', 'RASH: BUMP, BRAKE LATE, MAKE MISTAKES'],
  ['VETERANS', 'VETERANS', 'STEADY AND HARD TO PASS, FEW MISTAKES'],
  ['MIXED', 'MIXED', 'EVERY TYPE IN THE FIELD; THE RESULTS SAY WHO WAS WHAT'],
];

// the kinds a MIXED grid is shared out over (LOCALS has no offsets: it is today's driver)
const MIXED_KINDS: DriverKind[] = ['AMATEURS', 'AGGRESSIVE', 'DIRTY', 'PROS', 'HOTHEADS',
  'VETERANS'];

/**
 * Each driver's kind for a choice: the one kind for all, or the kinds dealt round the grid in an
 * order drawn from the seed (so the same seed is the same field).
 * @param choice the picker's id (a kind, or MIXED)
 * @param count the field's size
 * @param seed the draw's seed
 * @returns the kind of each driver by place, or null for today's drivers
 */
export function behaviourKinds(choice: string, count: number, seed: number): DriverKind[] | null {
  if (choice === 'MIXED') {
    let state = (Math.floor(seed) * 48271 + 7) % 2147483647 || 1;
    const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
    const order = [...MIXED_KINDS];
    for (let i = order.length - 1; i > 0; i--) {
      const swap = Math.floor(rnd() * (i + 1));
      [order[i], order[swap]] = [order[swap], order[i]];
    }
    return Array.from({ length: count }, (unused, i) => order[i % order.length]);
  }
  return choice in KIND_DIALS ? Array(count).fill(choice) : null;
}

/**
 * The field's dials with the race's behaviour dealt on (none chosen: the dials as they are).
 * @param count the field's size
 * @returns the dials every driver of this race is made from
 */
export function fieldTuneOf(count: number): AiTune {
  const base = shared.aiTune || tuneOf(shared.aiDiff);
  const kinds = FIX.behaviour && shared.aiBehaviour
    ? behaviourKinds(shared.aiBehaviour, count, shared.behaviourSeed ?? 1) : null;
  return kinds ? { ...base, kinds: kinds.map((kind) => KIND_DIALS[kind]) } : base;
}

/**
 * A rival's kind in this race (for the results).
 * @param i its place in the field
 * @param count the field's size
 * @returns the kind, or undefined when none was dealt
 */
export function behaviourOf(i: number, count: number): DriverKind | undefined {
  return FIX.behaviour && shared.aiBehaviour
    ? behaviourKinds(shared.aiBehaviour, count, shared.behaviourSeed ?? 1)?.[i] : undefined;
}
