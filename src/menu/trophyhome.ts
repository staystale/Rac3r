// menu/trophyhome.ts - THE TROPHY AT THE RESULTS (?trophyhome; owner 12-26): when ACCEPT closes a
// series' last round and the finish is a better one than any before (a new podium place, or the
// diamond for the first time), the big trophy is presented there, before the way home starts: one
// CONTINUE, then on. The save is written by ACCEPT before the card shows. The same or a worse
// place than your best is not shown again. The home's own screens ask for no second showing.
import { presentTrophy } from './trophypresent.ts';
import { FIX } from '../core/fixes.ts';
import { EVENTS } from '../story/events.ts';
import { earnsDiamond } from '../story/diamond.ts';
import { finishesOf, isSeasonDone, recordOf } from '../story/eventrun.ts';
import { storyStore } from '../story/store.ts';

/** What was held before the round was accepted. */
export interface TrophyBefore { top: number; hadDiamond: boolean }

/** What the card needs of the menu. */
interface PresentMenu { root: HTMLElement; openedAt: number }

/** @returns whether the new way is on (it needs the trophies themselves) */
export const isTrophyHome = (): boolean => FIX.trophyhome && FIX.trophyset;

/**
 * Notes your best finish and diamond in an event, taken before ACCEPT changes the save.
 * @param eventId the event the round belongs to
 * @returns the snapshot (none: not a championship round, or the way is off)
 */
export function trophyBefore(eventId: string | undefined): TrophyBefore | null {
  const save = storyStore().save;
  if (!isTrophyHome() || !eventId || !save) return null;
  const event = EVENTS.find((each) => each.id === eventId);
  return { top: recordOf(save, eventId)?.top ?? 0,
    hadDiamond: !!event && !!save.diamonds?.includes(event.id) };
}

/**
 * After ACCEPT: presents the trophy when the series is over and its finish beats the best held
 * before; otherwise carries straight on.
 * @param menu the menu context
 * @param eventId the event the round belonged to
 * @param before what was held before ACCEPT
 * @param onClose what comes next
 */
export function presentNewBest(menu: PresentMenu, eventId: string, before: TrophyBefore | null,
  onClose: () => void): void {
  const save = storyStore().save, event = EVENTS.find((each) => each.id === eventId);
  const record = save && event ? recordOf(save, eventId) : undefined;
  if (!before || !save || !event || !record || !isSeasonDone(record, event)) {
    onClose();
    return;
  }
  const place = finishesOf(record, event).last;
  const isNewDiamond = earnsDiamond(record, event) && !before.hadDiamond;
  const isBetter = place >= 1 && place <= 3 && (before.top === 0 || place < before.top);
  if (!isNewDiamond && !isBetter) {
    onClose();
    return;
  }
  presentTrophy(menu, eventId, place, isNewDiamond, onClose);
}
