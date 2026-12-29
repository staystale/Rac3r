// menu/tyrewarehouse.ts - THE TYRE SHOP AS A WAREHOUSE (?tyrewarehouse): every tyre sold stands in
// a stack on a scrolling warehouse floor, in a bay by class, its brands side by side
// (menu/whfloor.ts); SPUM's four used sets stand in a cage by the door. Top band: the tyre's
// figures (menu/tyrebars.ts); bottom band: class buttons that jump to a bay, the brand stepper,
// USED TODAY, BUY and BACK (menu/whbands.ts). The money is the old shop's own (story/tyrebuy.ts,
// story/spum.ts): a tyre for the car looked at is bought as ever; one for another car of yours is
// bought for the rack after a question; one for none of your cars is not sold to you
// (story/tyrefit.ts). The save is only touched by a buy.
import { ROSTER, TYRE_BRANDS, tyreOf } from '../cars.ts';
import { sfx } from '../audiosfx.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { storyDay } from '../story/storyday.ts';
import { startHome } from '../story/homes.ts';
import { ownedModels } from '../story/save.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { boughtToday, buyPartWornForRack, partWornPay, todaysStock } from '../story/spum.ts';
import { buySetForRack, isRackBuy, meanWear, setQuote } from '../story/tyrebuy.ts';
import { fitInfo } from '../story/tyrefit.ts';
import { onTheCar } from './tyredata.ts';
import { actionButtons, runAction } from './tyreactions.ts';
import { addFlickerLayer, flickerLengthMs } from './tyreflicker.ts';
import { ensureTyreStyle } from './tyrestyle.ts';
import { fillWarehouseBottom, lightConditions, paintWarehouseTop } from './whbands.ts';
import { BAYS } from './whdata.ts';
import { createFloor } from './whfloor.ts';
import { ensureWarehouseStyle } from './whstyle.ts';
import { addButton, addElement } from './widgets.ts';
import type { TopModel } from './tyrebars.ts';
import type { FlickerLayer } from './tyreflicker.ts';
import type { Floor, FloorModel, Pick } from './whfloor.ts';
import type { TyreEntry } from './tyredata.ts';
import type { Menu } from '../menu.ts';
import type { StorySave } from '../story/save.ts';

/** How the warehouse is opened. */
export interface WarehouseOptions {
  carId: string;
  /** opens at the used cage, the first set looked at */
  showUsed: boolean;
  /** where BACK goes, told the car last chosen in the shop */
  back: (carId: string) => void;
}

/** Everything one open warehouse holds. */
interface Warehouse {
  menu: Menu;
  save: StorySave;
  carId: string;
  brand: string;
  picked: Pick | null;
  /** what the last buy did, shown until another stack is looked at ('': nothing) */
  bought: string;
  liftAt: number;
  top: HTMLElement;
  bottom: HTMLElement;
  flicker: FlickerLayer;
  floor: Floor;
  isOpen: boolean;
  back: (carId: string) => void;
  turned: () => void;
}

const isTallNow = (): boolean => innerWidth <= innerHeight;
const carWords = (carId: string): string => ROSTER.find((row) => row.id === carId)!.name
  .toUpperCase();

/** @returns today's used sets as the cage shows them */
function cageOf(warehouse: Warehouse): FloorModel['cage'] {
  const sold = boughtToday(warehouse.save, storyDay());
  return todaysStock(storyDay().seed).map((offer) => ({ place: offer.place,
    tyre: offer.set.tyre, wear: meanWear(offer.set), isSold: sold.includes(offer.place) }));
}

/** @returns the tyre or set picked, as the tyre screen's entries are (none: nothing picked) */
function entryOf(warehouse: Warehouse): TyreEntry | null {
  const picked = warehouse.picked;
  if (!picked) return null;
  if (picked.kind === 'new') return { tyre: picked.tyre, wear: [0, 0, 0, 0] };
  const offer = todaysStock(storyDay().seed)[picked.place];
  return { tyre: offer.set.tyre, wear: [...offer.set.wear], place: picked.place };
}

/** @returns what the picked tyre costs here */
const priceOf = (save: StorySave, picked: Pick): number => (picked.kind === 'new' ? 0
  : partWornPay(save, todaysStock(storyDay().seed)[picked.place]).price);

/** @returns how the tyre or set picked stands with your cars */
const fitOf = (warehouse: Warehouse, tyre: string) => fitInfo(warehouse.save,
  warehouse.carId, tyre);

/** @returns the floor's model */
function floorModel(warehouse: Warehouse): FloorModel {
  return { fitOf: (tyre) => fitOf(warehouse, tyre).kind, brand: warehouse.brand,
    picked: warehouse.picked, liftAt: warehouse.liftAt, cage: cageOf(warehouse),
    onCar: onTheCar(warehouse.carId, warehouse.save, {}).tyre };
}

/** @returns the bay's id looked at (the one in view) */
const bayNow = (warehouse: Warehouse): string => warehouse.floor.bayInView();

/** @returns the class buttons lit: those of every bay on the row in view */
const litNow = (warehouse: Warehouse): string[] => warehouse.floor.baysInView().flatMap((bayId) =>
  BAYS.find((bay) => bay.id === bayId)!.buttons);

/** @returns the BUY button's words and lock */
function buyButton(warehouse: Warehouse): { words: string; locked: boolean } {
  const entry = entryOf(warehouse), picked = warehouse.picked;
  if (!entry || !picked) return { words: 'BUY', locked: true };
  const fit = fitOf(warehouse, entry.tyre);
  const price = picked.kind === 'new'
    ? setQuote(warehouse.save, entry.tyre).price : priceOf(warehouse.save, picked);
  if (picked.kind === 'used' && boughtToday(warehouse.save, storyDay()).includes(picked.place)) {
    return { words: 'SOLD', locked: true };
  }
  if (fit.kind === 'fits') {
    return actionButtons({ menu: warehouse.menu, save: warehouse.save,
      mode: picked.kind === 'new' ? 'shop' : 'used', carId: warehouse.carId }, entry)[0];
  }
  return price > warehouse.save.money ? { words: 'TOO DEAR', locked: true }
    : { words: `BUY £${price.toLocaleString('en-GB')}`, locked: false };
}

/** @returns how full the rack is, e.g. "5 OF 20" */
const rackCount = (warehouse: Warehouse): string =>
  `${warehouse.save.rack?.length ?? 0} OF ${startHome().rack}`;

/** @returns the line under the tyre: what was bought, or why it does not fit (none: it fits) */
function noteOf(warehouse: Warehouse, entry: TyreEntry | null): TopModel['fitNote'] {
  if (warehouse.bought) {
    // (landscape: one short line, so the floor keeps its height)
    const words = isTallNow() ? warehouse.bought : 'BOUGHT ✓ RACK ' + rackCount(warehouse);
    return { words, isBad: false, isGood: true };
  }
  const fit = entry ? fitOf(warehouse, entry.tyre) : null;
  if (!fit || fit.kind === 'fits') return undefined;
  return fit.kind === 'none' ? { words: 'FITS NONE OF YOUR CARS', isBad: true }
    : { words: `DOES NOT FIT ${carWords(warehouse.carId)} · FITS YOUR `
      + carWords(fit.otherCar!), isBad: false };
}

/** Paints the top band. */
function paintTop(warehouse: Warehouse): void {
  const entry = entryOf(warehouse), picked = warehouse.picked, isTall = isTallNow();
  const bay = BAYS.find((each) => each.id === bayNow(warehouse))!;
  const count = warehouse.floor.layout().items.filter((item) => item.bay === bay.id).length;
  const note = noteOf(warehouse, entry);
  const sold = !!picked && picked.kind === 'used'
    && boughtToday(warehouse.save, storyDay()).includes(picked.place);
  const onCar = onTheCar(warehouse.carId, warehouse.save, {});
  // (landscape, just bought and fitted: the tyre looked at is the one on the car, told once)
  const isToldTwice = !isTall && !!warehouse.bought && onCar.tyre === entry?.tyre;
  paintWarehouseTop(warehouse.menu, warehouse.top, { mode: picked?.kind === 'used' ? 'used'
    : 'shop', carName: carWords(warehouse.carId), money: warehouse.save.money, entry,
  fits: true, price: !picked ? 0 : picked.kind === 'new'
    ? setQuote(warehouse.save, picked.tyre).price : priceOf(warehouse.save, picked),
  isSold: sold, isTall, fitNote: note,
  hint: `${bay.words}: ${count} TYRES · TAP A STACK`,
  onCar: isToldTwice ? undefined : onCar },
  ownedModels(warehouse.save).length > 1, () => switchCar(warehouse));
}

/** Paints the bottom band. */
function paintBottom(warehouse: Warehouse): void {
  const brand = TYRE_BRANDS.find((each) => each.id === warehouse.brand);
  fillWarehouseBottom(warehouse.menu, warehouse.bottom, { isTall: isTallNow(),
    litConditions: litNow(warehouse),
    brand: { words: brand ? brand.name : isTallNow() ? 'ALL BRANDS' : 'ALL',
      colour: brand ? brand.col : '#f6eee6' },
    isUsedOpen: warehouse.picked?.kind === 'used', action: buyButton(warehouse),
    car: { words: carWords(warehouse.carId),
      isSwitchable: ownedModels(warehouse.save).length > 1 } },
  { condition: (condition) => jump(warehouse, condition),
    brand: (way) => stepBrand(warehouse, way), used: () => openUsed(warehouse),
    car: () => switchCar(warehouse), buy: () => buy(warehouse), back: () => leave(warehouse) });
}

/** Puts the floor between the two bands. */
function placeBox(warehouse: Warehouse): void {
  const above = warehouse.top.getBoundingClientRect().bottom;
  const below = warehouse.bottom.getBoundingClientRect().top;
  warehouse.floor.box.style.top = above + 'px';
  warehouse.floor.box.style.bottom = innerHeight - below + 'px';
}

/** Repaints the bands and the floor from the state. */
function paintAll(warehouse: Warehouse): void {
  paintTop(warehouse);
  paintBottom(warehouse);
  placeBox(warehouse);
  warehouse.floor.resize();
  warehouse.floor.repaint();
}

/** What a scroll changes: the lit class buttons and the hint line. */
function scrolled(warehouse: Warehouse): void {
  const bay = BAYS.find((each) => each.id === bayNow(warehouse))!;
  lightConditions(warehouse.bottom, litNow(warehouse));
  const hint = warehouse.top.querySelector('[data-slot="hint"]');
  if (hint) {
    const count = warehouse.floor.layout().items.filter((item) => item.bay === bay.id).length;
    hint.textContent = `${bay.words}: ${count} TYRES · TAP A STACK`;
  }
}

/** Picks a stack: the white flicker, then it rises and turns. */
function pickStack(warehouse: Warehouse, pick: Pick): void {
  warehouse.picked = pick;
  warehouse.bought = '';
  warehouse.liftAt = performance.now() + flickerLengthMs();
  paintTop(warehouse);
  paintBottom(warehouse);
  placeBox(warehouse);
  warehouse.floor.resize();
  warehouse.floor.repaint();
  warehouse.floor.reveal(pick);
  warehouse.flicker.play(() => {
    const spot = warehouse.floor.spotOf(pick);
    return spot ? { ring: spot, radius: warehouse.floor.radius() } : null;
  });
}

/** A class button: the floor goes to that bay, the brand filter clears. */
function jump(warehouse: Warehouse, condition: string): void {
  const bay = BAYS.find((each) => each.buttons.includes(condition))!;
  warehouse.brand = 'all';
  warehouse.floor.scrollToBay(bay.id);
  paintTop(warehouse);
  paintBottom(warehouse);
  placeBox(warehouse);
  warehouse.floor.repaint();
}

/** The brand stepper: the brands in the bay in view; a brand picked fades the others. */
function stepBrand(warehouse: Warehouse, way: number): void {
  const floor = warehouse.floor.layout(), bay = bayNow(warehouse);
  const brands = ['all', ...TYRE_BRANDS.map((brand) => brand.id).filter((brandId) =>
    floor.items.some((item) => item.bay === bay && tyreOf(item.tyre).brand === brandId))];
  const now = Math.max(0, brands.indexOf(warehouse.brand));
  warehouse.brand = brands[(now + way + brands.length) % brands.length];
  const first = floor.items.find((item) => item.bay === bay
    && (warehouse.brand === 'all' || tyreOf(item.tyre).brand === warehouse.brand));
  if (first && warehouse.brand !== 'all') pickStack(warehouse, { kind: 'new', tyre: first.tyre });
  else paintAll(warehouse);
}

/** USED TODAY: the floor goes to the cage and the first set still there is looked at. */
function openUsed(warehouse: Warehouse): void {
  const cage = cageOf(warehouse), first = cage.find((set) => !set.isSold) ?? cage[0];
  warehouse.brand = 'all';
  warehouse.floor.scrollToCage();
  pickStack(warehouse, { kind: 'used', place: first.place });
}

/** The car button: the tyres are for the next car of yours. */
function switchCar(warehouse: Warehouse): void {
  const models = ownedModels(warehouse.save);
  warehouse.carId = models[(models.indexOf(warehouse.carId) + 1) % models.length];
  warehouse.bought = '';
  paintAll(warehouse);
}

/**
 * Does the buy and shows it: kept at once, with the wheel-gun sound and what was bought in words.
 * @param warehouse the open warehouse
 * @param isDone it was paid for
 * @param isForRack the set went straight on the rack
 */
function finishBuy(warehouse: Warehouse, isDone: boolean, isForRack: boolean): void {
  if (!isDone) return;
  const sets = rackCount(warehouse);
  warehouse.bought = isForRack ? `BOUGHT ✓ ON YOUR RACK · ${sets}`
    : `BOUGHT ✓ ON YOUR CAR · OLD SET ON THE RACK · ${sets}`;
  autoSave();
  sfx('upgrade');
  paintAll(warehouse);
}

/** The question before a set that does not fit the car looked at is bought for the rack. */
function askForRack(warehouse: Warehouse, entry: TyreEntry, price: number): void {
  const fit = fitOf(warehouse, entry.tyre), root = warehouse.menu.root;
  const cover = addElement(root, 'div', '', 'whask');
  const box = addElement(cover, 'div', '', 'box');
  addElement(box, 'div', (fit.otherCar ? `THESE WON'T FIT YOUR ${carWords(warehouse.carId)}. `
    + `THEY FIT YOUR ${carWords(fit.otherCar)}.` : 'THESE FIT NONE OF YOUR CARS.')
    + ' BUY THEM FOR THE RACK?', 'words');
  const row = addElement(box, 'div', '', 'row');
  addButton(warehouse.menu, row, `BUY £${price.toLocaleString('en-GB')}`, () => {
    cover.remove();
    const picked = warehouse.picked!;
    finishBuy(warehouse, (picked.kind === 'new' ? buySetForRack(warehouse.save, entry.tyre)
      : buyPartWornForRack(warehouse.save, storyDay(), picked.place)) !== null, true);
  }, 'go');
  addButton(warehouse.menu, row, 'CANCEL', () => cover.remove());
}

/** BUY: as the old shop for a tyre that fits the car; a question first for one that does not. */
function buy(warehouse: Warehouse): void {
  const entry = entryOf(warehouse), picked = warehouse.picked;
  if (!entry || !picked) return;
  const fit = fitOf(warehouse, entry.tyre);
  if (fit.kind !== 'fits') {
    askForRack(warehouse, entry, picked.kind === 'new'
      ? setQuote(warehouse.save, entry.tyre).price : priceOf(warehouse.save, picked));
    return;
  }
  const isForRack = picked.kind === 'new'
    && isRackBuy(ownedOfModel(warehouse.save, warehouse.carId)!, entry.tyre);
  finishBuy(warehouse, runAction({ menu: warehouse.menu, save: warehouse.save,
    mode: picked.kind === 'new' ? 'shop' : 'used', carId: warehouse.carId }, entry), isForRack);
}

/** BACK: the floor is taken down and the screen came from is shown. */
function leave(warehouse: Warehouse): void {
  warehouse.isOpen = false;
  warehouse.floor.end();
  removeEventListener('resize', warehouse.turned);
  warehouse.menu.api.hub?.focusCar();
  warehouse.back(warehouse.carId);
}

/**
 * Opens the tyre warehouse.
 * @param menu the menu context
 * @param options the car the tyres are for, whether it opens at the used cage, where BACK goes
 */
export function showWarehouse(menu: Menu, options: WarehouseOptions): void {
  ensureTyreStyle();
  ensureWarehouseStyle();
  menu.openedAt = performance.now();
  menu.root.innerHTML = '';
  const save = storyStore().save!, models = ownedModels(save);
  const carId = models.includes(options.carId) ? options.carId : models[0];
  const top = addElement(menu.root, 'div', '', 'tpn top');
  const bottom = addElement(menu.root, 'div', '', 'tpn bot');
  const warehouse: Warehouse = { menu, save, carId, brand: 'all', picked: null, bought: '',
    liftAt: 0, top, bottom, flicker: addFlickerLayer(menu.root, () => bottom.isConnected),
    isOpen: true, back: options.back,
    floor: createFloor(menu.root, () => floorModel(warehouse), {
      onPick: (pick) => pickStack(warehouse, pick), onScroll: () => scrolled(warehouse) }),
    turned: () => (bottom.isConnected ? paintAll(warehouse)
      : removeEventListener('resize', warehouse.turned)) };
  addEventListener('resize', warehouse.turned);
  paintAll(warehouse);
  if (options.showUsed) openUsed(warehouse);
}
