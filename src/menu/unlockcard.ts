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
import { showLicenceSub } from './licencehub.ts';
import { showEvents, showLicences, showMore } from './storyscreens.ts';
import type { UnlockWords } from '../story/newevents.ts';
import type { HomeWays } from './storyscreens.ts';
import type { Menu } from '../menu.ts';

// the confetti by size, as the trophy card's (trophypresent.ts) third, second and first place
const CONFETTI: Record<UnlockWords['size'], ConfettiSize> = {
  small: { pieces: 45, flyMs: 1500, launchMs: 400, fromTop: true, grain: 1.8 },
  middle: { pieces: 120, flyMs: 1500, launchMs: 900, fromTop: true, grain: 1.8 },
  big: { pieces: 220, flyMs: 1500, launchMs: 1500, fromTop: true, grain: 1.8 } };

/**
 * Tells what has unlocked, once, over the screen now shown.
 * @param menu the menu context, its screen already shown
 * @param ways where SHOW ME goes
 * @returns a card was shown (a rep warning waits for the next screen)
 */
export function showUnlocks(menu: Menu, ways: HomeWays): boolean {
  const save = FIX.newevents ? storyStore().save : null;
  if (!save) return false;
  const fresh = takeUnlocks(save);
  const step = FIX.milestones ? takeMilestone(save, FIX.repgrid) : null;
  autoSave();
  if (!fresh.length && !step) return false;
  openUnlockCard(menu, ways, wordsOfUnlocks(fresh, step));
  return true;
}

/**
 * Lays the card over the screen: its headline, its names, the confetti by size, SHOW ME and LATER.
 * @param menu the menu context
 * @param ways where SHOW ME goes
 * @param words what the card says (story/newevents.ts wordsOfUnlocks)
 */
export function openUnlockCard(menu: Menu, ways: HomeWays, words: UnlockWords): void {
  const { layer, card } = openCard(menu, words.title, words.lines);
  card.querySelector('h2')?.setAttribute('style', 'font-size:26px;line-height:32px;color:'
    + MENU_COL.good);
  const goes = {
    events: () => showEvents(menu, ways), licences: () => showLicences(menu, ways),
    ards: () => showLicenceSub(menu, ways, 'ards'),
    advanced: () => showLicenceSub(menu, ways, 'advanced'), home: () => showMore(menu, ways) };
  addButton(menu, card, 'SHOW ME ▶', () => {
    layer.remove();
    goes[words.goes]();
  }, 'go');
  addButton(menu, card, 'LATER', () => layer.remove());
  burst(new Run(1), layer, { x: innerWidth / 2, y: innerHeight * 0.4 },
    [MENU_COL.good, MENU_COL.title, MENU_COL.fg, '#bff4ff'], CONFETTI[words.size]);
  sfx('upgrade');
}
