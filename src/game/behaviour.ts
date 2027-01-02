// game/behaviour.ts - RACER BEHAVIOUR (?behaviour; owner 2 January): the Test setup's picker deals
// the rivals a pack STYLE (story/packstyle.ts: NERVOUS, DIRTY, CLEAN, QUICK at a strength 1 to 3,
// its values unchanged), the same for the whole grid or one each (MIXED). It is put ON TOP of each
// rival's own dials (AiTune.kinds, ai/traits.ts ownDials): the RIVALS slider's rank (its `own`
// dials) stays, the style only moves skill, risk, aggression, defence, mistakes and lean from it.
// BEHAVIOUR is the style; the RANK is the RIVALS slider (menu/rankrow.ts). Off, or TODAY'S: none.
import { FIX } from '../core/fixes.ts';
import { tuneOf } from '../ai/tune.ts';
import type { AiTune, KindDials } from '../ai/tune.ts';
import { styleDials } from '../story/packstyle.ts';
import type { StyleName } from '../story/packstyle.ts';
import { shared } from './state.ts';

/** The picker's styles: its id ('' = today's), the button's word and the line under it. */
export const BEHAVIOUR_CHOICES: [string, string, string][] = [
  ['', "TODAY'S", 'THE RIVALS DRIVE AS THEY DO NOW'],
  ['NERVOUS', 'NERVOUS', 'MORE MISTAKES, BACK OUT OF MOVES, COVER LESS'],
  ['DIRTY', 'DIRTY', 'BLOCK MORE, LEAN ON YOU, TAKE SMALLER GAPS'],
  ['CLEAN', 'CLEAN', 'FEWER MISTAKES, LEAVE YOU ROOM, LESS PUSHY'],
  ['QUICK', 'QUICK', 'BRAKE LATER, TAKE MORE RISK, A LITTLE FASTER'],
  ['MIXED', 'MIXED', 'ONE STYLE EACH; THE RESULTS SAY WHO WAS WHAT'],
];
const STYLES: StyleName[] = ['NERVOUS', 'DIRTY', 'CLEAN', 'QUICK'];

/**
 * Each driver's style for a choice: the one style for all, or one each in an order drawn from the
 * seed (so the same seed is the same field).
 * @param choice the picker's id (a style, or MIXED)
 * @param count the field's size
 * @param seed the draw's seed
 * @returns the style of each driver by place, or null for today's drivers
 */
export function behaviourStyles(choice: string, count: number, seed: number):
StyleName[] | null {
  if (choice === 'MIXED') {
    let state = (Math.floor(seed) * 48271 + 7) % 2147483647 || 1;
    const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
    const order = [...STYLES];
    for (let i = order.length - 1; i > 0; i--) {
      const swap = Math.floor(rnd() * (i + 1));
      [order[i], order[swap]] = [order[swap], order[i]];
    }
    return Array.from({ length: count }, (unused, i) => order[i % order.length]);
  }
  return STYLES.includes(choice as StyleName) ? Array(count).fill(choice) : null;
}

/**
 * One driver's own dials with a style's offsets added (the rank in `own`, a ceiling and the rest
 * are kept).
 * @param own the driver's dials now (none: the field's)
 * @param shift the style's offsets
 * @returns the dials
 */
export function addStyle(own: KindDials | null | undefined, shift: KindDials): KindDials {
  const out: KindDials = { ...own };
  for (const key of ['skill', 'risk', 'aggression', 'defence', 'mistakes', 'lean'] as const) {
    if (shift[key]) out[key] = (own?.[key] ?? 0) + shift[key]!;
  }
  return out;
}

/**
 * The field's dials with the race's style dealt on (none chosen: the dials as they are).
 * @param count the field's size
 * @returns the dials every driver of this race is made from
 */
export function fieldTuneOf(count: number): AiTune {
  const base = shared.aiTune || tuneOf(shared.aiDiff);
  const styles = FIX.behaviour && shared.aiBehaviour
    ? behaviourStyles(shared.aiBehaviour, count, shared.behaviourSeed ?? 1) : null;
  if (!styles) return base;
  const level = Math.max(1, Math.min(3, shared.behaviourLevel ?? 3));
  return { ...base, kinds: styles.map((name, place) =>
    addStyle(base.kinds?.[place], styleDials([[name, level]]))) };
}

/**
 * A rival's style in this race (for the results).
 * @param i its place in the field
 * @param count the field's size
 * @returns the style, or undefined when none was dealt
 */
export function behaviourOf(i: number, count: number): string | undefined {
  return FIX.behaviour && shared.aiBehaviour
    ? behaviourStyles(shared.aiBehaviour, count, shared.behaviourSeed ?? 1)?.[i] : undefined;
}
