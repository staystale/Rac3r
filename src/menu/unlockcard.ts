// menu/unlockcard.ts - THE UNLOCK CARD (?newevents; owner 12-27): once, back at the home or an
// event's screen after the results and any trophy, never while driving: one card says what has
// opened since the last one (story/newevents.ts takeUnlocks) - events, a licence, a home, a test,
// street race classes - with a career step (WELCOME TO THE NEXT STEP) in the same card, and
// confetti by size. SHOW ME goes where it fits; LATER puts it away. It is milestonecard.ts's
// card (openCard), not a second pop-up. A rep warning waits for the next screen.
import { addButton } from './widgets.ts';
import { Run, burst } from './buycelebration.ts';
import type { ConfettiSize } from './buycelebration.ts';
import { openCard } from './milestonecard.ts';
import { MENU_COL } from './palette.ts';
import { sfx } from '../audiosfx.ts';
import { FIX } from '../core/fixes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { takeMilestone } from '../story/milestones.ts';
import { takeUnlocks, wordsOfUnlocks } from '../story/newevents.ts';
import { ensureCards } from '../story/owncards.ts';
import { showLicenceSub } from './licencehub.ts';
import { showEvents, showLicences, showMore } from './storyscreens.ts';
import type { UnlockWords } from '../story/newevents.ts';
import type { HomeWays } from './storyscreens.ts';
import type { Menu } from '../menu.ts';

// the confetti by size, as the trophy card's (trophypresent.ts) third, second and first place
export const CONFETTI: Record<UnlockWords['size'], ConfettiSize> = {
  small: { pieces: 45, flyMs: 1500, launchMs: 400, fromTop: true, grain: 1.8 },
  middle: { pieces: 120, flyMs: 1500, launchMs: 900, fromTop: true, grain: 1.8 },
  big: { pieces: 220, flyMs: 1500, launchMs: 1500, fromTop: true, grain: 1.8 } };

// the headline's size, and how much bigger its figures are drawn: the menu's title face draws
// 0-9 from a smaller face, so a figure is scaled to stand as tall as the letters on their base line
const HEADLINE_PX = 26, FIGURE_SCALE = 1.5;

// a career step's line: a rule under it, room before the list of what opened
const STEP_LINE = `color:${MENU_COL.gold};padding-bottom:12px;margin-bottom:14px;`
  + `border-bottom:2px solid ${MENU_COL.title}`;

/**
 * Sets the headline's look: blue, big, its figures as tall as its letters.
 * @param title the headline's element
 * @param words its words
 * @param size the headline's size, px
 */
export function styleHeadline(title: HTMLElement, words: string, size = HEADLINE_PX): void {
  title.style.cssText = 'font-size:' + size + 'px;line-height:' + Math.round(size
    * 1.25) + 'px;color:' + MENU_COL.good;
  title.textContent = '';
  for (const part of words.split(/(\d+)/).filter((each) => each)) {
    const piece = document.createElement('span');
    piece.textContent = part;
    if (/^\d+$/.test(part)) piece.style.fontSize = (FIGURE_SCALE * 100) + '%';
    title.appendChild(piece);
  }
}

/**
 * Tells what has unlocked, once, over the screen now shown.
 * @param menu the menu context, its screen already shown
 * @param ways where SHOW ME goes
 * @param later (?owncards) what LATER does after it puts the card away: the next card
 * @returns a card was shown (a rep warning waits for the next screen)
 */
export function showUnlocks(menu: Menu, ways: HomeWays, later?: () => void): boolean {
  const save = FIX.newevents ? storyStore().save : null;
  if (!save) return false;
  // (?owncards: a home has its own card, and the lists start before this card tells the rep)
  ensureCards(save);
  const taken = takeUnlocks(save);
  const fresh = FIX.owncards ? taken.filter((each) => each.kind !== 'home') : taken;
  const step = FIX.milestones ? takeMilestone(save, FIX.repgrid) : null;
  autoSave();
  if (!fresh.length && !step) return false;
  openUnlockCard(menu, ways, wordsOfUnlocks(fresh, step), later);
  return true;
}

/**
 * Lays the card over the screen: its headline, its names, the confetti by size, SHOW ME and LATER.
 * @param menu the menu context
 * @param ways where SHOW ME goes
 * @param words what the card says (story/newevents.ts wordsOfUnlocks)
 * @param later what LATER does after the card is put away
 */
export function openUnlockCard(menu: Menu, ways: HomeWays, words: UnlockWords,
  later?: () => void): void {
  const { layer, card } = openCard(menu, words.title, words.lines);
  const title = card.querySelector('h2');
  if (title) styleHeadline(title, words.title);
  // (a career step's own line stands apart from the events that opened, listed under it)
  const said = card.querySelector<HTMLElement>('.sub');
  if (said && words.isStep && words.lines.length > 1) said.style.cssText = STEP_LINE;
  const goes = {
    events: () => showEvents(menu, ways), licences: () => showLicences(menu, ways),
    ards: () => showLicenceSub(menu, ways, 'ards'),
    advanced: () => showLicenceSub(menu, ways, 'advanced'), home: () => showMore(menu, ways) };
  addButton(menu, card, 'SHOW ME ▶', () => {
    layer.remove();
    goes[words.goes]();
  }, 'go');
  addButton(menu, card, 'LATER', () => {
    layer.remove();
    later?.();
  });
  burst(new Run(1), layer, { x: innerWidth / 2, y: innerHeight * 0.4 },
    [MENU_COL.good, MENU_COL.title, MENU_COL.fg, '#bff4ff'], CONFETTI[words.size]);
  sfx('upgrade');
}
