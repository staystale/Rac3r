// menu/tyrescreen.ts - THE TYRE SCREEN (?tyrescreens): one screen for the Story TYRE RACK, the
// Story BUY TYRES shop (with SPUM's USED TODAY) and Test's TYRES. Figures on top
// (menu/tyrebars.ts), the
// scene in the middle (menu/tyremiddle.ts at home, menu/tyrefloor.ts in Test), the buttons at the
// bottom (menu/tyrebottom.ts). Story never tries, Test never buys; the money is the old screens'
// own (menu/tyreactions.ts). A pick flickers (menu/tyreflicker.ts).
import { ROSTER, TYRE_BRANDS, tyreFits, tyreOf } from '../cars.ts';
import { FIX } from '../core/fixes.ts';
import { sfx } from '../audiosfx.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { startHome } from '../story/homes.ts';
import { storyDay } from '../story/storyday.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { boughtToday, partWornPay, todaysStock } from '../story/spum.ts';
import { sellFromRack, setQuote } from '../story/tyrebuy.ts';
import { USE_CONDITIONS } from '../tyreuse.ts';
import { homeLineup, switchHomeCar, tyreSetOf } from './storycars.ts';
import { actionButtons, runAction } from './tyreactions.ts';
import { fillBottom } from './tyrebottom.ts';
import { paintSimple } from './tysimpledraw.ts';
import { ensureSimpleStyle } from './tysimplestyle.ts';
import { showWarmer } from './warmerrack.ts';
import { topBandHtml } from './tyrebars.ts';
import type { TopModel } from './tyrebars.ts';
import type { SimpleView } from './tysimpledraw.ts';
import type { SheetKind } from './tysheets.ts';
import { baseEntries, brandsOf, narrow, onTheCar } from './tyredata.ts';
import { addFlickerLayer, flickerLengthMs } from './tyreflicker.ts';
import { FLOOR_CARS, FLOOR_PAGE, paintTestFloor } from './tyrefloor.ts';
import { createStoryMiddle } from './tyremiddle.ts';
import { ensureTyreStyle, sceneRectOf, shapeOf } from './tyrestyle.ts';
import { showWarehouse } from './tyrewarehouse.ts';
import { activeSeries } from '../story/eventbail.ts';
import { addElement } from './widgets.ts';
import type { FlickerLayer, FlickerShape } from './tyreflicker.ts';
import type { Floor, FloorScene } from './tyrefloor.ts';
import type { StoryMiddle } from './tyremiddle.ts';
import type { BottomCalls, BottomView } from './tyrebottom.ts';
import type { TyreChoice, TyreEntry, TyreMode } from './tyredata.ts';
import type { Menu } from '../menu.ts';
import type { StorySave } from '../story/save.ts';

/** How the tyre screen is opened. */
export interface TyreScreenOptions {
  mode: 'rack' | 'shop' | 'test';
  carId: string;
  back: () => void;
}

// the conditions with their own button (ALL is always open)
const CONDITION_IDS = ['dry', 'wet', 'gravel', 'dirt', 'mud', 'sand', 'snow', 'mix'];

/** Everything one open tyre screen holds. */
interface Screen extends TyreChoice {
  menu: Menu;
  save: StorySave | null;
  mode: TyreMode;
  carId: string;
  index: number;
  top: HTMLElement;
  bottom: HTMLElement;
  sheetEl: HTMLElement;
  sheet: SheetKind;
  flicker: FlickerLayer;
  floorCanvas: HTMLCanvasElement | null;
  floor: Floor | null;
  // ?tyresimple's floor: what stands on it, which cars (in the window), when the pick rose
  scene: FloorScene | null;
  floorCars: { carId: string; key: string }[];
  lift: { key: string; startMs: number };
  middle: StoryMiddle | null;
  keys: { tyre: string; car: string; shown: string };
}

const isTallNow = (): boolean => innerWidth <= innerHeight;

/** @returns the screen's own entries before narrowing */
const entriesOf = (screen: Screen): TyreEntry[] => baseEntries(screen.mode,
  { carId: screen.carId, save: screen.save });

/** @returns the narrowed list, the index kept inside it */
function listOf(screen: Screen): TyreEntry[] {
  const list = narrow(entriesOf(screen), screen.condition, screen.brand);
  screen.index = list.length ? Math.min(screen.index, list.length - 1) : 0;
  return list;
}

/** Plays the flicker for what has been picked, when it is new (or when a tap asks). */
function pick(screen: Screen, picked: { outline: () => () => FlickerShape; key: string;
  isCar?: boolean }, isForced: boolean): void {
  const slot = picked.isCar ? 'car' : 'tyre';
  if (screen.keys[slot] === picked.key && !isForced) return;
  screen.keys[slot] = picked.key;
  screen.flicker.play(picked.outline());
}

/**
 * Whether tyres can be bought now: not while a championship is under way (?onerun).
 * @param save the save, or null outside Story
 * @returns true when the shop is open
 */
const canBuyTyres = (save: StorySave | null): boolean =>
  !(FIX.onerun && save && activeSeries(save));

/** @returns the bottom band's view */
function bottomView(screen: Screen, list: TyreEntry[]): BottomView {
  const entry = list[screen.index];
  const brand = TYRE_BRANDS.find((each) => each.id === screen.brand), isTall = isTallNow();
  const buttons = actionButtons({ menu: screen.menu, save: screen.save, mode: screen.mode,
    carId: screen.carId }, entry);
  return { isTall, mode: screen.mode, isStory: !!screen.save,
    hasShop: canBuyTyres(screen.save),
    rackWords: `${isTall ? 'MY RACK' : 'RACK'} ${screen.save?.rack?.length ?? 0}/`
      + startHome().rack,
    condition: screen.condition,
    enabled: CONDITION_IDS.filter((cond) => narrow(entriesOf(screen), cond, 'all').length > 0),
    brand: { words: brand ? brand.name : isTall ? 'ALL BRANDS' : 'ALL',
      colour: brand ? brand.col : '#f6eee6' },
    step: { top: entry ? `${screen.index + 1} OF ${list.length}` : '0 TYRES',
      words: entry ? tyreOf(entry.tyre).name.toUpperCase() : '-' },
    action: { ...buttons[0], extra: buttons[1] } };
}

/** @returns the pounds a set costs here: SPUM's asking price today, or the new price */
function priceHere(screen: Screen, entry: TyreEntry | undefined): number {
  if (!entry) return 0;
  const stock = todaysStock(storyDay().seed)[entry.place!];
  if (!screen.save) return stock?.price ?? 0;
  return screen.mode === 'used' ? partWornPay(screen.save, stock).price
    : setQuote(screen.save, entry.tyre).price;
}

/** @returns what the top band shows */
function topModelOf(screen: Screen, list: TyreEntry[]): TopModel {
  const entry = list[screen.index] ?? null, car = ROSTER.find((row) => row.id === screen.carId)!;
  // (?tyresimple tells the set on the car in Test too)
  const onCar = screen.save ? onTheCar(screen.carId, screen.save, {}) : FIX.tyresimple
    ? onTheCar(screen.carId, null, tyreSetOf(screen.menu, screen.carId)) : undefined;
  return { mode: screen.mode, carName: car.name.toUpperCase(),
    money: screen.save ? screen.save.money : null, entry,
    fits: !entry || tyreFits(tyreOf(entry.tyre), car), price: priceHere(screen, entry),
    isSold: !!entry && screen.mode === 'used'
      && boughtToday(screen.save!, storyDay()).includes(entry.place!),
    isTall: isTallNow(), hasShop: canBuyTyres(screen.save), onCar };
}

/** Paints the top band. */
function paintTop(screen: Screen, list: TyreEntry[]): void {
  screen.top.className = 'tpn top ' + shapeOf(isTallNow());
  screen.top.innerHTML = topBandHtml(topModelOf(screen, list));
}

/** @returns the words on FILTER's button: what is set, or ALL TYRES */
function filterWords(screen: Screen): string {
  const condition = USE_CONDITIONS.find((each) => each.id === screen.condition);
  const brand = TYRE_BRANDS.find((each) => each.id === screen.brand);
  const set = [screen.condition !== 'all' ? condition?.words : '', brand?.name].filter(Boolean);
  return set.length ? set.join(' · ') : 'ALL TYRES';
}

/** @returns what the simple screen (?tyresimple) shows */
function simpleViewOf(screen: Screen, list: TyreEntry[]): SimpleView {
  const entry = list[screen.index], model = topModelOf(screen, list);
  const buttons = actionButtons({ menu: screen.menu, save: screen.save, mode: screen.mode,
    carId: screen.carId }, entry);
  const brand = TYRE_BRANDS.find((each) => each.id === screen.brand);
  const rack = screen.save?.rack?.length ?? 0;
  const isFit = screen.mode === 'rack' && (!entry || !buttons[0].locked);
  const main = { ...buttons[0], words: isFit ? 'FIT THESE' : buttons[0].words.replace(' ✓', '') };
  return { model, words: { place: entry ? `${screen.index + 1} OF ${list.length}` : '',
    count: screen.mode === 'rack' && screen.save ? `${rack} OF ${startHome().rack} SETS`
      : undefined },
  bottom: { isTall: isTallNow(), mode: screen.mode, isStory: !!screen.save,
    hasShop: canBuyTyres(screen.save), filter: { words: filterWords(screen),
      isOpen: screen.sheet === 'filter' }, isMoreOpen: screen.sheet === 'more',
    action: { ...main, extra: buttons[1] } },
  sheet: { kind: screen.sheet, condition: screen.condition,
    enabled: CONDITION_IDS.filter((cond) => narrow(entriesOf(screen), cond, 'all').length > 0),
    brand: { words: brand ? brand.name : 'ALL BRANDS', colour: brand ? brand.col : '#f6eee6' } } };
}

/** The Story middle: the stacks for the list, the frame, the flicker for the pick. */
function paintHome(screen: Screen, list: TyreEntry[], isForced: boolean): void {
  const middle = screen.middle!, entry = list[screen.index], rack = screen.save?.rack ?? [];
  const isRack = screen.mode === 'rack';
  const shown = isRack ? 'rack|' + rack.map((set) => set.tyre).join()
    : screen.mode + '|' + list.map((each) => each.tyre + each.wear.join('/')).join();
  if (shown !== screen.keys.shown) {
    screen.keys.shown = shown;
    middle.show(isRack ? null : list.map((each) => ({ tyre: each.tyre, wear: each.wear })),
      isRack ? rack.length : list.length);
  } else middle.reframe();
  const stack = isRack ? entry?.rackIndex ?? -1 : screen.index;
  if (entry) {
    pick(screen, { key: [screen.mode, entry.rackIndex ?? '', entry.tyre, entry.place ?? '']
      .join(), outline: () => middle.stackOutline(stack) }, isForced);
  }
  middle.lift(entry ? stack : null);
  const current = homeLineup(screen.menu).current;
  if (current >= 0) {
    pick(screen, { key: screen.mode + screen.carId, isCar: true,
      outline: () => middle.carOutline(current) }, false);
  }
}

// the homes whose middle is the garage floor, not the outside (?tyresimple)
const FLOOR_HOMES = ['detached', 'mansion', 'carstle'];

/** @returns whether Story's middle is the garage floor now (?tyresimple, from the detached up) */
const isFloorHome = (): boolean => FIX.tyresimple && FLOOR_HOMES.includes(startHome().id);

/** @returns the cars on the floor: a window of your cars round the one at home, or Test's one */
function floorCarsOf(screen: Screen): { sprites: { c: HTMLCanvasElement }[]; lit: number } {
  const api = screen.menu.api;
  if (!screen.save || !FIX.tyresimple) {
    const livery = screen.menu.profile.livery?.[screen.carId] ?? null;
    screen.floorCars = [];
    return { sprites: [api.carSprite(screen.carId, livery)], lit: 0 };
  }
  const line = homeLineup(screen.menu);
  const start = Math.max(0, Math.min(line.current - 1, line.cars.length - FLOOR_CARS));
  const shown = line.cars.slice(start, start + FLOOR_CARS);
  screen.floorCars = shown.map((car) => ({ carId: car.carId, key: car.key }));
  return { sprites: shown.map((car) => api.carSprite(car.carId, car.livery)),
    lit: line.current - start };
}

/** Paints the floor again from the scene it holds (the clock moves what moves). */
function drawFloor(screen: Screen): void {
  const area = sceneRectOf(screen.top, screen.bottom);
  screen.floor = paintTestFloor(screen.floorCanvas!, area, { ...screen.scene!,
    nowMs: performance.now() });
}

/** The garage floor in the middle: the cars, and this page of tyres. */
function paintFloor(screen: Screen, list: TyreEntry[], isForced: boolean): void {
  const entry = list[screen.index], isSimple = FIX.tyresimple;
  const page = Math.floor(screen.index / FLOOR_PAGE) * FLOOR_PAGE;
  const cars = floorCarsOf(screen);
  const liftKey = screen.mode + ',' + screen.index + (entry?.tyre ?? '');
  if (isSimple && screen.lift.key !== liftKey) {
    screen.lift = { key: liftKey, startMs: performance.now() + flickerLengthMs() };
  }
  screen.scene = { ...(isSimple && screen.save ? { cars: cars.sprites } : { car: cars.sprites[0] }),
    stacks: list.slice(page, page + FLOOR_PAGE),
    ...(isSimple ? { lit: cars.lit } : {}),
    ...(isSimple && entry ? { lifted: { index: screen.index - page, startMs: screen.lift.startMs } }
      : {}) };
  drawFloor(screen);
  if (entry) {
    pick(screen, { key: 'test,' + entry.tyre + (isSimple ? ',' + screen.index : ''),
      outline: () => screen.floor!.ringOf(screen.index - page) }, isForced);
  }
  if (isSimple) {
    pick(screen, { key: 'floor,' + screen.carId, isCar: true,
      outline: () => screen.floor!.carRingOf(cars.lit) }, false);
  }
}

/** Repaints the whole screen from its state. */
function draw(screen: Screen, calls: BottomCalls, isForced = false): void {
  const list = listOf(screen);
  if (FIX.tyresimple) {
    paintSimple({ menu: screen.menu, top: screen.top, bottom: screen.bottom, sheet: screen.sheetEl,
      save: screen.save, carId: screen.carId, mode: screen.mode }, simpleViewOf(screen, list),
    calls);
  } else {
    paintTop(screen, list);
    fillBottom(screen.menu, screen.bottom, bottomView(screen, list), calls);
  }
  if (screen.middle) paintHome(screen, list, isForced);
  else if (screen.floorCanvas) paintFloor(screen, list, isForced);
}

/** A change was made: kept at once, with the wheel-gun sound, and the screen repaints. */
function changed(screen: Screen, calls: BottomCalls): void {
  if (screen.save) autoSave();
  sfx('upgrade');
  draw(screen, calls, true);
}

/** @returns the buttons' calls */
function makeCalls(screen: Screen, leave: () => void,
  goTo: { shop: (showUsed: boolean) => void; warmer: () => void }): BottomCalls {
  const redraw = () => draw(screen, calls);
  const context = () => ({ menu: screen.menu, save: screen.save, mode: screen.mode,
    carId: screen.carId });
  const calls: BottomCalls = {
    tab: (mode) => {
      // (?tyrewarehouse: the shop and SPUM's used sets are the warehouse, not a list here)
      if (mode !== 'rack' && FIX.tyrewarehouse && screen.save) {
        goTo.shop(mode === 'used');
        return;
      }
      Object.assign(screen, { mode, condition: 'all', brand: 'all', index: 0, sheet: 'none' });
      redraw();
    },
    condition: (cond) => {
      Object.assign(screen, { condition: cond, index: 0, sheet: 'none' });
      if (!brandsOf(entriesOf(screen), cond).includes(screen.brand)) screen.brand = 'all';
      redraw();
    },
    brand: (way) => {
      const brands = brandsOf(entriesOf(screen), screen.condition);
      screen.brand = brands[(brands.indexOf(screen.brand) + way + brands.length) % brands.length];
      screen.index = 0;
      redraw();
    },
    step: (way) => {
      const count = listOf(screen).length;
      if (count) screen.index = (screen.index + way + count) % count;
      redraw();
    },
    act: () => {
      const entry = listOf(screen)[screen.index];
      if (entry && runAction(context(), entry)) changed(screen, calls);
    },
    extra: () => {
      const entry = listOf(screen)[screen.index];
      if (entry && sellFromRack(screen.save!, entry.rackIndex!) !== null) changed(screen, calls);
    },
    back: leave,
    filter: () => {
      screen.sheet = screen.sheet === 'filter' ? 'none' : 'filter';
      redraw();
    },
    more: () => {
      screen.sheet = screen.sheet === 'more' ? 'none' : 'more';
      redraw();
    },
    warmer: goTo.warmer,
    repaint: redraw,
  };
  return calls;
}

/** What a tap on a stack does: look at that tyre (the rack opens its filters to find it). */
function tapStack(screen: Screen, calls: BottomCalls, stack: number): void {
  const all = entriesOf(screen);
  screen.sheet = 'none';
  if (screen.mode !== 'rack') screen.index = stack;
  else {
    let found = narrow(all, screen.condition, screen.brand).findIndex((entry) =>
      entry.rackIndex === stack);
    if (found < 0) {
      Object.assign(screen, { condition: 'all', brand: 'all' });
      found = all.findIndex((entry) => entry.rackIndex === stack);
    }
    screen.index = Math.max(0, found);
  }
  draw(screen, calls, true);
}

/** What a tap on a car does: it becomes the car at home and the one the tyres are for. */
function tapCar(screen: Screen, calls: BottomCalls, carId: string, uid: string): void {
  screen.sheet = 'none';
  if (carId !== screen.carId || ownedOfModel(screen.save!, carId)?.id !== uid) {
    switchHomeCar(screen.menu, carId, uid);
    screen.carId = carId;
    if (!narrow(entriesOf(screen), screen.condition, 'all').length) screen.condition = 'all';
    if (!brandsOf(entriesOf(screen), screen.condition).includes(screen.brand)) {
      screen.brand = 'all';
    }
    screen.middle?.retapCars();
  }
  screen.keys.car = '';
  draw(screen, calls, true);
}

/** Repaints the floor every frame while the screen is up, so the lifted stack turns. */
function animateFloor(screen: Screen): void {
  const frame = (): void => {
    if (!screen.bottom.isConnected) return;
    if (screen.scene) drawFloor(screen);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/**
 * Opens the tyre screen.
 * @param menu the menu context
 * @param options the list it opens on, the car looked at, where BACK goes
 */
export function showTyreScreen(menu: Menu, options: TyreScreenOptions): void {
  if (FIX.tyrewarehouse && options.mode === 'shop' && storyStore().save) {
    showWarehouse(menu, { carId: options.carId, showUsed: false, back: options.back });
    return;
  }
  ensureTyreStyle();
  menu.openedAt = performance.now();
  menu.root.innerHTML = '';
  const save = options.mode !== 'test' ? storyStore().save : null;
  const isFloor = options.mode === 'test' || isFloorHome();
  const floorCanvas = isFloor ? addElement(menu.root, 'canvas', '', 'tfloor') as
    HTMLCanvasElement : null;
  const top = addElement(menu.root, 'div', '', 'tpn top');
  const bottom = addElement(menu.root, 'div', '', 'tpn bot');
  const sheetEl = addElement(menu.root, 'div', '', 'tpn sheet');
  sheetEl.hidden = true;
  if (FIX.tyresimple) ensureSimpleStyle();
  const screen: Screen = { menu, save, mode: options.mode, carId: options.carId, condition: 'all',
    brand: 'all', index: 0, top, bottom, sheetEl, sheet: 'none', floorCanvas, floor: null,
    scene: null, floorCars: [], lift: { key: '', startMs: 0 },
    middle: null, flicker: addFlickerLayer(menu.root, () => bottom.isConnected),
    keys: { tyre: '', car: '', shown: '' } };
  const turned = () => (bottom.isConnected ? draw(screen, calls) : removeEventListener('resize',
    turned));
  const leave = () => {
    screen.middle?.end();
    removeEventListener('resize', turned);
    if (save) menu.api.hub?.focusCar();
    options.back();
  };
  const toShop = (showUsed: boolean): void => {
    screen.middle?.end();
    removeEventListener('resize', turned);
    showWarehouse(menu, { carId: screen.carId, showUsed,
      back: (carId) => showTyreScreen(menu, { ...options, carId }) });
  };
  const toWarmer = (): void => {
    screen.middle?.end();
    removeEventListener('resize', turned);
    showWarmer(menu, screen.carId, () => showTyreScreen(menu, { ...options,
      carId: screen.carId }), '◀ BACK');
  };
  const calls = makeCalls(screen, leave, { shop: toShop, warmer: toWarmer });
  addEventListener('resize', turned);
  floorCanvas?.addEventListener('click', (event) => {
    const picked = screen.floor?.pickAt(event.clientX, event.clientY) ?? -1;
    const car = screen.floorCars[screen.floor?.pickCarAt(event.clientX, event.clientY) ?? -1];
    if (picked < 0 && car) tapCar(screen, calls, car.carId, car.key);
    if (picked < 0) return;
    screen.index = Math.floor(screen.index / FLOOR_PAGE) * FLOOR_PAGE + picked;
    draw(screen, calls, true);
  });
  if (save && menu.api.hub && !floorCanvas) {
    screen.middle = createStoryMiddle(menu, { top, bottom }, {
      onCar: (carId, uid) => tapCar(screen, calls, carId, uid),
      onStack: (stack) => tapStack(screen, calls, stack) });
  }
  draw(screen, calls);
  if (floorCanvas && FIX.tyresimple) animateFloor(screen);
}
