// story/repbykind.ts - REP BY KIND OF EVENT (?tyrewarmer): the rep a career has earned from each
// kind of event (circuit, rx, hill, street ...), kept in the save (repBy). Counted from the first
// gain made after the switch; a save with no count yet starts from what its championship results
// say (story/represults.ts registers that reader: it needs the events table, which this file must
// not import, as the rep rules sit inside the events table's own import cycle). Pure: no DOM.
import { FIX } from '../core/fixes.ts';
import type { StorySave } from './save.ts';

type ResultsReader = (save: StorySave) => Record<string, number>;
let readResults: ResultsReader = () => ({});

/**
 * Registers the reader of a save's results (story/represults.ts, once, as it loads).
 * @param reader reads the rep by kind that a save's championship results add up to
 */
export function setResultsReader(reader: ResultsReader): void {
  readResults = reader;
}

/**
 * The rep earned from one kind of event.
 * @param save the save
 * @param kind the event kind ('circuit', 'rx', 'street', 'highway', 'challenge' ...)
 * @returns rep (an old save: from its results)
 */
export const repOfKind = (save: StorySave, kind: string): number =>
  (save.repBy ?? readResults(save))[kind] ?? 0;

/**
 * Counts a rep gain under its event kind; call it BEFORE the rep moves and the round is written
 * down, so a save with no count yet starts from the results as they were.
 * @param save the save, changed in place
 * @param kind the event kind
 * @param gain the rep the event gives (a loss or nothing counts nothing)
 */
export function countRepGain(save: StorySave, kind: string, gain: number): void {
  if (!FIX.tyrewarmer) return;
  save.repBy ??= readResults(save);
  if (gain > 0) save.repBy[kind] = (save.repBy[kind] ?? 0) + gain;
}
