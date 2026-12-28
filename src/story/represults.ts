// story/represults.ts - THE REP A SAVE'S RESULTS ADD UP TO, by kind of event (?tyrewarmer): every
// round's best place paid its rep once (story/eventrun.ts planRound), so the sum over the rounds'
// best places is what the championships gave. Challenges, street races and highway runs left no
// result to read. Registers itself as repbykind.ts's reader. Pure: no DOM.
import { EVENTS } from './events.ts';
import { setResultsReader } from './repbykind.ts';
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

setResultsReader(repFromResults);
