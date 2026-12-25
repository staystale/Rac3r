// menu/tyrescreen.ts - THE TYRE SCREEN (?tyrescreens): one screen for the Story TYRE RACK, the Story
// BUY TYRES shop (with SPUM's USED TODAY) and Test's TYRES. Figures on top (menu/tyrebars.ts), the
// scene in the middle (menu/tyremiddle.ts at home, menu/tyrefloor.ts in Test), the buttons at the
// bottom (menu/tyrebottom.ts). Story never tries, Test never buys. Every money rule is the old
// screens' own (story/tyrebuy.ts, story/spum.ts): this file only asks. A pick flickers
// (menu/tyreflicker.ts).
import { ROSTER, TYRE_BRANDS, tyreFits, tyreOf } from '../cars.ts';
import { sfx } from '../audiosfx.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { startHome } from '../story/homes.ts';
import { storyDay } from '../story/storyday.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { buyPartWorn, boughtToday, todaysStock } from '../story/spum.ts';
import { buySet, fitFromRack, sellFromRack, setPrice, setValue } from '../story/tyrebuy.ts';
import { saveProfile } from './profile.ts';
import { buyState } from './tyrerack.ts';
import { homeLineup, switchHomeCar, tyreSetOf } from './storycars.ts';
import { pounds } from './storystrip.ts';
import { fillBottom } from './tyrebottom.ts';
import { topBandHtml } from './tyrebars.ts';
import { baseEntries, brandsOf, meanOf, narrow, onTheCar, rivalOf } from './tyredata.ts';
import { addFlickerLayer } from './tyreflicker.ts';
import { FLOOR_PAGE, paintTestFloor } from './tyrefloor.ts';
import { createStoryMiddle } from './tyremiddle.ts';
import { ensureTyreStyle } from './tyrestyle.ts';
import { addElement } from './widgets.ts';
import type { FlickerShape } from './tyreflicker.ts';
import type { Floor } from './tyrefloor.ts';
import type { StoryMiddle } from './tyremiddle.ts';
import type { BottomCalls, BottomView } from './tyrebottom.ts';
import type { TyreChoice, TyreEntry, TyreMode } from './tyredata.ts';
import type { Menu } from '../menu.ts';

/** How the tyre screen is opened. */
export interface TyreScreenOptions {
  mode: 'rack' | 'shop' | 'test';
  carId: string;
  back: () => void;
}

// a set with less wear than this counts as new (the garage's ON THE CAR line)
const NEW_SET_WEAR = 0.02;

/** The screen's own state. */
interface Looking extends TyreChoice {
  mode: TyreMode;
  carId: string;
  index: number;
}

/**
 * Opens the tyre screen.
 * @param menu the menu context
 * @param options the list it opens on, the car looked at, where BACK goes
 */
export function showTyreScreen(menu: Menu, options: TyreScreenOptions): void {
  ensureTyreStyle();
  menu.openedAt = performance.now();
  menu.root.innerHTML = '';
  const save = options.mode !== 'test' ? storyStore().save : null;
  const hub = menu.api.hub, isStory = !!save;
  const look: Looking = { mode: options.mode, carId: options.carId, condition: 'all',
    brand: 'all', index: 0, vs: 'car', pin: null };
  const floorCanvas = options.mode === 'test' ? addElement(menu.root, 'canvas', '', 'tfloor') as
    HTMLCanvasElement : null;
  const top = addElement(menu.root, 'div', '', 'tpn top');
  const bottom = addElement(menu.root, 'div', '', 'tpn bot');
  const flicker = addFlickerLayer(menu.root, () => bottom.isConnected);
  const keys = { tyre: '', car: '', shown: '' };
  let floor: Floor | null = null, middle: StoryMiddle | null = null;
  const carName = () => ROSTER.find((row) => row.id === look.carId)!.name.toUpperCase();
  const currentSet = (): TyreEntry => onTheCar(look.carId, save, tyreSetOf(menu, look.carId));
  const entries = () => baseEntries(look.mode, { carId: look.carId, save });
  const sync = (): TyreEntry[] => {
    const list = narrow(entries(), look.condition, look.brand);
    look.index = list.length ? Math.min(look.index, list.length - 1) : 0;
    return list;
  };

  /** Plays the flicker for what has been picked, when it is new (or when a tap asks). */
  const pick = (picked: { outline: () => () => FlickerShape; key: string; car?: boolean },
    isForced: boolean) => {
    const slot = picked.car ? 'car' : 'tyre';
    if (keys[slot] === picked.key && !isForced) return;
    keys[slot] = picked.key;
    flicker.play(picked.outline());
  };

  const act = (change: () => unknown): void => {
    const result = change();
    if (result === null || result === false) return;
    autoSave();
    sfx('upgrade');
    draw(true);
  };

  const rackSet = (entry: TyreEntry) => ({ tyre: entry.tyre, wear: entry.wear });

  const actionOf = (entry: TyreEntry | undefined): BottomView['action'] => {
    const car = ROSTER.find((row) => row.id === look.carId)!;
    if (!entry) return { words: '-', locked: true };
    const fits = tyreFits(tyreOf(entry.tyre), car);
    if (look.mode === 'rack') {
      const value = setValue(rackSet(entry));
      return { words: fits ? 'FIT ✓' : 'NO FIT', locked: !fits,
        extra: { words: value > 0 ? `SELL ${pounds(value)}` : 'WORN OUT', locked: value <= 0 } };
    }
    if (look.mode === 'test') {
      const fitted = onTheCar(look.carId, null, tyreSetOf(menu, look.carId));
      const same = fitted.tyre === entry.tyre;
      const worn = Math.max(0, ...fitted.wear);
      return { words: !same ? 'TRY ✓' : worn > NEW_SET_WEAR ? 'NEW SET ✓' : 'ON THE CAR ✓',
        locked: false };
    }
    if (look.mode === 'used') {
      const offer = todaysStock(storyDay().seed)[entry.place!];
      const isSold = boughtToday(save!, storyDay()).includes(entry.place!);
      const isTooDear = offer.price > save!.money;
      return { words: isSold ? 'SOLD' : !fits ? 'NO FIT' : isTooDear ? 'TOO DEAR'
        : `BUY ${pounds(offer.price)}`, locked: isSold || !fits || isTooDear };
    }
    const owned = ownedOfModel(save!, look.carId)!;
    const state = buyState(save!, owned, entry.tyre);
    return { words: state.locked ? (state.words.includes('TOO DEAR') ? 'TOO DEAR'
      : state.words) : state.words.replace(' ▶', ''), locked: state.locked };
  };

  const doAction = (entry: TyreEntry | undefined): void => {
    if (!entry) return;
    if (look.mode === 'test') {
      menu.profile.tyres = menu.profile.tyres || {};
      menu.profile.tyres[look.carId] = entry.tyre;
      // TYRE WEAR: fitting is a NEW set - the only way to fresh tyres
      menu.profile.tyreWear = menu.profile.tyreWear || {};
      menu.profile.tyreWear[look.carId] = [0, 0, 0, 0];
      saveProfile(menu.profile);
      sfx('upgrade');
      draw(true);
      return;
    }
    const sale = look.mode === 'rack' ? () => fitFromRack(save!, look.carId, entry.rackIndex!)
      : look.mode === 'used' ? () => buyPartWorn(save!, look.carId, storyDay(), entry.place!)
        : () => buySet(save!, look.carId, entry.tyre);
    act(sale);
  };

  const bottomView = (list: TyreEntry[]): BottomView => {
    const entry = list[look.index], rival = rivalOf(look, look.carId, currentSet());
    const brand = TYRE_BRANDS.find((each) => each.id === look.brand);
    const isTall = innerWidth <= innerHeight;
    return { isTall, mode: look.mode, isStory,
      rackWords: `${isTall ? 'MY RACK' : 'RACK'} ${save?.rack?.length ?? 0}/${startHome().rack}`,
      condition: look.condition,
      enabled: ['dry', 'wet', 'gravel', 'mud', 'sand', 'snow', 'mix'].filter((id) =>
        narrow(entries(), id, 'all').length > 0),
      brand: { words: brand ? brand.name : isTall ? 'ALL BRANDS' : 'ALL',
        colour: brand ? brand.col : '#f6eee6' },
      step: { top: entry ? `${look.index + 1} OF ${list.length}` : '0 TYRES',
        words: entry ? tyreOf(entry.tyre).name.toUpperCase() : '-' },
      vsWords: rival.words, vsShort: rival.short, canPin: !!entry,
      action: actionOf(entry) };
  };

  const topModel = (list: TyreEntry[]) => {
    const entry = list[look.index] ?? null, rival = rivalOf(look, look.carId, currentSet());
    const car = ROSTER.find((row) => row.id === look.carId)!;
    const price = entry ? (look.mode === 'used' ? todaysStock(storyDay().seed)[entry.place!].price
      : setPrice(entry.tyre)) : 0;
    return { mode: look.mode, carName: carName(), money: save ? save.money : null, entry,
      rival, fits: !entry || tyreFits(tyreOf(entry.tyre), car), price,
      isSold: !!entry && look.mode === 'used'
        && boughtToday(save!, storyDay()).includes(entry.place!),
      isTall: innerWidth <= innerHeight };
  };

  const calls: BottomCalls = {
    tab: (mode) => {
      look.mode = mode;
      look.condition = 'all';
      look.brand = 'all';
      look.index = 0;
      draw();
    },
    condition: (id) => {
      look.condition = id;
      look.index = 0;
      if (!brandsOf(entries(), id).includes(look.brand)) look.brand = 'all';
      draw();
    },
    brand: (way) => {
      const brands = brandsOf(entries(), look.condition);
      look.brand = brands[(brands.indexOf(look.brand) + way + brands.length) % brands.length];
      look.index = 0;
      draw();
    },
    step: (way) => {
      const count = sync().length;
      if (count) look.index = (look.index + way + count) % count;
      draw();
    },
    vs: () => {
      const order: TyreChoice['vs'][] = look.pin ? ['car', 'stock', 'pin'] : ['car', 'stock'];
      look.vs = order[(order.indexOf(look.vs) + 1) % order.length];
      draw();
    },
    pin: () => {
      const entry = sync()[look.index];
      if (!entry) return;
      look.pin = { tyre: entry.tyre, wear: [...entry.wear] };
      look.vs = 'pin';
      draw();
    },
    act: () => doAction(sync()[look.index]),
    extra: () => {
      const entry = sync()[look.index];
      if (entry) act(() => sellFromRack(save!, entry.rackIndex!));
    },
    back: () => {
      middle?.end();
      removeEventListener('resize', turned);
      if (isStory) hub?.focusCar();
      options.back();
    },
  };

  /** Everything that follows the list: the stacks at home, the floor, the flicker. */
  const paintMiddle = (list: TyreEntry[], isForced: boolean): void => {
    const entry = list[look.index];
    const stackIndex = look.mode === 'rack' ? entry?.rackIndex ?? -1 : look.index;
    if (middle) {
      const shown = look.mode === 'rack' ? 'rack|' + (save?.rack?.length ?? 0)
        + (save?.rack ?? []).map((set) => set.tyre).join()
        : look.mode + '|' + list.map((each) => each.tyre + each.wear.join('/')).join();
      if (shown !== keys.shown) {
        keys.shown = shown;
        middle.show(look.mode === 'rack' ? null : list.map(rackSet),
          look.mode === 'rack' ? save?.rack?.length ?? 0 : list.length);
      } else middle.reframe();
      if (entry) {
        pick({ key: [look.mode, entry.rackIndex ?? '', entry.tyre, entry.place ?? ''].join(),
          outline: () => middle!.stackOutline(stackIndex) }, isForced);
      }
      const current = homeLineup(menu).current;
      if (current >= 0) {
        pick({ key: look.mode + look.carId, car: true,
          outline: () => middle!.carOutline(current) }, false);
      }
      return;
    }
    if (!floorCanvas) return;
    const area = new DOMRect(0, top.getBoundingClientRect().bottom, innerWidth,
      bottom.getBoundingClientRect().top - top.getBoundingClientRect().bottom);
    const page = Math.floor(look.index / FLOOR_PAGE) * FLOOR_PAGE;
    floor = paintTestFloor(floorCanvas, area, { car: menu.api.carSprite(look.carId,
      menu.profile.livery?.[look.carId] ?? null), stacks: list.slice(page, page + FLOOR_PAGE) });
    if (entry) {
      pick({ key: ['test', entry.tyre].join(), outline: () => floor!.ringOf(look.index - page) },
        isForced);
    }
  };

  const draw = (isForced = false): void => {
    const list = sync();
    const isTall = innerWidth <= innerHeight;
    top.className = 'tpn top ' + (isTall ? 'tall' : 'wide');
    top.innerHTML = topBandHtml(topModel(list));
    fillBottom(menu, bottom, bottomView(list), calls);
    paintMiddle(list, isForced);
  };

  const turned = () => {
    if (!bottom.isConnected) removeEventListener('resize', turned);
    else draw();
  };
  addEventListener('resize', turned);
  if (floorCanvas) {
    floorCanvas.addEventListener('click', (event) => {
      const picked = floor?.pickAt(event.clientX, event.clientY) ?? -1;
      if (picked < 0) return;
      look.index = Math.floor(look.index / FLOOR_PAGE) * FLOOR_PAGE + picked;
      draw(true);
    });
  }
  if (isStory && hub) {
    middle = createStoryMiddle(menu, { top, bottom }, {
      onCar: (carId, uid) => {
        const owned = ownedOfModel(save!, carId);
        if (carId !== look.carId || (uid && owned?.id !== uid)) {
          switchHomeCar(menu, carId, uid);
          look.carId = carId;
          if (!narrow(entries(), look.condition, 'all').length) look.condition = 'all';
          if (!brandsOf(entries(), look.condition).includes(look.brand)) look.brand = 'all';
          middle!.retapCars();
        }
        keys.car = '';
        draw(true);
      },
      onStack: (index) => {
        const all = entries();
        if (look.mode !== 'rack') look.index = index;
        else {
          let at = narrow(all, look.condition, look.brand).findIndex((entry) =>
            entry.rackIndex === index);
          if (at < 0) {
            look.condition = 'all';
            look.brand = 'all';
            at = all.findIndex((entry) => entry.rackIndex === index);
          }
          look.index = Math.max(0, at);
        }
        draw(true);
      },
    });
  }
  draw();
}
