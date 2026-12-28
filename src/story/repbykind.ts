// story/repbykind.ts - REP BY KIND OF EVENT (?tyrewarmer): the rep a career has earned from each
// kind of event (circuit, rx, hill, street ...), kept in the save (repBy). Counted from the first
// rep a gain is made after the switch; a save with no count yet starts from what its championship
// results say (every round's best place paid its rep once, so the sum over the rounds' best
// places is what was earned - challenges, street races and highway runs left no result to read).
// Pure: no DOM; node tests it (tools/storysavecheck.mjs).
import { FIX } from '../core/fixes.ts';
import { EVENTS } from './events.ts';
import { RIVALS_MAX, RIVALS_MIN, repAt } from './streetrace.ts';
import type { StorySave } from './save.ts';

/**
 * How hard a field is for the rep a place pays: 0 (few rivals) up to 0.5 (many).
 * @param rivals the cars against you
 * @returns 0..0.5 steps of the rep's x1..x1.5
 */
export const hardnessOf = (rivals: number): number =>
  Math.min(1, (rivals - RIVALS_MIN) / (RIVALS_MAX - RIVALS_MIN) * 0.5);

/**
 * The rep a save's championship results add up to, by event kind.
 * @param save the save
 * @returns rep by kind
 */
export function repFromResults(save: StorySave): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [eventId, record] of Object.entries(save.events ?? {})) {
    const event = EVENTS.find((each) => each.id === eventId);
    if (!event) continue;
    const field = event.rivals + 1, hardness = hardnessOf(event.rivals);
    const earned = record.best.reduce((sum, place) => sum + (place >= 1
      ? Math.max(0, repAt(place, field, hardness)) : 0), 0);
    out[event.kind] = (out[event.kind] ?? 0) + earned;
  }
  return out;
}

/**
 * The rep earned from one kind of event.
 * @param save the save
 * @param kind the event kind ('circuit', 'rx', 'street', 'highway', 'challenge' ...)
 * @returns rep (an old save: from its results)
 */
export const repOfKind = (save: StorySave, kind: string): number =>
  (save.repBy ?? repFromResults(save))[kind] ?? 0;

/**
 * Counts a rep gain under its event kind; call it BEFORE the rep moves and the round is written
 * down, so a save with no count yet starts from the results as they were.
 * @param save the save, changed in place
 * @param kind the event kind
 * @param gain the rep the event gives (a loss or nothing counts nothing)
 */
export function countRepGain(save: StorySave, kind: string, gain: number): void {
  if (!FIX.tyrewarmer) return;
  save.repBy ??= repFromResults(save);
  if (gain > 0) save.repBy[kind] = (save.repBy[kind] ?? 0) + gain;
}
