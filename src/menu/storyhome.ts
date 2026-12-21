// menu/storyhome.ts - YOUR HOME, the Story hub (?storyhub; docs/specs/story-hub.md): the game's
// own hub level behind (game/hubscene.ts), the MONEY / REP / LOAN strip on top, the menu below the
// scene in portrait and on the left in landscape (EVENTS big, then GARAGE, BUY & SELL, BANK, MORE),
// a caption with the NEXT HOME bar, and the tap on your vehicle for the GARAGE. No vehicle owned:
// an empty pitch and a hint to buy one.
import { addElement, addButton } from './widgets.ts';
import { showGarage } from './garage.ts';
import { FIX } from '../core/fixes.ts';
import { showBank } from './storybank.ts';
import { fallAway, rockIn, ROCK_AT } from './fly.ts';
import { showFlogger } from './storyflogger.ts';
import { addStrip, ensureHubStyle } from './storystrip.ts';
import { eventsNext, rowButton, showEvents, showLicences, showMore, showNext }
  from './storyscreens.ts';
import { nextHome, startHome } from '../story/homes.ts';
import { EXIT_ARROW } from '../world/levels/storyhubmap.ts';
import { storyStore, markBackedOut } from '../story/store.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';

/** What story.ts gives the home: its two screens that are not the home's own. */
export interface HomeMore { code: () => void; restart: () => void }

// px: the caption's height (it sits under the scene's free area), the strip's
const CAPTION_PX = 58, STRIP_PX = 54;

// px: the taps laid over the scene - the vehicle's and the arrow's (the arrow is at least 44 px)
const TAP_CAR = { w: 130, h: 80 }, TAP_ARROW = { w: 76, h: 52 };

/** Puts a tap zone on a screen point. */
function placeTap(zone: HTMLElement, spot: { x: number; y: number },
  size: { w: number; h: number }): void {
  Object.assign(zone.style, { left: spot.x - size.w / 2 + 'px', top: spot.y - size.h / 2 + 'px',
    width: size.w + 'px', height: size.h + 'px' });
}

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
    menu.storyOut = null;
    shown = undefined;
    // (the pieces fall away as the camera lifts off and blurs; behind the blur the menu race
    // comes back; the camera lands on it and the main menu rocks in)
    const hub = menu.api.hub!;
    fallAway(menu.root, hub.flySlow);
    hub.flyOut(-1, () => {
      hub.leave();
      markBackedOut();
      out();
      rockIn(menu.root, hub.flyIn(-1) * ROCK_AT, hub.flySlow);
    });
  } };
  menu.storyOut = held.out;
  menu.homeBack = (dest) => comeHome(menu, () => (dest === 'licences'
    ? showLicences(menu, ways(menu)) : renderHome(menu)), false);
  comeHome(menu, () => renderHome(menu));
}

/**
 * Makes sure the scene is up with the right vehicle, then shows a screen.
 * @param menu the menu context
 * @param then shows the screen
 */
function comeHome(menu: Menu, then: () => void, flies = true): void {
  const hub = menu.api.hub!, car = currentCar(menu);
  menu.storyOwned = ownedCars();
  if (hub.up() && shown === car) {
    then();
    return;
  }
  // (the fly is only main menu <-> home: coming back from a race or a lesson goes straight in)
  const fromOutside = !hub.up() && flies;
  const enter = () => {
    menu.root.innerHTML = '';
    hub.enter(car, car ? (menu.profile.livery || {})[car] ?? null : null, () => {
      shown = car;
      menu.root.className = '';
      then();
      if (fromOutside) rockIn(menu.root, hub.flyIn(1) * ROCK_AT, hub.flySlow);
    });
  };
  if (fromOutside) {
    fallAway(menu.root, hub.flySlow);
    hub.flyOut(1, enter);
  } else enter();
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
  tap: HTMLElement; arrow: HTMLElement }): void {
  const size = menu.api.hub!.size(), landscape = size.w > size.h;
  // (laid out, not drawn: a piece waiting off the screen to rock in is measured in its place)
  const box = { right: pieces.menuBox.offsetLeft + pieces.menuBox.offsetWidth,
    top: pieces.menuBox.offsetTop };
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
  // the taps on the scene: your vehicle (the empty pitch: the shop), and the joker arrow (EVENTS)
  const hub = menu.api.hub!, spot = shown ? hub.vehicleAt() : middle;
  placeTap(pieces.tap, spot, TAP_CAR);
  placeTap(pieces.arrow, hub.screenAt(EXIT_ARROW.x, EXIT_ARROW.y), TAP_ARROW);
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
  const shop = () => (FIX.flogger ? showFlogger(menu, way) : showNext(menu, 'BUY & SELL',
    'FLOGGER AND THE DEALERS', way));
  rowButton(menu, menuBox, 'BUY & SELL', 'FLOGGER', shop);
  rowButton(menu, menuBox, 'BANK', 'LOANS', () => (FIX.storybank ? showBank(menu, way)
    : showNext(menu, 'BANK', 'YOUR PAYMENTS AND LOANS', way)));
  rowButton(menu, menuBox, 'MORE', 'HOMES · SAVE', () => showMore(menu, way));
  addButton(menu, menuBox, '◀ MAIN MENU', mine.out, 'big');
  const cap = addCaption(menu);
  const hint = addElement(menu.root, 'div', car ? 'TAP YOUR CAR: GARAGE'
    : 'EMPTY PITCH · BUY A CAR: BUY & SELL', 'hhint');
  const tap = addButton(menu, menu.root, '', car ? garage : shop, 'htap');
  // (the joker arrow on the way out: tap it for EVENTS, as the button)
  const arrow = addButton(menu, menu.root, '', () => showEvents(menu, way), 'htap');
  const pieces = { menuBox, cap, hint, tap, arrow };
  // (after the layout: the boxes are measured, and again when the screen turns)
  requestAnimationFrame(() => fit(menu, pieces));
  const refit = () => {
    if (menuBox.isConnected) fit(menu, pieces);
    else removeEventListener('resize', refit);
  };
  addEventListener('resize', refit);
}
