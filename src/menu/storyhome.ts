// menu/storyhome.ts - YOUR HOME, the Story hub (?storyhub; docs/specs/story-hub.md): the game's
// own hub level behind (game/hubscene.ts), the MONEY / REP / LOAN strip on top, the menu below the
// scene in portrait and on the left in landscape (EVENTS big, then GARAGE, BUY & SELL, BANK, MORE),
// a caption with the home's name, and the tap on your vehicle for the GARAGE. No vehicle owned:
// an empty pitch and a hint to buy one.
import { addElement, addButton } from './widgets.ts';
import { showGarage } from './garage.ts';
import { FIX } from '../core/fixes.ts';
import { showBank } from './storybank.ts';
import { fallAway, rockIn } from './fly.ts';
import { showFlogger } from './storyflogger.ts';
import { addStrip, ensureHubStyle, stripHeight } from './storystrip.ts';
import { bindStoryCars, homeCar, homeLineup, levelsStoreOf } from './storycars.ts';
import { eventsNext, rowButton, showEvents, showLicences, showMore, showNext }
  from './storyscreens.ts';
import { startHome } from '../story/homes.ts';
import { markBackedOut, storyStore } from '../story/store.ts';
import { storyLivery } from '../story/stickerdeals.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';

/** What story.ts gives the home: its two screens that are not the home's own. */
export interface HomeMore { code: () => void; restart: () => void }

// px: the caption's height (it sits under the scene's free area), the strip's
const CAPTION_PX = 58;

// px: the least a parked car's tap is, along the car, and across it where no car is beside it
const TOUCH_PX = 44;

// px: the tap laid over the scene on your vehicle
const TAP_CAR = { w: 130, h: 80 };

/** Puts a tap zone on a screen point. */
function placeTap(zone: HTMLElement, spot: { x: number; y: number },
  size: { w: number; h: number }): void {
  Object.assign(zone.style, { left: spot.x - size.w / 2 + 'px', top: spot.y - size.h / 2 + 'px',
    width: size.w + 'px', height: size.h + 'px' });
}

let held: { menu: Menu; more: HomeMore; out: () => void } | null = null;
// the vehicle the scene shows now (undefined: the scene is not up)
let shown: string | null | undefined;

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
      rockIn(menu.root, hub.flyIn(-1), hub.flySlow);
    });
  } };
  menu.storyOut = held.out;
  menu.homeBack = (dest) => {
    // (a test drive's way out is its advert, not the home)
    const advert = menu.testDriveBack;
    menu.testDriveBack = null;
    comeHome(menu, advert ?? (() => (dest === 'licences'
      ? showLicences(menu, ways(menu)) : renderHome(menu))), false);
  };
  comeHome(menu, () => renderHome(menu));
}

/**
 * Makes sure the scene is up with the right vehicle, then shows a screen.
 * @param menu the menu context
 * @param then shows the screen
 */
function comeHome(menu: Menu, then: () => void, flies = true): void {
  const hub = menu.api.hub!, car = homeCar();
  bindStoryCars(menu);
  if (hub.up() && shown === car) {
    standCars(menu);
    then();
    return;
  }
  // (the fly is only main menu <-> home: coming back from a race or a lesson goes straight in)
  const fromOutside = !hub.up() && flies;
  const enter = () => {
    menu.root.innerHTML = '';
    const livery = car ? storyLivery((menu.profile.livery || {})[car], storyStore().save) : null;
    hub.enter(car, livery, car ? levelsStoreOf(menu.profile)?.[car] : undefined, () => {
      shown = car;
      standCars(menu);
      menu.root.className = '';
      then();
      if (fromOutside) rockIn(menu.root, hub.flyIn(1), hub.flySlow);
    });
  };
  if (fromOutside) {
    fallAway(menu.root, hub.flySlow);
    hub.flyOut(1, enter);
  } else enter();
}

/** ?homecars: stands every car you own outside the home (the one at home in its place). */
function standCars(menu: Menu): void {
  if (!FIX.homecars) return;
  const lineup = homeLineup(menu);
  if (lineup.current >= 0) menu.api.hub!.park(lineup.cars, lineup.current);
}

/**
 * ?homecars: a tap zone on every car standing outside, each opening ITS car in the garage.
 * @param menu the menu context
 * @param open opens the garage on the car at home
 * @returns the zones, in the order the cars stand
 */
function addCarTaps(menu: Menu, open: () => void): HTMLElement[] {
  const lineup = homeLineup(menu), hub = menu.api.hub!;
  return lineup.cars.map((car, index) => addButton(menu, menu.root, '', () => {
    if (car.carId !== lineup.cars[lineup.current].carId) {
      menu.storyCar!.set(car.carId);
      shown = car.carId;
      hub.park(lineup.cars, index);
    }
    open();
  }, 'htap'));
}

/**
 * Lays the car taps over the cars: each is the box round its car's footprint, grown to the least
 * touch size across the car only as far as the next car beside it allows (so no two overlap).
 */
function placeCarTaps(menu: Menu, taps: HTMLElement[]): void {
  const boxes = menu.api.hub!.carsOnScreen();
  taps.forEach((zone, index) => {
    const box = boxes[index];
    zone.hidden = !box;
    if (!box) return;
    const room = Math.min(...boxes.filter((other, spot) => other && spot !== index
      && Math.abs(other.y - box.y) < box.h).map((other) => Math.abs(other!.x - box.x)));
    placeTap(zone, box, { w: Math.max(box.w, Math.min(TOUCH_PX, room)),
      h: Math.max(box.h, TOUCH_PX) });
  });
}

/** The caption under the scene: the home. */
function addCaption(menu: Menu): HTMLElement {
  const cap = addElement(menu.root, 'div', '', 'hcap');
  addElement(cap, 'div', startHome().caption);
  return cap;
}

/**
 * Puts the home's pieces in place and tells the game what part of the screen is free for the
 * scene (again when the screen turns).
 * @param menu the menu context
 * @param pieces the menu, the caption and the hint
 */
function fit(menu: Menu, pieces: { menuBox: HTMLElement; cap: HTMLElement;
  hint: HTMLElement | null; tap: HTMLElement; carTaps: HTMLElement[] }): void {
  const size = menu.api.hub!.size(), landscape = size.w > size.h, STRIP_PX = stripHeight(landscape);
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
  if (pieces.hint) {
    pieces.hint.style.left = middle.x + 'px';
    pieces.hint.style.top = (middle.y + Math.min(60, free.h / 4)) + 'px';
  }
  // the tap on the scene: your vehicle (the empty pitch: the shop)
  const hub = menu.api.hub!, spot = shown ? hub.vehicleAt() : middle;
  placeTap(pieces.tap, spot, TAP_CAR);
  placeCarTaps(menu, pieces.carTaps);
}

/**
 * Calls fit on the first frame and then on every frame the scene's view differs from the last
 * fit's (two world points through the camera: a pan or a zoom changes them), until the menu goes.
 */
function followView(menu: Menu, menuBox: HTMLElement, fitNow: () => void): void {
  const hub = menu.api.hub!;
  let seen = '';
  const frame = () => {
    if (!menuBox.isConnected) return;
    const origin = hub.screenAt(0, 0), unit = hub.screenAt(1, 0);
    const view = [origin.x, origin.y, unit.x].map((value) => value.toFixed(1)).join();
    if (view !== seen) {
      seen = view;
      fitNow();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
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
  rowButton(menu, menuBox, 'EVENTS', eventsNext(), () => showEvents(menu, way),
    'cat go big pick');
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
  // (a parked vehicle needs no hint; the empty pitch says what to do)
  const hint = car ? null : addElement(menu.root, 'div', 'EMPTY PITCH · BUY A CAR: BUY & SELL',
    'hhint');
  const tap = addButton(menu, menu.root, '', car ? garage : shop, 'htap');
  // (?homecars: every parked car has its own tap, so the one on your car's spot goes)
  const carTaps = FIX.homecars && car ? addCarTaps(menu, garage) : [];
  if (carTaps.length) tap.remove();
  const pieces = { menuBox, cap, hint, tap, carTaps };
  // (after the layout: the boxes are measured, again whenever the camera moves - the view eases
  // back from the garage after this screen is up - and again when the screen turns)
  followView(menu, menuBox, () => fit(menu, pieces));
  const refit = () => {
    if (menuBox.isConnected) fit(menu, pieces);
    else removeEventListener('resize', refit);
  };
  addEventListener('resize', refit);
}
