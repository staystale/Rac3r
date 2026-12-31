// menu/storyhome.ts - YOUR HOME, the Story hub (?storyhub; docs/specs/story-hub.md): the game's
// own hub level behind (game/hubscene.ts), the MONEY / REP / LOAN strip on top, the menu below the
// scene in portrait and on the left in landscape (EVENTS big, then GARAGE, BUY & SELL, BANK, MORE),
// a caption with the home's name, and the tap on your vehicle for the GARAGE. No vehicle owned:
// an empty pitch and a hint to buy one.
import { addElement, addButton } from './widgets.ts';
import { showGarage } from './garage.ts';
import { FIX } from '../core/fixes.ts';
import { showBank } from './storybank.ts';
import { showMilestone } from './milestonecard.ts';
import { whenShown } from '../game/loading.ts';
import { showUnlocks } from './unlockcard.ts';
import { showGuideCards, showOwnCards } from './owncards.ts';
import { showCareerOver, showRepWarning } from './repcards.ts';
import { isCareerOver } from '../story/repfloor.ts';
import { fallAway, holdAway, rockIn } from './fly.ts';
import { showFlogger } from './storyflogger.ts';
import { showPlaces } from './storyplaces.ts';
import { addStrip, ensureHubStyle, stripHeight } from './storystrip.ts';
import { addCarTaps, addGarageTap, addHouseTap, followView, garageOutline, houseOutline,
  placeCarTaps, placeGarageTap, placeGroupTap, placeHouseTap, placeTap } from './homecartaps.ts';
import { showTrophyRoom } from './trophyroom.ts';
import { addFlickerLayer, flickerLengthMs } from './tyreflicker.ts';
import { allStackRings, carOutline } from './tyremiddle.ts';
import { showTyreScreen } from './tyrescreen.ts';
import { ensureTyreStyle } from './tyrestyle.ts';
import type { FlickerShape } from './tyreflicker.ts';
import { activeCarOf, bindStoryCars, homeCar, homeLineup, levelsStoreOf, setShownCar, shownCar,
  storyDress, switchHomeCar } from './storycars.ts';
import { showLicenceSub } from './licencehub.ts';
import { eventsNext, rowButton, showEvents, showHomes, showLicences, showMore, showNext }
  from './storyscreens.ts';
import { showBetweenRounds } from './betweenrounds.ts';
import { showKeptResults } from './keptresults.ts';
import { activeSeries } from '../story/eventbail.ts';
import { openEventCard } from './storyevents.ts';
import { EVENTS } from '../story/events.ts';
import { warmEventCars } from '../story/eventcar.ts';
import { newCountOf } from '../story/newevents.ts';
import { addNewRibbon } from './newribbon.ts';
import { LADDER, bindHouseNumber, captionOf, isOwnHome, ownedHome, setViewedHome, startHome }
  from '../story/homes.ts';
import { homeScene } from '../world/levels/homes/scene.ts';
import { houseNumberOf } from '../game/racenumber.ts';
import { showHomeView } from './homeview.ts';
import type { ViewWays } from './homeview.ts';
import { markBackedOut, storyStore } from '../story/store.ts';
import type { Menu } from '../menu.ts';
import type { HomeWays } from './storyscreens.ts';
import { unseenCountOf } from './dealscreens.ts';

// the Story home's screen-turned listener, one at a time
let homeRefit: (() => void) | null = null;

/** What story.ts gives the home: its two screens that are not the home's own. */
// (startAgain: a new career at once, after CAREER OVER)
export interface HomeMore { code: () => void; restart: () => void; startAgain: () => void }

// px: the caption's height (it sits under the scene's free area), the strip's
const CAPTION_PX = 58;

// px: the tap laid over the scene on your vehicle
const TAP_CAR = { w: 130, h: 80 };

// the camera is flying in to the home: the home's idle work waits for it to land
let isFlyingIn = false;

let held: { menu: Menu; more: HomeMore; out: () => void } | null = null;

/** Where each screen's BACK goes. */
function ways(menu: Menu): HomeWays {
  const mine = held!;
  const movedIn = () => changeScene(menu, () => {
    renderHome(menu);
    veilUntilPainted(menu);
  });
  return { view: (homeId) => viewHome(menu, homeId), movedIn, home: () => {
    renderHome(menu);
    tellNews(menu);
  }, code: mine.more.code, restart: mine.more.restart };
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
    setShownCar(undefined);
    // (the pieces fall away as the camera lifts off and blurs; behind the blur the menu race
    // comes back; the camera lands on it and the main menu rocks in)
    const hub = menu.api.hub!;
    fallAway(menu.root, hub.flySlow);
    hub.flyOut(-1, () => {
      hub.leave();
      markBackedOut();
      out();
      holdAway(menu.root);
      hub.flyIn(-1, (delayMs) => rockIn(menu.root, delayMs, hub.flySlow));
    });
  } };
  menu.storyOut = held.out;
  menu.homeBack = (dest) => {
    // (a test drive's way out is its advert, not the home)
    const advert = menu.testDriveBack;
    menu.testDriveBack = null;
    const card = menu.eventCard;
    menu.eventCard = null;
    comeHome(menu, () => {
      let isFinal = false;
      if (isCareerOver(storyStore().save)) renderHome(menu);
      else if (advert) advert();
      else if (dest === 'licences') showLicences(menu, ways(menu));
      else if (dest === 'driving' || dest === 'advanced' || dest === 'ards') {
        showLicenceSub(menu, ways(menu), dest);
      }
      else if (dest === 'event' && card) {
        isFinal = openEventCard(menu, card, () => showEvents(menu, ways(menu)), ways(menu).home);
      } else renderHome(menu);
      // (a series' last card first: its DONE goes home, and the news is told there)
      // (the home is built behind the loading screen: the news waits until it can be seen)
      if (!isFinal) whenShown(() => tellNews(menu));
    }, false);
  };
  comeHome(menu, () => {
    // (?resultskept: a run whose results were showing when the game was closed: they come first)
    if (showKeptResults(menu)) return;
    renderHome(menu);
    showRepWarning(menu);
  });
}

/**
 * The news of the career over the screen now shown: what has unlocked (with a career step in the
 * same card), else a milestone; a rep below 0 after them, never on top of the unlock card.
 * (?onerun, ?newevents) A championship under way holds the news until it is over: nothing is
 * marked as told, so the next call tells all of it. A rep below 0 does not wait.
 */
function tellNews(menu: Menu): void {
  const save = storyStore().save;
  if (FIX.newevents && FIX.onerun && save && activeSeries(save)) {
    showRepWarning(menu);
    return;
  }
  // (?owncards: the events card, then the home, then the sponsors, one after another)
  const way = ways(menu), rest = (): void => showRepWarning(menu);
  const next = (): void => {
    if (!showOwnCards(menu, way, rest)) rest();
  };
  if (FIX.newevents && showUnlocks(menu, way, FIX.owncards ? next : undefined)) return;
  if (FIX.owncards && showOwnCards(menu, way, rest)) return;
  showMilestone(menu);
  showRepWarning(menu);
}

/**
 * Makes sure the scene is up with the right vehicle, then shows a screen.
 * @param menu the menu context
 * @param then shows the screen
 */
function comeHome(menu: Menu, then: () => void, flies = true): void {
  const hub = menu.api.hub!, car = homeCar();
  bindHouseNumber(() => houseNumberOf(menu.profile));
  bindStoryCars(menu);
  if (hub.up() && shownCar() === car) {
    standCars(menu);
    then();
    return;
  }
  // (the fly is only main menu <-> home: coming back from a race or a lesson goes straight in)
  const fromOutside = !hub.up() && flies;
  const enter = () => {
    menu.root.innerHTML = '';
    const livery = car ? storyDress(menu, car) : null;
    hub.enter(car, livery, car ? levelsStoreOf(menu.profile)?.[car] : undefined, () => {
      setShownCar(car);
      standCars(menu);
      hub.plate?.(houseNumberOf(menu.profile));
      menu.root.className = '';
      then();
      if (!fromOutside) return;
      holdAway(menu.root);
      hub.flyIn(1, (delayMs) => {
        rockIn(menu.root, delayMs, hub.flySlow);
        isFlyingIn = false;
      });
    });
  };
  if (fromOutside) {
    isFlyingIn = true;
    fallAway(menu.root, hub.flySlow);
    hub.flyOut(1, enter);
  } else enter();
}

/**
 * ?homebuy: puts the hub on the home that is now `startHome()` (the one on view, or yours again
 * after BACK or a purchase): the scene, the cars and the rack follow it; then shows a screen.
 * Nothing is saved.
 * @param menu the menu context
 * @param then shows the screen
 */
function changeScene(menu: Menu, then: () => void): void {
  const hub = menu.api.hub!, car = homeCar();
  bindHouseNumber(() => houseNumberOf(menu.profile));
  bindStoryCars(menu);
  menu.root.innerHTML = '';
  const livery = car ? storyDress(menu, car) : null;
  hub.enter(car, livery, car ? levelsStoreOf(menu.profile)?.[car] : undefined, () => {
    setShownCar(car);
    standCars(menu);
    hub.plate?.(houseNumberOf(menu.profile));
    menu.root.className = '';
    then();
  });
}

/**
 * ?homebuy: after a card is up on a changed scene: the scene is veiled until its ground is painted
 * (two frames on: the card's layout has set the held view by then).
 * @param menu the menu context
 */
function veilUntilPainted(menu: Menu): void {
  const hub = menu.api.hub!;
  requestAnimationFrame(() => requestAnimationFrame(() => hub.ready?.(() => undefined)));
}

/**
 * ?homebuy VIEW: looks at a home's scene with its card (BUY, BACK). Looking is in memory only: a
 * reload or leaving the app is your own home again.
 * @param menu the menu context
 * @param homeId the HOMES id
 */
function viewHome(menu: Menu, homeId: string): void {
  const home = LADDER.find((each) => each.id === homeId)!, way = ways(menu);
  const ownId = ownedHome().id;
  const view: ViewWays = {
    back: () => {
      setViewedHome(null);
      if (startHome().id === homeId) showHomes(menu, way);
      else {
        changeScene(menu, () => {
          showHomes(menu, way);
          veilUntilPainted(menu);
        });
      }
    },
    bought: () => {
      setViewedHome(null);
      // (the Carstle on view had no road: the home you now own is the one with your track, a
      // level of its own, so the scene changes; every other home on view is the one you own)
      if (homeId === 'carstle') {
        changeScene(menu, () => {
          renderHome(menu);
          veilUntilPainted(menu);
          showGuideCards(menu, () => undefined);
        });
        return;
      }
      standCars(menu);
      renderHome(menu);
      // (?homegarage: a home with a garage tells how to use it the first time you own one)
      showGuideCards(menu, () => undefined);
    },
  };
  if (homeId === ownId) {
    showHomeView(menu, home, view);
    return;
  }
  setViewedHome(homeId);
  changeScene(menu, () => {
    showHomeView(menu, home, view);
    veilUntilPainted(menu);
  });
}

/** ?homecars: stands every car you own outside the home (the one at home in its place). */
function standCars(menu: Menu): void {
  if (!FIX.homecars) return;
  const lineup = homeLineup(menu);
  if (lineup.current >= 0) menu.api.hub!.park(lineup.cars, lineup.current);
}

/** The caption under the scene: the home. */
function addCaption(menu: Menu): HTMLElement {
  const cap = addElement(menu.root, 'div', '', 'hcap');
  addElement(cap, 'div', captionOf(startHome(), houseNumberOf(menu.profile)));
  return cap;
}

/**
 * Puts the home's pieces in place and tells the game what part of the screen is free for the
 * scene (again when the screen turns).
 * @param menu the menu context
 * @param pieces the menu, the caption and the hint
 */
function fit(menu: Menu, pieces: { menuBox: HTMLElement; cap: HTMLElement;
  hint: HTMLElement | null; tap: HTMLElement; carTaps: HTMLElement[];
  stack: { zone: HTMLElement; count: number } | null; house: HTMLElement | null;
  garage: HTMLElement | null }): void {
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
  const hub = menu.api.hub!, spot = shownCar() ? hub.vehicleAt() : middle;
  placeTap(pieces.tap, spot, TAP_CAR);
  placeCarTaps(menu, pieces.carTaps);
  if (pieces.house) {
    placeHouseTap(menu, pieces.house);
    pieces.house.hidden = pieces.house.hidden || overlapsBox(pieces.house, pieces.menuBox);
  }
  if (pieces.garage) {
    placeGarageTap(menu, pieces.garage, [...pieces.carTaps, ...(pieces.house ? [pieces.house]
      : [])]);
    pieces.garage.hidden = overlapsBox(pieces.garage, pieces.menuBox);
  }
  if (pieces.stack) {
    placeGroupTap(menu, pieces.stack.zone, pieces.stack.count);
    pieces.stack.zone.hidden = pieces.stack.zone.hidden
      || overlapsBox(pieces.stack.zone, pieces.menuBox);
  }
}

/** @returns whether an element's box shares any area with another's */
function overlapsBox(one: HTMLElement, other: HTMLElement): boolean {
  const first = one.getBoundingClientRect(), second = other.getBoundingClientRect();
  return first.left < second.right && second.left < first.right && first.top < second.bottom
    && second.top < first.bottom;
}

/**
 * The taps over the scene: your vehicle (or, with ?homecars, every parked car), and with
 * ?tyrescreens one over the group of tyre stacks that opens the TYRE RACK, and with
 * ?trophyhome one over the house (the trophy room); each flickers white when tapped, then acts
 * (the flicker is 0.2 s). Zones show nothing at rest or pressed.
 * @param menu the menu context
 * @param ways what the home opens and whether a car stands
 * @param ways.garage opens the garage
 * @param ways.shop opens the shop (an empty pitch)
 * @param ways.hasCar whether a vehicle stands at home
 * @param ways.menuBox the home's menu
 * @returns the zones
 */
function addHomeTaps(menu: Menu, opts: { garage: () => void; shop: () => void; hasCar: boolean;
  menuBox: HTMLElement }): { tap: HTMLElement; carTaps: HTMLElement[];
  stack: { zone: HTMLElement; count: number } | null; house: HTMLElement | null;
  garage: HTMLElement | null } {
  const isNew = FIX.tyrescreens;
  const flicker = isNew ? addFlickerLayer(menu.root, () => opts.menuBox.isConnected) : null;
  if (isNew) ensureTyreStyle();
  // (a tap flickers first and acts when the flicker is over)
  const flickerThen = (shape: () => FlickerShape, act: () => void) => {
    if (!flicker) return act();
    flicker.play(shape);
    setTimeout(act, flickerLengthMs());
  };
  const rackTap = isNew && opts.hasCar ? addRackTap(menu, flickerThen)
    : { stack: null, garage: null };
  const tap = addButton(menu, menu.root, '', opts.hasCar ? opts.garage : opts.shop,
    isNew ? 'htap tytap' : 'htap');
  // (?homecars: every parked car has its own tap, so the one on your car's spot goes)
  const carTaps = FIX.homecars && opts.hasCar ? addCarTaps(menu, (carId, uid) => {
    const index = homeLineup(menu).cars.findIndex((each) => each.key === uid);
    flickerThen(carOutline(menu, index), () => {
      switchHomeCar(menu, carId, uid);
      opts.garage();
    });
  }) : [];
  if (isNew) carTaps.forEach((zone) => zone.classList.add('tytap'));
  if (carTaps.length) tap.remove();
  const house = FIX.trophyhome && FIX.trophyset ? addHouseTap(menu, () =>
    flickerThen(houseOutline(menu), () => showTrophyRoom(menu, () => renderHome(menu)))) : null;
  if (isNew) house?.classList.add('tytap');
  return { tap, carTaps, stack: rackTap.stack, house, garage: rackTap.garage };
}

/**
 * ?tyrescreens: the one tap over the group of yard stacks (none when the rack is empty); it
 * flickers a ring round every stack, then opens the TYRE RACK, whose BACK is the home.
 * @param menu the menu context
 * @param flickerThen plays a flicker and then acts
 * @returns the zone and how many stacks stand (none: no stacks, no zone)
 */
function addStackZone(menu: Menu, flickerThen: (shape: () => FlickerShape, act: () => void) =>
  void): { zone: HTMLElement; count: number } | null {
  const count = storyStore().save?.rack?.length ?? 0;
  if (!FIX.storymoney || count <= 0) return null;
  const zone = addButton(menu, menu.root, '', () => flickerThen(allStackRings(menu, count),
    () => openRack(menu)), 'htap tytap');
  zone.setAttribute('aria-label', 'Tyre rack');
  return { zone, count };
}

/**
 * The tap to the tyre rack: over the garage (?homegarage, at your own home), else over the group
 * of stacks outside.
 * @param menu the menu context
 * @param flickerThen plays a flicker and then acts
 * @returns the zone of the one that stands
 */
function addRackTap(menu: Menu, flickerThen: (shape: () => FlickerShape, act: () => void) =>
  void): { stack: { zone: HTMLElement; count: number } | null; garage: HTMLElement | null } {
  if (garageHere()) return { stack: null, garage: addGarageZone(menu, flickerThen) };
  return { stack: addStackZone(menu, flickerThen), garage: null };
}

/**
 * ?homegarage: the tap over your garage: the garage flickers, then the TYRE RACK opens.
 * @param menu the menu context
 * @param flickerThen plays a flicker and then acts
 * @returns the zone
 */
function addGarageZone(menu: Menu, flickerThen: (shape: () => FlickerShape, act: () => void) =>
  void): HTMLElement {
  // (the sets are out under the flicker, before the camera moves: nothing pops in as it does)
  const zone = addGarageTap(menu, () => {
    menu.api.hub!.stacksOut(true);
    flickerThen(garageOutline(menu), () => openRack(menu));
  });
  zone.classList.add('tytap');
  return zone;
}

/** Opens the TYRE RACK (the camera comes close on the car); its BACK is the home. */
function openRack(menu: Menu): void {
  const hub = menu.api.hub!;
  hub.zoomIn(() => showTyreScreen(menu, { mode: 'rack', carId: activeCarOf(menu),
    back: () => {
      hub.zoomOut();
      comeHome(menu, () => renderHome(menu));
    } }));
}

/** @returns whether your own home has a garage to tap (?homegarage; a home on view has none) */
const garageHere = (): boolean => FIX.homegarage && isOwnHome() && !!homeScene().garage;

/** @returns what the BANK row says is in there */
const bankWords = (): string => (FIX.homebuy ? 'LOANS · MORTGAGES' : 'LOANS');

/** Renders the home's screen. */
function renderHome(menu: Menu): void {
  ensureHubStyle();
  // (?onerun: a championship under way is the only screen until it is finished or bailed out)
  const save = storyStore().save;
  // (?repfloor: a career that has ended has no home, only a new career)
  if (isCareerOver(save)) {
    showCareerOver(menu, held!.more.startAgain, held!.out);
    return;
  }
  const series = FIX.onerun && save ? activeSeries(save) : null;
  if (series) {
    showBetweenRounds(menu, series, ways(menu).home);
    return;
  }
  const hub = menu.api.hub!, mine = held!;
  hub.plate?.(houseNumberOf(menu.profile));
  menu.root.innerHTML = '';
  menu.root.classList.add('hub');
  menu.openedAt = performance.now();
  const car = shownCar() ?? null, way = ways(menu);
  addStrip(menu);
  const menuBox = addElement(menu.root, 'div', '', 'hmenu');
  const garage = () => hub.zoomIn(() => showGarage(menu, () => {
    hub.zoomOut();
    comeHome(menu, () => renderHome(menu));
  }));
  const eventsRow = rowButton(menu, menuBox, 'EVENTS', eventsNext(),
    () => showEvents(menu, way), 'cat go big pick');
  const fresh = FIX.newevents ? newCountOf(storyStore().save, EVENTS) : 0;
  if (fresh) addNewRibbon(eventsRow, fresh, true);
  warmEventCars(EVENTS, save, () => menuBox.isConnected, () => !isFlyingIn);
  rowButton(menu, menuBox, 'GARAGE', 'UPGRADES', garage, 'cat', car ? ''
    : 'NO CAR');
  const shop = () => (FIX.buycars ? showPlaces(menu, way) : FIX.flogger ? showFlogger(menu, way)
    : showNext(menu, 'BUY & SELL', 'FLOGGER AND THE DEALERS', way));
  rowButton(menu, menuBox, FIX.buycars ? 'BUY CARS' : 'BUY & SELL', FIX.buycars
    ? 'FLOGGER · DEALERS · SELL YOURS' : 'FLOGGER', shop);
  rowButton(menu, menuBox, 'BANK', bankWords(), () => (FIX.storybank ? showBank(menu, way)
    : showNext(menu, 'BANK', 'YOUR PAYMENTS AND LOANS', way)));
  const moreRow = rowButton(menu, menuBox, 'MORE', 'HOMES · SAVE', () => showMore(menu, way));
  addDealsRibbon(moreRow);
  addButton(menu, menuBox, '◀ MAIN MENU', mine.out, 'big');
  const cap = addCaption(menu);
  // (a parked vehicle needs no hint; the empty pitch says what to do)
  const buyWords = FIX.buycars ? 'BUY CARS' : 'BUY & SELL';
  const hint = car ? null : addElement(menu.root, 'div', 'EMPTY PITCH · BUY A CAR: ' + buyWords,
    'hhint');
  const taps = addHomeTaps(menu, { garage, shop, hasCar: !!car, menuBox });
  const tap = taps.tap, carTaps = taps.carTaps;
  const pieces = { menuBox, cap, hint, tap, carTaps, stack: taps.stack, house: taps.house,
    garage: taps.garage };
  // (after the layout: the boxes are measured, again whenever the camera moves - the view eases
  // back from the garage after this screen is up - and again when the screen turns)
  followView(menu, menuBox, () => fit(menu, pieces));
  const refit = () => {
    if (menuBox.isConnected) fit(menu, pieces);
    else removeEventListener('resize', refit);
  };
  // (the last home screen's is off at once, not at the next turn of the screen)
  if (homeRefit) removeEventListener('resize', homeRefit);
  homeRefit = refit;
  addEventListener('resize', refit);
}

/** The NEW ribbon on the MORE tile while a sponsor's offer or news has not been seen (?deals). */
function addDealsRibbon(moreRow: HTMLElement): void {
  const unseen = FIX.deals ? unseenCountOf(storyStore().save) : 0;
  if (unseen) addNewRibbon(moreRow, unseen, true);
}
