// menu/trophypresent.ts - PRESENTING A TROPHY (?trophyset; owner 12-26): at the end of a
// championship (after its last round), and after the race itself when an event is just one race,
// the trophy fills most of the screen on a dark card, animated, with the event's name and what it
// is ("1ST", "2ND", "3RD", or the diamond's words), and one CONTINUE. Outside the top three, or
// without the switch, nothing shows and the next screen comes straight away. presentTrophy keeps
// no menu state of its own: any menu that ends a championship calls it.
import { addButton, addElement, addPane } from './widgets.ts';
import { artKeyFor, artRows, makeDiamondCanvas, makeTrophyCanvas } from './trophyset.ts';
import { FIX } from '../core/fixes.ts';
import { EVENTS } from '../story/events.ts';
import { earnsDiamond, isTimedEvent } from '../story/diamond.ts';
import { finishesOf, isSeasonDone, recordOf } from '../story/eventrun.ts';
import { storyStore } from '../story/store.ts';

/** What the card needs of the menu (api: the game's calm, optional). */
interface PresentMenu {
  root: HTMLElement; openedAt: number; api?: { calm?: (on: boolean) => void };
}

const PLACE_WORDS: Record<number, string> = { 1: '1ST', 2: '2ND', 3: '3RD' };
// the words of the diamond (they are also on its plinth; menu/trophycabinet shows them too)
const DIAMOND_WORDS = { grid: 'BACK TO 1ST', timed: '10% CLEAR' };
// screen pixels kept for the card's name, line and CONTINUE, and the card's side margins
const KEEP_HEIGHT_PX = 190, SIDE_PX = 48, PANE_MAX_PX = 320;

/**
 * Presents a trophy and runs `onClose` on CONTINUE.
 * @param menu the menu context
 * @param eventId the event's id
 * @param place the finish, 1-based (outside 1-3: nothing is shown)
 * @param isDiamond the diamond was won (shown instead of the place's trophy)
 * @param onClose what to run when the card is closed (or at once when nothing is shown)
 */
export function presentTrophy(menu: PresentMenu, eventId: string, place: number,
  isDiamond: boolean, onClose: () => void): void {
  const event = EVENTS.find((each) => each.id === eventId);
  if (!FIX.trophyset || !event || place < 1 || place > 3) {
    onClose();
    return;
  }
  const panel = addPane(menu, false) as HTMLElement;
  panel.style.background = '#0c0b10';
  // (?trophyhome: a calm moment: the HUD and the touch controls go while the card is up, the card
  // stands in the middle, and CONTINUE brings them back)
  if (FIX.trophyhome) {
    panel.style.margin = 'auto';
    menu.api?.calm?.(true);
  }
  const finish = !FIX.trophyhome ? onClose : () => {
    menu.api?.calm?.(false);
    onClose();
  };
  const timed = isTimedEvent(event);
  const rows = artRows(isDiamond ? (timed ? 'dia.base10' : 'dia.base')
    : artKeyFor(eventId, event.kind, place));
  // (whole-pixel scale: as large as the screen leaves room for)
  const room = window.innerHeight - KEEP_HEIGHT_PX;
  const wide = Math.min(PANE_MAX_PX, window.innerWidth - 24) - SIDE_PX;
  const scale = rows.length ? Math.max(1, Math.floor(Math.min(room / rows.length,
    wide / rows[0].length))) : 1;
  addElement(panel, 'h2', event.name);
  const canvas = isDiamond ? makeDiamondCanvas(eventId, timed, scale)
    : makeTrophyCanvas(artKeyFor(eventId, event.kind, place), place, scale);
  if (canvas) {
    canvas.style.margin = '0 auto';
    panel.appendChild(canvas);
  }
  const words = isDiamond ? 'DIAMOND · ' + (timed ? DIAMOND_WORDS.timed : DIAMOND_WORDS.grid)
    : PLACE_WORDS[place];
  const line = addElement(panel, 'div', words, 'sub');
  line.style.textAlign = 'center';
  addButton(menu, panel, 'CONTINUE ▶', finish, 'go');
}

/**
 * After ACCEPT of a championship round: when the round was the series' last, presents the
 * trophy of its final standing (the diamond when this season earned it); else carries straight on.
 * @param menu the menu context
 * @param eventId the event the round belonged to
 * @param onClose what comes next
 */
export function presentSeasonEnd(menu: PresentMenu, eventId: string, onClose: () => void): void {
  const save = storyStore().save, event = EVENTS.find((each) => each.id === eventId);
  const record = save && event ? recordOf(save, eventId) : undefined;
  if (!FIX.trophyset || !save || !event || !record || !isSeasonDone(record, event)) {
    onClose();
    return;
  }
  presentTrophy(menu, eventId, finishesOf(record, event).last, earnsDiamond(record, event),
    onClose);
}
