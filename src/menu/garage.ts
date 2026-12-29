import { wearColour, setHealth } from '../physics/tyrewear.ts';
import { paintLockReason } from './paintlock.ts';
import { reliabilityRow } from '../tyres2.ts';
import { COL } from '../world/colours.ts';
import {
  ROSTER, CLASSES, classOf, TYRES, TYRE_BRANDS, TYRE_SURFS, tyreOf, tyreFits,
  fittedTyre, stockPaint,
} from '../cars.ts';
import { rimColour, TYRE_LOOK } from '../carpaint.ts';
import { PAINT_PICKS, RIM_PICKS, SPOKE_PICKS } from '../liverypicks.ts';
import {
  drawWheelFace, STOCK_RIM, OLD_WHEEL, realWheel, faceSize, type WheelGeo,
} from '../render/wheelface.ts';
import { SPRITE_PPM } from '../render/shared.ts';
import { realScale } from '../carreal.ts';
import { CAR_STATS } from '../carstats.ts';
import type { CarStat } from '../ai/types.ts';
import type { Livery } from './profile.ts';
import type { RosterRow, Tyre } from '../cars.ts';
import { saveProfile } from './profile.ts';
import { fittedBrandColour } from '../render/tyrebrand.ts';
import { treadOf } from '../render/treadlook.ts';
import { FIX } from '../core/fixes.ts';
import { addPane, addButton, addElement, drawLift, addStepRow, lockButton } from './widgets.ts';
import { showMainMenu } from './tracks.ts';
import {
  activeCarOf, levelsStoreOf, hurtOfModel, paintOfOwned, paintedCarOf, storyDress,
  tyreSetOf,
} from './storycars.ts';
import { addPaintBuy } from './paintbuy.ts';
import { buyState, showTyreRack } from './tyrerack.ts';
import { showTyreScreen } from './tyrescreen.ts';
import { showWarmer } from './warmerrack.ts';
import { addRepairRow } from './garagerepair.ts';
import { showPartWorn } from './spumshop.ts';
import { buyFromShop, setQuote } from '../story/tyrebuy.ts';
import { brandShort } from '../story/dealwords.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { addCopyRow } from './garagecopies.ts';
import { engineClassLine } from '../story/advertwords.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { pounds } from './storystrip.ts';
import type { StorySave } from '../story/save.ts';
import type { Menu } from '../menu.ts';
import { MENU_COL } from './palette.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { TRAILER_CHOICES, isTractorId } from '../physics/trailer.ts';
import { showUpgrades } from './upgrades.ts';
import { addTowRow } from './towrow.ts';
import { showStickerShop } from './stickershop.ts';
import { addCarView, addTwoColumns } from './carview.ts';
import { addStatSections } from './statsections.ts';
import {
  pickerFamily, familyTypes, typeText, listingsOf, seriesOf,
  classLabel as seriesLabel,
} from '../carclass.ts';
import { inCarOrder } from './listorder.ts';
import { rallyLevels } from '../carlevels.ts';
import { atRaceLevels, pickedBuild, setBuildPicked, pickedName } from './buildpick.ts';
import { buildKeysOf } from '../raceversions.ts';
import { sfx } from '../audiosfx.ts';


/** A picker entry: a car, and the race version it is listed as (?buildlist; null: the car). */
interface PickEntry { car: RosterRow; build: string | null }

/**
 * ?buildlist: the Test-mode garage fixes a car's spec by the version picked - a road version as a
 * series' build at its race levels (or above), as a road car back at stock. Only a CHANGE of
 * version (or a build found below its race levels) touches the levels: upgrading a car never
 * changes its version.
 * @param profile the profile (its test-garage levels)
 * @param carId the road version
 * @param build the race version it is picked as (a build key), or null for the road car
 * @param switched whether the pick is a change of version
 */
function setSpec(profile: Menu['profile'], carId: string, build: string | null,
  switched: boolean): void {
  const race = rallyLevels(build ?? carId);
  if (!race) return;
  // (the fitted tyre is never touched here: tyres change only in the tyre shop)
  const isAtRace = (build ? [build] : buildKeysOf(carId)).some((key) =>
    atRaceLevels(profile, key));
  if ((!switched && !build) || isAtRace === !!build) return;
  const levels = { ...(profile.levels || {}) };
  if (build) levels[carId] = { ...race };
  else delete levels[carId];
  profile.levels = levels;
  saveProfile(profile);
}

/** @returns the Story car's engine and class line, as an advert tells it ('' in Test) */
function ownedEngineLine(menu: Menu, carId: string): string {
  const save = menu.storyCar ? storyStore().save : null;
  const car = save ? ownedOfModel(save, carId) : undefined;
  return car ? engineClassLine(carId, car.levels) : '';
}

/**
 * CAR PICKER filtered CLASS -> TYPE -> car. Only classes / types you own a car in are
 * offered ('ALL' first); the filter starts on the active car's class. The TYPE is the car's
 * class of type and engine band (carclass.ts).
 * onPick(row) after every change. Used by race setup and the garage.
 * @param menu the menu context
 * @param panel the pane to add the picker to
 * @param onPick called with the car after every change
 */
export function showCarPicker(menu: Menu, panel: HTMLElement,
  onPick: (car: RosterRow) => void, pickCar: CarSlot) {
  const owned = () => ROSTER.filter((car) => (menu.storyOwned ?? menu.profile.unlocked)
    .includes(car.id));
  const cur = () => ROSTER.find((car) => car.id === pickCar.get())!;
  // (?buildlist: an entry is a car, or a road version as a race version in its series' list)
  let picked = pickedBuild(menu.profile, pickCar.get());
  const startSeries = picked ? seriesOf(picked) : undefined;
  let filterClass = startSeries ? startSeries.family : pickerFamily(cur()),
    filterSub = startSeries ? seriesLabel(startSeries) : 'ALL';
  const entries = () => inCarOrder(owned().flatMap((car) => listingsOf(car, filterClass, filterSub)
    .map((build) => ({ car, build }))));
  const here = (entry: PickEntry) => entry.car.id === pickCar.get() && entry.build === picked;
  const choose = (entry: PickEntry) => {
    pickCar.set(entry.car.id);
    picked = entry.build;
  };
  const clsList = () => ['ALL', ...CLASSES.filter((cls) => owned().some((car) =>
    listingsOf(car, cls.id, 'ALL').length)).map((cls) => cls.id)];
  const subList = () => filterClass === 'ALL' ? ['ALL']
    : ['ALL', ...familyTypes(filterClass).filter((sub) => owned().some((car) =>
    listingsOf(car, filterClass, sub).length))];
  const step = (list: string[], value: string, delta: number) => list[(list.indexOf(value) + delta
    + list.length) % list.length];
  const fit = () => {
    const list = entries();
    if (!list.some(here)) choose(list.find((entry) => entry.car.id === pickCar.get()) || list[0]);
  };
  // one boxed group; each row: TAG (coloured) ◀ value ▶ — the value takes the tag's colour so the
  // three read as a set
  const box = addElement(panel, 'div', '', 'picker');
  const row = (tag: string, col: string, prev: () => void, next: () => void) =>
    addStepRow(menu, box, tag, col, prev, next);
  const classLabel = row('CLASS', MENU_COL.accent, () => {
    filterClass = step(clsList(), filterClass, -1);
  filterSub = 'ALL';
  fit();
  paint();
  }, () => {
    filterClass = step(clsList(), filterClass, 1);
  filterSub = 'ALL';
  fit();
  paint();
  });
  const subLabel = row('TYPE', MENU_COL.good, () => {
    filterSub = step(subList(), filterSub, -1);
  fit();
  paint();
  }, () => {
    filterSub = step(subList(), filterSub, 1);
  fit();
  paint();
  });
  const moveCar = (delta: number) => () => {
    const list = entries();
    choose(list[(list.findIndex(here) + delta + list.length) % list.length]);
    paint();
  };
  const lbl = row('CAR', MENU_COL.fg, moveCar(-1), moveCar(1));
  lbl.classList.add('car');
  const engineLine = menu.storyCar ? addElement(panel, 'div', '', 'sub') : null;
  if (engineLine) engineLine.style.color = MENU_COL.fg;
  const paint = () => {
    const car = cur(), list = entries(), total = list.length, index = list.findIndex(here) + 1;
    classLabel.textContent = filterClass === 'ALL' ? 'ALL' : classOf(filterClass)!.name;
    subLabel.textContent = filterSub === 'ALL' ? 'ALL' : typeText(filterSub);
    // (a road version in its rally class shows its spec tag; a build shows its
    // race name at its race levels, any other entry of a road version at its stock)
    const switched = pickedBuild(menu.profile, car.id) !== picked;
    setSpec(menu.profile, car.id, picked, switched);
    setBuildPicked(menu.profile, car.id, picked);
    const name = pickedName(menu.profile, car);
    lbl.innerHTML = name + `<span>${index} / ${total}</span>`;
    if (engineLine) engineLine.textContent = ownedEngineLine(menu, car.id);
    onPick(car);
  };
  paint();
}

/**
 * The garage's PAINT (or RIMS) button: greyed with what it needs while the car's levels are under
 * its lock's (menu/paintlock.ts), open once they are reached.
 * @param menu the menu context
 * @param buttonRow the garage's row of buttons
 * @param isRims the RIMS button (its lower lock) instead of PAINT
 * @returns shows the lock for the car being viewed
 */
function addPaintButton(menu: Menu, buttonRow: HTMLElement, isRims = false): () => void {
  const label = isRims ? 'RIMS' : 'PAINT';
  const button = addButton(menu, buttonRow, label, () => showPaintShop(menu, isRims));
  return () => {
    const carId = garageCarId(menu);
    const reason = paintLockReason(carId, (levelsStoreOf(menu.profile) || {})[carId], isRims);
    lockButton(button, !!reason);
    button.innerHTML = label + (reason ? `<span class="tag">${reason}</span>` : '');
  };
}

/**
 * The agreed garage's stat sections (menu/statsections.ts).
 * @param menu the menu context
 * @param parent the stats' place
 * @param carId the car shown
 * @param repaint redraws them
 */
function addGarageSections(menu: Menu, parent: HTMLElement, carId: string, repaint: () => void) {
  // (a measurement may end after the garage was left: nothing to redraw then)
  addStatSections(menu, parent, carId, { open: (stat) => showUpgrades(menu, carId,
    () => showGarage(menu), stat), repaint: () => {
    if (parent.isConnected) repaint();
  } });
}

/** Which car a picker moves: get the id, set a new one. */
interface CarSlot { get: () => string; set: (carId: string) => void }
/**
 * The car the garage shows: the one being looked at (not yours until SELECT).
 * @param menu the menu context
 * @returns the car id
 */
const garageCarId = (menu: Menu) => (menu.garage ? menu.garage.viewing : activeCarOf(menu));

/**
 * The garage's tyre buttons. Story with ?storymoney: TYRE RACK - the set on the car and the rack -
 * and BUY TYRES, the shop; in Test one TYRES button: one way into each screen, never two buttons
 * for one thing. With ?tyrescreens all open the one tyre screen (menu/tyrescreen.ts).
 * @param menu the menu context
 * @param buttonRow where they go
 */
function addTyreButtons(menu: Menu, buttonRow: HTMLElement): void {
  const openTyres = (mode: 'rack' | 'shop' | 'test') => () => showTyreScreen(menu,
    { mode, carId: garageCarId(menu), back: () => showGarage(menu) });
  if (FIX.storymoney && menu.storyCar) {
    addButton(menu, buttonRow, 'TYRE RACK', FIX.tyrescreens ? openTyres('rack')
      : () => showTyreRack(menu, garageCarId(menu), () => showGarage(menu)));
    addButton(menu, buttonRow, 'BUY TYRES', FIX.tyrescreens ? openTyres('shop')
      : () => showTyreShop(menu));
    // (?tyrescreens has no room for the warmer: it has its own button and page; ?tyresimple
    // has it in the rack)
    if (FIX.tyrewarmer && FIX.tyrescreens && !FIX.tyresimple) {
      addButton(menu, buttonRow, 'TYRE WARMER', () => showWarmer(menu, garageCarId(menu),
        () => showGarage(menu)));
    }
  } else addButton(menu, buttonRow, 'TYRES', FIX.tyrescreens ? openTyres('test')
    : () => showTyreShop(menu));
}

/**
 * GARAGE (spec §3; user chose: the TOP-DOWN car on a workshop LIFT). Browse owned cars, measured
 * stats.
 * @param menu the menu context
 */
export function showGarage(menu: Menu, back?: () => void) {
  // THE TEST GARAGE (passed 11-03): opened from test setup it shows your car, and goes back there
  if (back || !menu.garage) {
    menu.garage = { viewing: activeCarOf(menu), back: back || (() => showMainMenu(menu)) };
  }
  const session = menu.garage;
  const panel = addPane(menu, true);
  addElement(panel, 'h2', 'GARAGE');
  addElement(panel, 'div', menu.storyCar ? (FIX.storymoney ? 'YOUR CARS · PARTS COST MONEY'
    : 'YOUR CARS · TRYING A PART IS FREE')
    : 'TEST GARAGE · free to try', 'sub');
  // (?storycosts: a car that owes repairs says DAMAGED at the top, with its REPAIR button)
  const showRepair = addRepairRow(menu, panel, () => garageCarId(menu), () => showGarage(menu));
  showRepair();
  const showCopies = addCopyRow(menu, panel, () => garageCarId(menu), () => showGarage(menu));
  showCopies();
  // on a landscape screen the picker's column takes more of the width, so a long car name fits its
  // row (menu/style.ts .garage.widepick)
  // (landscape lays the stat panels under the car, two columns - menu/style.ts .upgr)
  const box = addElement(panel, 'div', '', 'garage widepick upgr');
  const left = addElement(box, 'div', ''), right = addElement(box, 'div', '');
  const lift = trackCanvas(document.createElement('canvas'));
  lift.className = 'lift';
  lift.width = 360;
  lift.height = 150;
  left.appendChild(lift);
  const pick = addElement(left, 'div', '');
  pick.style.marginTop = '8px';
  const stats = addElement(right, 'div', '', '');
  const showStats = () => {
    const car = ROSTER.find((x) => x.id === garageCarId(menu))!;
    const worn = menu.storyCar ? storyDress(menu, car.id) : (menu.profile.livery || {})[car.id];
    drawLift(lift, menu.api.carSprite(car.id, worn, false, hurtOfModel(menu, car.id)));
    addGarageSections(menu, stats, car.id, showStats);
  };
  const buttonRow = addElement(panel, 'div', '', 'row');
  // (the looks together - PAINT then RIMS - then the tyres together; owner 12-22)
  const showPaintLock = addPaintButton(menu, buttonRow);
  const showRimsLock = addPaintButton(menu, buttonRow, true);
  const showStickersLock = addStickersButton(menu, buttonRow);
  addTyreButtons(menu, buttonRow);
  const showTrailer = addTrailerRow(menu, panel);
  const showTowing = addTowRow(menu, panel, () => garageCarId(menu));
  // SELECT locks the car in as yours (owner 11-03); browsing alone changes nothing
  const row = addElement(panel, 'div', '', 'row');
  const select = addButton(menu, row, 'SELECT ✓', () => {
    // (SELECTED on your own car confirms it and goes back too - not a dead end)
    if (menu.storyCar) menu.storyCar.set(session.viewing);
    else {
      menu.profile.active = session.viewing;
      saveProfile(menu.profile);
    }
    session.back();
  });
  addButton(menu, row, '◀ BACK', () => session.back());
  const showSelect = () => {
    const yours = session.viewing === activeCarOf(menu);
    select.textContent = yours ? 'SELECTED ✓' : 'SELECT ✓';
    select.className = yours ? 'on' : 'go';
  };
  showCarPicker(menu, pick, (car) => {
    showStats();
    showSelect();
    showTrailer();
    showTowing();
    showRepair();
    showCopies();
    showPaintLock();
    showRimsLock();
    showStickersLock();
    return car;
  }, {
    get: () => session.viewing, set: (carId) => { session.viewing = carId; } });
}

/**
 * ?stickers: the STICKERS button, beside RIMS in both garages.
 * @param menu the menu context
 * @param buttonRow the garage's looks row
 * @returns shows the lock for the car being viewed (?customlock)
 */
function addStickersButton(menu: Menu, buttonRow: HTMLElement): () => void {
  if (!FIX.stickers) return () => undefined;
  const button = addButton(menu, buttonRow, 'STICKERS', () => showStickerShop(menu,
    garageCarId(menu), () => showGarage(menu)));
  return () => {
    // (?customlock: behind the PAINT lock - no stickers on a car you cannot paint)
    if (!FIX.customlock) return;
    const carId = garageCarId(menu);
    const reason = paintLockReason(carId, (levelsStoreOf(menu.profile) || {})[carId]);
    lockButton(button, !!reason);
    button.innerHTML = 'STICKERS' + (reason ? `<span class="tag">${reason}</span>` : '');
  };
}

/**
 * The TRAILER row for a tractor unit (owner: no load chooser) - one button cycling its
 * choices, kept per tractor in the profile; hidden for every other car.
 * @param menu the menu context
 * @param panel the garage pane
 * @returns shows or hides the row for the car being viewed
 */
function addTrailerRow(menu: Menu, panel: HTMLElement): () => void {
  const row = addElement(panel, 'div', '', 'row');
  const trailers = () => (menu.profile.trailers ||= {});
  const nameOf = (choiceId: string) => TRAILER_CHOICES.find((choice) => choice.id === choiceId)
    || TRAILER_CHOICES[0];
  const button = addButton(menu, row, '', () => {
    const carId = garageCarId(menu);
    const now = TRAILER_CHOICES.indexOf(nameOf(trailers()[carId]));
    trailers()[carId] = TRAILER_CHOICES[(now + 1) % TRAILER_CHOICES.length].id;
    saveProfile(menu.profile);
    show();
  });
  const show = () => {
    const carId = garageCarId(menu);
    row.style.display = isTractorId(carId) ? '' : 'none';
    button.textContent = 'TRAILER · ' + nameOf(trailers()[carId]).name;
  };
  show();
  return show;
}

/** The paint shop's working livery: every part set (cars.ts applyLivery reads it). */
type ShopLivery = Livery & {
  paint: string; trim: string; third: string; rims: string; spokes: string; num: number;
};

/**
 * One row of colour swatches in the paint shop: its label and the 16 palette colours (
 * + chrome and gold on the line below; the rims STOCK too).
 * @param menu the menu context
 * @param right the column it goes in
 * @param label the row's label
 * @param picks the choices (a colour, '' = stock)
 * @param pick what a tap does with a choice
 * @returns the swatch buttons
 */
function swatchRow(menu: Menu, right: HTMLElement, label: string, picks: string[],
  pick: (choice: string) => void) {
  addElement(right, 'div', label, 'sub');
  const grid = addElement(right, 'div', '');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(8,1fr);gap:4px;\
margin-bottom:8px';
  return picks.map((choice) => {
    const stock = choice === '';
    const swatch = addButton(menu, grid, stock ? 'STOCK' : '', () => pick(choice));
    swatch.dataset.c = choice;
    swatch.style.cssText = 'background:' + (stock ? '#2c2128' : choice) + ';min-width:0;\
min-height:0;height:24px;padding:0;box-shadow:none;outline-offset:-1px;font-size:9px;\
color:#f6eee6' + (stock ? ';grid-column:span 2' : '');
    return swatch;
  });
}

/**
 * TRY of the paint shop in Test: free, kept in the profile.
 * @param menu the menu context
 * @param row where it goes
 * @param carId the model
 * @param cur the colours picked, read when tapped
 */
function addTryPaint(menu: Menu, row: HTMLElement, carId: string, cur: ShopLivery): void {
  addButton(menu, row, 'TRY ✓', () => {
    menu.profile.livery = menu.profile.livery || {};
    menu.profile.livery[carId] = { ...cur };
    saveProfile(menu.profile);
    showGarage(menu);
  }, 'go');
}

/**
 * PAINT SHOP (requirement: palette + number + preview): BODY and SECOND (+ THIRD) from
 * the 16-colour PALETTE, a NUMBER 1-99 (or none), the car previewed on the lift as you go; TRY
 * saves it to the profile, BACK drops the changes, STOCK puts the car's own colours back.
 * the RIMS screen (beside TYRES): the rims' colour and SPOKES, the wheel shown lying
 * loose - where a rim is seen.
 * @param menu the menu context
 * @param rimsMode the RIMS screen
 */
function showPaintShop(menu: Menu, rimsMode = false) {
  const panel = addPane(menu, true), carId = garageCarId(menu),
    car = ROSTER.find((x) => x.id === carId)!, stock = stockPaint(carId);
  const stockLivery = { paint: stock.paint, trim: stock.trim, third: stock.third, rims: '',
    spokes: '', num: 0 };
  // (?storypaint: in Story the car's own paint, kept on the owned car, not the profile's)
  const owned = menu.storyCar ? paintedCarOf(carId) : undefined, save = storyStore().save;
  const cur: ShopLivery = { ...stockLivery,
    ...((owned ? storyDress(menu, carId) : (menu.profile.livery || {})[carId]) || {}) };
  addElement(panel, 'h2', (rimsMode ? 'RIMS · ' : 'PAINT · ') + car.name);
  const { left, right } = addTwoColumns(panel);
  // (the lift with its TOP / LEFT / RIGHT views: menu/carview.ts, shared with the sticker editor)
  const view = rimsMode ? null : addCarView(menu, left, carId);
  const rows: [keyof ShopLivery, HTMLButtonElement[]][] = [];
  const geo = wheelGeo(carId), wheel = rimsMode ? wheelPreview(left, geo) : null;
  // (?realtyres: the rim is shown on the tyre FITTED, its brand strip and tread, ?tyrebrand or not)
  const fitted = fittedTyre(car, tyreSetOf(menu, carId).tyre);
  const brand = FIX.realtyres ? fittedBrandColour(fitted) ?? undefined : undefined;
  const tread = FIX.realtyres ? treadOf(fitted) : undefined;
  // (Story: the BUY button's price follows what is picked)
  let showPrice = () => {};
  const showLivery = () => {
    showPrice();
    if (view) view.show({ ...cur, num: 0 });
    if (wheel) {
      const wctx = wheel.getContext('2d')!;
      wctx.clearRect(0, 0, wheel.width, wheel.height);
      drawWheelFace(wctx, wheel.width, rimColour(cur.rims) || stock.rim || STOCK_RIM, cur.spokes,
        geo, brand, tread);
    }
    for (const [field, list] of rows) for (const button of list) button.style.outline =
      button.dataset.c === cur[field] ? '3px solid ' + MENU_COL.pick : 'none';
  };
  const row = (label: string, field: 'paint' | 'trim' | 'third' | 'rims', picks: string[]) => {
    rows.push([field, swatchRow(menu, right, label, picks, (choice) => {
      cur[field] = choice;
      // (the rattle, then the spray, on every colour select)
      sfx('paint');
      showLivery();
    })]);
  };
  const picks = PAINT_PICKS;
  if (rimsMode) {
    row('COLOUR', 'rims', RIM_PICKS);
    rows.push(['spokes', spokesRow(menu, right, (choice) => {
      cur.spokes = choice;
      showLivery();
    })]);
  } else {
    row('BODY', 'paint', picks);
    row('SECOND', 'trim', picks);
    row('THIRD', 'third', picks);
  }
  const buttonRow = addElement(left, 'div', '', 'row o3');
  addButton(menu, buttonRow, 'STOCK', () => {
    Object.assign(cur, rimsMode ? { rims: '', spokes: '' } : { ...stockLivery, rims: cur.rims,
      spokes: cur.spokes });
    showLivery();
  });
  if (owned && save) {
    paintOfOwned(menu, owned);
    showPrice = addPaintBuy(menu, buttonRow, { save, car: owned, from: { ...cur }, picked: cur,
      isRims: rimsMode, done: () => showGarage(menu) });
  } else addTryPaint(menu, buttonRow, carId, cur);
  addButton(menu, left, '◀ BACK', () => showGarage(menu), 'o3');
  showLivery();
}

/**
 * the RIMS screen's SPOKES row - STEEL (the look as it was) and the patterns
 * (render/wheelface.ts).
 * @param menu the menu context
 * @param right the column it goes in
 * @param pick what a tap does with a pattern ('' = steel)
 * @returns the buttons
 */
function spokesRow(menu: Menu, right: HTMLElement, pick: (choice: string) => void) {
  addElement(right, 'div', 'SPOKES', 'sub');
  const grid = addElement(right, 'div', '');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:8px';
  return SPOKE_PICKS.map((choice) => {
    const button = addButton(menu, grid, choice ? choice.toUpperCase() : 'STEEL',
      () => pick(choice));
    button.dataset.c = choice;
    button.style.cssText = 'min-width:0;min-height:0;height:26px;padding:0;font-size:10px';
    return button;
  });
}

/**
 * A car's wheel face: its real tyre and rim (carpaint.ts TYRE_LOOK), else the loose
 * tyre's old one.
 * @param carId the car
 * @returns the face
 */
function wheelGeo(carId: string): WheelGeo {
  const real = TYRE_LOOK[carId];
  // (to the car's own scale - carreal.ts realScale)
  const len = ROSTER.find((row) => row.id === carId)?.len ?? 4;
  return real ? realWheel(real.dia, real.rim, SPRITE_PPM * realScale(carId, len)) : OLD_WHEEL;
}

/**
 * the RIMS screen's picture of the wheel lying loose - where its rim is seen - at the
 * world's pixels, shown big.
 * @param left the column it goes in
 * @param geo the wheel's face
 * @returns the canvas
 */
function wheelPreview(left: HTMLElement, geo: WheelGeo) {
  const holder = addElement(left, 'div', '', 'row');
  holder.style.cssText = 'align-items:center;gap:12px;flex-direction:column';
  const wheel = trackCanvas(document.createElement('canvas'));
  const size = geo === OLD_WHEEL ? 17 : faceSize(geo);
  wheel.width = wheel.height = size;
  wheel.style.cssText = 'width:' + size * 9 + 'px;height:' + size * 9
    + 'px;image-rendering:pixelated;background:#17141b';
  holder.appendChild(wheel);
  addElement(holder, 'div', 'YOUR WHEEL, LYING LOOSE', 'sub');
  return wheel;
}

/**
 * How worn a car's set of tyres is: its most worn tyre, 0 new .. 1 bald.
 * @param menu the menu context
 * @param carId the car
 * @returns the wear
 */
function setWear(menu: Menu, carId: string) {
  const wear = tyreSetOf(menu, carId).wear;
  return wear ? Math.max(...wear) : 0;
}

/**
 * The fitted set's wear in the tyre shop, and the FIT button's words: a worn fitted
 * set can be swapped for a NEW SET.
 * @param menu the menu context
 * @param carId the car
 * @param fitted whether the tyre shown is the one fitted
 * @param info the shop's info panel
 * @param fitButton the FIT button (none in Story: the buy button words itself)
 */
function showSetWear(menu: Menu, carId: string, fitted: boolean, info: HTMLElement,
  fitButton: HTMLButtonElement | null) {
  const worn = setWear(menu, carId);
  if (fitButton) {
    fitButton.innerHTML = !fitted ? 'TRY ✓' : worn > 0.02 ? 'NEW SET ✓' : 'ON THE CAR ✓';
  }
  if (!fitted) return;
  // what the wear costs (physics/tyrewear.ts setHealth): grip lost, the puncture chance
  const health = setHealth(tyreSetOf(menu, carId).wear || [0, 0, 0, 0],
    fittedTyre(ROSTER.find((row) => row.id === carId)!, tyreSetOf(menu, carId).tyre).punct);
  const pct = (share: number) =>
    (share < 0.0005 ? '0' : (share * 100).toFixed(share < 0.1 ? 1 : 0));
  info.innerHTML += `<div class="stats"><span>THIS SET</span>`
    + `<b style="color:${wearColour(worn, COL)}">${Math.round(worn * 100)}% WORN</b>`
    + `<span>GRIP LOST</span><b style="color:${wearColour(worn, COL)}">${pct(health.dryLoss)}% `
    + `DRY · ${pct(health.wetLoss)}% WET</b>`
    + `<span>PUNCTURE RISK</span><b style="color:${wearColour(worn, COL)}">`
    + (health.punctMin > 0 ? `${pct(health.punctMin)}% A MINUTE` : 'NONE (UNDER 70% WORN)')
    + `</b></div>`
    + '<div class="sub" style="text-align:left">Hot tyres (over their window) add to the risk.'
    + '</div>';
}

/**
 * How fast a tyre wears, as the stat row after HEATS UP.
 * @param tyre the tyre shown
 * @returns the row's markup
 */
function wearRow(tyre: Tyre): string {
  const rate = tyre.wearK ?? 1;
  const word = rate < 0.9 ? 'SLOW' : rate > 1.1 ? 'FAST' : 'NORMAL';
  return `<span>WEARS</span><b>${word} (x${rate})</b>${reliabilityRow(tyre)}`;
}

/**
 * One surface's grip bar in the tyre shop: the white line is the car's own stock set, the
 * difference in ember.
 * @param lbl the surface's label
 * @param surf the surface group
 * @param tyre the tyre shown
 * @param stockSet the car's stock set
 * @returns the bar's markup
 */
function tyreBar(lbl: string, surf: string, tyre: Tyre, stockSet: Tyre): string {
  const grip = tyre.grip[surf] / stockSet.grip[surf],
    percent = Math.round((grip - 1) * 100),
    width = Math.max(4, Math.min(100, grip / 1.6 * 100)),
    tone = grip > 1.001 ? MENU_COL.good : grip < 0.999 ? MENU_COL.bad : MENU_COL.dim;
  return `<div style="display:flex;align-items:center;gap:6px;margin:2px 0"><span \
style="width:${MENU_COL.labelW};font-size:${MENU_COL.label}">${lbl}</span>`


        + `<div style="flex:1;height:10px;background:${MENU_COL.well};border:1px solid #000;\
position:relative"><div style="position:absolute;left:62.5%;top:-3px;bottom:-3px;width:2px;\
background:${MENU_COL.fg}"></div><div style="height:100%;width:${width}%;\
background:${tone}"></div></div>`
        + `<span style="width:${MENU_COL.valueW};text-align:right;font-size:${MENU_COL.value};\
color:${percent !== 0 ? MENU_COL.accent : tone}">\
${percent > 0 ? '+' : ''}${percent}%</span></div>`;
}

/**
 * SPUM's PART-WORN entry in the tyre list (Story with ?storymoney): it opens today's 4 used sets.
 * @param menu the menu context
 * @param group the SPUM tyres' row
 * @param carId the model looked at
 */
function addPartWornEntry(menu: Menu, group: HTMLElement, carId: string): void {
  const entry = addButton(menu, group, 'PART-WORN · TODAY', () => showPartWorn(menu, carId,
    () => showTyreShop(menu), () => showGarage(menu)));
  entry.style.cssText = 'min-height:32px;padding:4px 9px;font-size:11px;border-left:5px solid '
    + MENU_COL.gold;
}

/**
 * The price line of the tyre shop: free to try in Test; in Story the set's price (at least the
 * free-fun tyres' £30) and the money in hand.
 * @param tyre the tyre looked at
 * @param save the Story save buying (none: Test)
 * @returns the markup, closing the price's value
 */
function priceRows(tyre: Tyre, save: StorySave | null): string {
  if (save) {
    const quote = setQuote(save, tyre.id);
    const was = quote.percent > 0 ? ` <s>${pounds(quote.list)}</s>` : '';
    const green = quote.percent > 0 ? '</b><span>SPONSORED</span><b style="color:#9fdc8a">'
      + (quote.isFree ? 'FREE SET' : `-${quote.percent}%`) + ' · ' + brandShort(quote.brand) : '';
    return pounds(quote.price) + was + green + '</b><span>MONEY</span><b>' + pounds(save.money);
  }
  return '£' + tyre.price + (tyre.price ? ' · FREE IN TEST' : '');
}

/**
 * The shop's main buttons. Test: TRY (free, fitted as a new set) beside a greyed BUY. Story with
 * ?storymoney: one button that BUYS the set looked at (its words are set as the tyre changes).
 * @param menu the menu context
 * @param row where they go
 * @param shop the shop's state
 * @param shop.carId the model
 * @param shop.save the Story save buying (none: Test)
 * @param shop.pick the tyre looked at
 * @returns the main button
 */
function addFitButtons(menu: Menu, row: HTMLElement,
  shop: { carId: string; save: StorySave | null; pick: () => string }): HTMLButtonElement {
  const { carId, save } = shop;
  if (save) {
    return addButton(menu, row, '', () => {
      if (buyFromShop(save, carId, shop.pick()) === null) return;
      autoSave();
      sfx('upgrade');
      showGarage(menu);
    }, 'go');
  }
  const button = addButton(menu, row, 'TRY ✓', () => {
    menu.profile.tyres = menu.profile.tyres || {};
    menu.profile.tyres[carId] = shop.pick();
    // TYRE WEAR: fitting is a NEW set - the only way to fresh tyres
    menu.profile.tyreWear = menu.profile.tyreWear || {};
    menu.profile.tyreWear[carId] = [0, 0, 0, 0];
    saveProfile(menu.profile);
    showGarage(menu);
  }, 'go');
  addButton(menu, row, 'BUY', () => {}, '', true, 'STORY');
  return button;
}

/**
 * TYRES (user: 4 brands / 15 types, fit by class, prices shown, the effect shown
 * with the stats). FIT saves it to profile.tyres[id].
 * @param menu the menu context
 */
function showTyreShop(menu: Menu) {
  const panel = addPane(menu, true), carId = garageCarId(menu),
    car = ROSTER.find((x) => x.id === carId)!,
    spec: Partial<CarStat> = CAR_STATS[carId] || {};
  let sel = fittedTyre(car, tyreSetOf(menu, carId).tyre).id;
  // (?storymoney in Story: the shop BUYS, no trying; the rack holds the sets used before)
  const save = FIX.storymoney && menu.storyCar ? storyStore().save : null;
  const ownedCar = save ? ownedOfModel(save, carId) : undefined;
  addElement(panel, 'h2', (save ? 'BUY TYRES · ' : 'TYRES · ') + car.name);
  const box = addElement(panel, 'div', '', 'garage'), left = addElement(box, 'div', ''),
    right = addElement(box, 'div', '');
  const btns: Record<string, HTMLButtonElement> = {};
  for (const brand of TYRE_BRANDS) {
    const head = addElement(left, 'div', brand.name + ' <span style="color:' + MENU_COL.dim
      + ';font-size:' + MENU_COL.small + '">'
      + brand.blurb + '</span>');
    head.style.cssText = 'margin:6px 0 4px;font-size:12px;color:' + brand.col;
    const group = addElement(left, 'div', '');
    group.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px';
    if (save && brand.id === 'spum') addPartWornEntry(menu, group, carId);
    for (const tyre of TYRES.filter((x) => x.brand === brand.id)) {
      const fits = tyreFits(tyre, car);
      const tyreBtn = addButton(menu, group, tyre.name, () => {
        sel = tyre.id;
      showTyre();
      }, '', !fits, fits ? '' : 'NO FIT');
      tyreBtn.style.cssText = 'min-height:32px;padding:4px 9px;font-size:11px;border-left:5px \
solid ' + brand.col;
      btns[tyre.id] = tyreBtn;
    }
  }
  const info = addElement(right, 'div', '');
  const fitR = addElement(panel, 'div', '', 'row');
  const fitB = addFitButtons(menu, fitR, { carId, save, pick: () => sel });
  // (Story: BUY and BACK stay in view at the foot of the scrolling pane)
  if (save) fitR.style.cssText = 'position:sticky;bottom:-14px;padding:8px 0 6px;width:100%;'
    + 'box-sizing:border-box;background:rgba(20,22,27,1);z-index:2';
  addButton(menu, save ? fitR : panel, '◀ BACK', () => showGarage(menu));
  const showTyre = () => {
    const tyre = tyreOf(sel), brand = TYRE_BRANDS.find((x) => x.id === tyre.brand)!,
      cur = fittedTyre(car, tyreSetOf(menu, carId).tyre).id === tyre.id;
    for (const [key, tyreBtn] of Object.entries(btns)) tyreBtn.style.outline = key === sel
      ? '3px solid ' + MENU_COL.pick : 'none';
    // against the car's own stock set (the Chevvy's Polyglass, not Pre-Spun)
    const stockSet = fittedTyre(car);
    const bar = (lbl: string, surf: string) => tyreBar(lbl, surf, tyre, stockSet);
    const opt = tyre.opt || [65, 110], heat = (tyre.heatHard || 1) > 1.05 ? 'FAST on tarmac'
      : (tyre.heatHard || 1) < 0.95 ? 'slow' : 'normal';
    const tarmacG = spec.gripG ? (spec.gripG * tyre.grip.tarmac).toFixed(2) + ' G' : '—';
    info.innerHTML = `<div style="font-size:15px;color:${brand.col}">${brand.name} \
· ${tyre.name.toUpperCase()}</div>`
      + `<div class="sub" style="margin:2px 0 6px">${tyre.note || ''}</div>`
      + '<div class="sub" style="font-size:' + MENU_COL.note
        + '">white line = STOCK (' + stockSet.name.toUpperCase()
        + ')</div>'
        + TYRE_SURFS.map(([surf, lbl]) => bar(lbl, surf)).join('')
      + `<div class="stats" style="margin-top:6px"><span>GRIP (TARMAC)</span><b>${tarmacG}</b>\
<span>WORKING HEAT</span><b>${opt[0]}-${opt[1]} C</b>`
      + `<span>HEATS UP</span><b>${heat}</b>${wearRow(tyre)}<span>PRICE</span><b>\
${priceRows(tyre, save)}</b></div>`;
    showSetWear(menu, carId, cur, info, save ? null : fitB);
    if (save && ownedCar) {
      const state = buyState(save, ownedCar, tyre.id);
      fitB.innerHTML = state.words;
      lockButton(fitB, state.locked);
    }
  };
  showTyre();
}
