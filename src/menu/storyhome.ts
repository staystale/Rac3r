// menu/storyhome.ts - YOUR HOME, the Story hub (?storyhub; docs/specs/story-hub.md): the game's
// own hub level behind (game/hubscene.ts), the MONEY / REP / LOAN strip on top, the menu below the
// scene in portrait and on the left in landscape (EVENTS big, then GARAGE, BUY & SELL, BANK, MORE),
// a caption with the NEXT HOME bar, and the tap on your vehicle for the GARAGE. No vehicle owned:
// an empty pitch and a hint to buy one.
import { addElement, addButton } from './widgets.ts';
import { showGarage } from './garage.ts';
import { addStrip, ensureHubStyle } from './storystrip.ts';
import { eventsNext, rowButton, showEvents, showLicences, showMore, showNext }
  from './storyscreens.ts';
import { nextHome, startHome } from '../story/homes.ts';
import { storyStore, markBackedOut } from '../story/store.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';

/** What story.ts gives the home: its two screens that are not the home's own. */
export interface HomeMore { code: () => void; restart: () => void }

// px: the caption's height (it sits under the scene's free area), the strip's
const CAPTION_PX = 58, STRIP_PX = 54;

let held: { menu: Menu; more: HomeMore; out: () => void } | null = null;
// the vehicle the scene shows now (undefined: the scene is not up)
let shown: string | null | undefined;

/** The id of a vehicle shown for testing before BUY & SELL exists: ?hubcar=ID (documented). */
const testCar = (): string | null => new URLSearchParams(location.search).get('hubcar');

/** @returns the vehicles the Story save owns (the test one when none) */
export function ownedCars(): string[] {
  const save = storyStore().save;
  if (save && save.owned.length) return save.owned;
  const test = testCar();
  return test ? [test] : [];
}

/**
 * The vehicle that stands at home: the garage's pick when owned, else the first owned.
 * @param menu the menu context
 * @returns its id, or null (an empty pitch)
 */
function currentCar(menu: Menu): string | null {
  const owned = ownedCars();
  return owned.includes(menu.profile.active) ? menu.profile.active : owned[0] ?? null;
}

/** Where each screen's BACK goes. */
function ways(menu: Menu): HomeWays {
  const mine = held!;
  return { home: () => renderHome(menu), code: mine.more.code, restart: mine.more.restart };
}

/**
 * YOUR HOME: the scene up (behind the loading screen the first time), then the strip and menu.
 * @param menu the menu context
 * @param out leaves Story for the main menu
 * @param more the SAVE CODE and RESTART STORY screens of story.ts
 */
export function showHome(menu: Menu, out: () => void, more: HomeMore): void {
  held = { menu, more, out: () => {
    menu.homeBack = null;
    shown = undefined;
    // (the picture zooms out and blurs, the menu race comes back, the picture settles)
    menu.api.hub?.veilOut(() => {
      menu.api.hub?.leave();
      markBackedOut();
      out();
      menu.api.hub?.veilIn();
    });
  } };
  menu.homeBack = (dest) => comeHome(menu, () => (dest === 'licences'
    ? showLicences(menu, ways(menu)) : renderHome(menu)), false);
  comeHome(menu, () => renderHome(menu));
}

/**
 * Makes sure the scene is up with the right vehicle, then shows a screen.
 * @param menu the menu context
 * @param then shows the screen
 */
function comeHome(menu: Menu, then: () => void, veil = true): void {
  const hub = menu.api.hub!, car = currentCar(menu);
  menu.storyOwned = ownedCars();
  if (hub.up() && shown === car) {
    then();
    return;
  }
  menu.root.innerHTML = '';
  // (the fly is only main menu <-> home: coming back from a race or a lesson goes straight in)
  const fromOutside = !hub.up() && veil;
  const enter = () => hub.enter(car, car ? (menu.profile.livery || {})[car] ?? null : null, () => {
    shown = car;
    menu.root.className = '';
    then();
    if (fromOutside) hub.veilIn();
  });
  if (fromOutside) hub.veilOut(enter); else enter();
}

/** The caption under the scene: the home, and the NEXT HOME bar toward the rep it needs. */
function addCaption(menu: Menu): HTMLElement {
  const save = storyStore().save, rep = save ? save.rep : 0;
  const next = nextHome(rep);
  const cap = addElement(menu.root, 'div', '', 'hcap');
  addElement(cap, 'div', startHome().caption);
  const bar = addElement(cap, 'div', '', 'hbar');
  addElement(bar, 'i', '').style.width = (next.need ? Math.round(100 * next.have / next.need) : 100)
    + '%';
  const row = addElement(cap, 'div', '', 'hrow');
  addElement(row, 'span', next.home ? 'NEXT HOME: ' + next.home.name : 'TOP HOME');
  addElement(row, 'span', 'REP ' + rep + (next.home ? '/' + next.home.rep : ''));
  return cap;
}

/**
 * Puts the home's pieces in place and tells the game what part of the screen is free for the
 * scene (again when the screen turns).
 * @param menu the menu context
 * @param pieces the menu, the caption and the hint
 */
function fit(menu: Menu, pieces: { menuBox: HTMLElement; cap: HTMLElement; hint: HTMLElement;
  tap: HTMLElement }): void {
  const size = menu.api.hub!.size(), landscape = size.w > size.h;
  const box = pieces.menuBox.getBoundingClientRect();
  const free = landscape
    ? { x: box.right, y: STRIP_PX, w: size.w - box.right, h: size.h - STRIP_PX - CAPTION_PX }
    : { x: 0, y: STRIP_PX, w: size.w, h: box.top - STRIP_PX - CAPTION_PX };
  const capStyle = pieces.cap.style;
  capStyle.left = (landscape ? box.right + 8 : 8) + 'px';
  capStyle.width = Math.min(300, (landscape ? size.w - box.right : size.w) - 16) + 'px';
  capStyle.top = (free.y + free.h + 4) + 'px';
  menu.api.hub!.hold(free);
  const middle = { x: free.x + free.w / 2, y: free.y + free.h / 2 };
  pieces.hint.style.left = middle.x + 'px';
  pieces.hint.style.top = (middle.y + Math.min(60, free.h / 4)) + 'px';
  Object.assign(pieces.tap.style, { left: middle.x - 120 + 'px', top: middle.y - 50 + 'px',
    width: '240px', height: '100px' });
}

/** Renders the home's screen. */
function renderHome(menu: Menu): void {
  ensureHubStyle();
  const hub = menu.api.hub!, mine = held!;
  menu.root.innerHTML = '';
  menu.root.classList.add('hub');
  menu.openedAt = performance.now();
  const car = shown ?? null, way = ways(menu);
  addStrip(menu);
  const menuBox = addElement(menu.root, 'div', '', 'hmenu');
  const garage = () => hub.zoomIn(() => showGarage(menu, () => {
    hub.zoomOut();
    comeHome(menu, () => renderHome(menu));
  }));
  rowButton(menu, menuBox, 'EVENTS', eventsNext(), () => showEvents(menu, way), 'cat go big');
  rowButton(menu, menuBox, 'GARAGE', 'UPGRADES', garage, 'cat', car ? ''
    : 'NO CAR');
  rowButton(menu, menuBox, 'BUY & SELL', 'FLOGGER', () => showNext(menu, 'BUY & SELL',
    'FLOGGER AND THE DEALERS', way));
  rowButton(menu, menuBox, 'BANK', 'LOANS', () => showNext(menu, 'BANK',
    'YOUR PAYMENTS AND LOANS', way));
  rowButton(menu, menuBox, 'MORE', 'HOMES · SAVE', () => showMore(menu, way));
  addButton(menu, menuBox, '◀ MAIN MENU', mine.out, 'big');
  const cap = addCaption(menu);
  const hint = addElement(menu.root, 'div', car ? 'TAP YOUR CAR: GARAGE'
    : 'EMPTY PITCH · BUY A CAR: BUY & SELL', 'hhint');
  const tap = addButton(menu, menu.root, '', car ? garage : () => showNext(menu, 'BUY & SELL',
    'FLOGGER AND THE DEALERS', way), 'htap');
  const pieces = { menuBox, cap, hint, tap };
  // (after the layout: the boxes are measured, and again when the screen turns)
  requestAnimationFrame(() => fit(menu, pieces));
  const refit = () => {
    if (menuBox.isConnected) fit(menu, pieces);
    else removeEventListener('resize', refit);
  };
  addEventListener('resize', refit);
}
