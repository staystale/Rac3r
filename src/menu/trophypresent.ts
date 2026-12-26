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
import { Run, burst } from './buycelebration.ts';
import { ROSTER } from '../cars.ts';
import { sfx } from '../audiosfx.ts';
import type { ConfettiSize } from './buycelebration.ts';

/** What the card needs of the menu (api: the game's calm, optional). */
interface PresentMenu {
  root: HTMLElement; openedAt: number; api?: { calm?: (on: boolean) => void };
}

const PLACE_WORDS: Record<number, string> = { 1: '1ST', 2: '2ND', 3: '3RD' };
// the words of the diamond (they are also on its plinth; menu/trophycabinet shows them too)
const DIAMOND_WORDS = { grid: 'BACK TO 1ST', timed: '10% CLEAR' };
// screen pixels kept for the card's name, line and CONTINUE, and the card's side margins
const KEEP_HEIGHT_PX = 190, SIDE_PX = 48, PANE_MAX_PX = 320;

// ?trophyhome: the confetti behind the card, by the result: a small shower for a 3rd, more for a
// 2nd and a 1st, the biggest and longest (raining over nearly three seconds) for a first
// diamond; in the trophy's own colours (bronze, silver, gold, the diamond's rainbow), mixed with
// the car's paint
const CONFETTI: Record<string, ConfettiSize> = {
  third: { pieces: 45, flyMs: 1500, launchMs: 400, fromTop: true, grain: 1.8 },
  second: { pieces: 120, flyMs: 1500, launchMs: 900, fromTop: true, grain: 1.8 },
  first: { pieces: 220, flyMs: 1500, launchMs: 1500, fromTop: true, grain: 1.8 },
  diamond: { pieces: 420, flyMs: 1500, launchMs: 2800, fromTop: true, grain: 1.8 } };
const CONFETTI_COLOURS: Record<string, string[]> = {
  third: ['#d08444', '#8c4c20', '#f4b880'], second: ['#c4ccd8', '#ffffff', '#7c8698'],
  first: ['#ffc928', '#fff0a0', '#c07c10'],
  diamond: ['#c9f1ff', '#6fc6f2', '#ffc2e6', '#c7a6ff', '#a6ffd6', '#ffffff'] };
// the layer the confetti falls in: behind the card, never over its words, never in the way of a tap
const CONFETTI_CSS = `
#menu .trophyfx { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
#menu .trophyfx > canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
#menu .pane.trophycard { position: relative; z-index: 1; }
`;
let isConfettiStyled = false;

/**
 * Throws the confetti behind the card and plays the celebration sound (the one the purchase moment
 * and the milestone card use), once.
 * @param menu the menu context (its root holds the card)
 * @param card the card's pane
 * @param kind third, second, first or diamond
 */
function celebrate(menu: PresentMenu, card: HTMLElement, kind: string): void {
  if (!isConfettiStyled) {
    isConfettiStyled = true;
    addElement(document.head, 'style', CONFETTI_CSS);
  }
  card.classList.add('trophycard');
  const layer = addElement(menu.root, 'div', '', 'trophyfx');
  const save = storyStore().save, pick = save?.pick ?? save?.owned[0]?.carId;
  const paint = ROSTER.find((row) => row.id === pick)?.paint;
  const colours = paint ? [...CONFETTI_COLOURS[kind], paint] : CONFETTI_COLOURS[kind];
  burst(new Run(1), layer, { x: innerWidth / 2, y: innerHeight * 0.45 }, colours, CONFETTI[kind]);
  sfx('upgrade');
}

/**
 * The calm moment (?trophyhome): the HUD and the touch controls go while the card is up, and the
 * card stands in the middle under its confetti. Calm is the card's life: when the card is off the
 * screen, by any way, it is off too.
 * @param menu the menu context
 * @param panel the card's pane
 * @param kind third, second, first or diamond
 */
function holdCalm(menu: PresentMenu, panel: HTMLElement, kind: string): void {
  panel.style.margin = 'auto';
  menu.api?.calm?.(true);
  const gone = new MutationObserver(() => {
    if (panel.isConnected) return;
    gone.disconnect();
    menu.api?.calm?.(false);
  });
  gone.observe(menu.root, { childList: true });
  celebrate(menu, panel, kind);
}

/** The words under a trophy. */
const wordsOf = (place: number, isDiamond: boolean, isTimed: boolean): string => (isDiamond
  ? 'DIAMOND · ' + (isTimed ? DIAMOND_WORDS.timed : DIAMOND_WORDS.grid) : PLACE_WORDS[place]);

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
  if (FIX.trophyhome) {
    holdCalm(menu, panel, isDiamond ? 'diamond' : ['first', 'second', 'third'][place - 1]);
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
  const line = addElement(panel, 'div', wordsOf(place, isDiamond, timed), 'sub');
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
