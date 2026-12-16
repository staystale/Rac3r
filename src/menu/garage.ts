import { wearColour, setHealth } from '../physics/tyrewear.ts';
import { paintLockReason } from './paintlock.ts';
import { COL } from '../world/colours.ts';
import {
  ROSTER, CLASSES, classOf, PALETTE, TYRES, TYRE_BRANDS, TYRE_SURFS, tyreOf, tyreFits,
  fittedTyre, stockPaint,
} from '../cars.ts';
import { RIM_FINISH, rimColour, TYRE_LOOK } from '../carpaint.ts';
import {
  drawWheelFace, SPOKES, STOCK_RIM, OLD_WHEEL, realWheel, faceSize, type WheelGeo,
} from '../render/wheelface.ts';
import { SPRITE_PPM } from '../render/shared.ts';
import { realScale } from '../carreal.ts';
import { CAR_STATS } from '../carstats.ts';
import type { CarStat } from '../ai/types.ts';
import type { Livery } from './profile.ts';
import type { RosterRow, Tyre } from '../cars.ts';
import { saveProfile } from './profile.ts';
import { addPane, addButton, addElement, drawLift, addStepRow, lockButton } from './widgets.ts';
import { showMainMenu } from './tracks.ts';
import type { Menu } from '../menu.ts';
import { MENU_COL } from './palette.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import { TRAILER_CHOICES, isTractorId } from '../physics/trailer.ts';
import { showUpgrades } from './upgrades.ts';
import { addStatSections } from './statsections.ts';
import {
  pickerFamily, familyTypes, typeText, carNameAt, listingsOf, seriesOf, buildNameOf,
  classLabel as seriesLabel,
} from '../carclass.ts';
import { levelsOf, rallyLevels, STAT_NAMES } from '../carlevels.ts';
import { sfx } from '../audiosfx.ts';
import { FIX } from '../core/fixes.ts';
import { raceTyreOf } from '../racegrip.ts';


/** A picker entry: a car, and whether it is listed as its race build (?buildlist). */
interface PickEntry { car: RosterRow; build: boolean }

/**
 * Whether a road version's saved levels are its race levels or better (?buildlist): a build the
 * player upgraded further is still its build (upgrades are never locked).
 * @param profile the profile (its test-garage levels)
 * @param carId the car
 * @returns true at race levels or above
 */
function atRaceLevels(profile: Menu['profile'], carId: string): boolean {
  const race = rallyLevels(carId), saved = levelsOf(carId, (profile.levels || {})[carId]);
  return !!race && !!saved && STAT_NAMES.every((stat) => saved[stat] >= race[stat]);
}

/**
 * ?buildlist: the Test-mode garage fixes a car's spec by the list it is picked from - a road
 * version at its race levels as a series' build, at stock anywhere else.
 * @param profile the profile (its test-garage levels)
 * @param carId the road version
 * @param asBuild whether it is picked as its race build
 */
function setSpec(profile: Menu['profile'], carId: string, asBuild: boolean): void {
  const race = rallyLevels(carId);
  if (!race) return;
  // (?racegrip: a build picked from its series comes on its race tyre, free in Test mode; leaving
  // the series puts the road tyre back)
  const tyres = seriesTyres(profile.tyres, carId, asBuild);
  if (tyres) profile.tyres = tyres;
  if (atRaceLevels(profile, carId) === asBuild) {
    if (tyres) saveProfile(profile);
    return;
  }
  const levels = { ...(profile.levels || {}) };
  if (asBuild) levels[carId] = { ...race };
  else delete levels[carId];
  profile.levels = levels;
  saveProfile(profile);
}

/**
 * ?racegrip: a car's fitted tyres once it is picked as its series' build (its series tyre, unless
 * one is fitted) or as a road car (the series tyre taken off).
 * @param tyres the profile's fitted tyres by car
 * @param carId the road version
 * @param asBuild whether it is picked as its race build
 * @returns the new tyres, or null when nothing changes (also with the switch off)
 */
function seriesTyres(tyres: Menu['profile']['tyres'], carId: string, asBuild: boolean) {
  const tyreId = raceTyreOf(carId), fitted = (tyres || {})[carId];
  if (!tyreId) return null;
  if (asBuild && !fitted) return { ...tyres, [carId]: tyreId };
  if (asBuild || fitted !== tyreId) return null;
  const rest = { ...tyres };
  delete rest[carId];
  return rest;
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
  const owned = () => ROSTER.filter((car) => menu.profile.unlocked.includes(car.id));
  const cur = () => ROSTER.find((car) => car.id === pickCar.get())!;
  // (?buildlist: an entry is a car, or a road version as its race build in its series' list)
  let asBuild = FIX.buildlist && atRaceLevels(menu.profile, pickCar.get());
  const startSeries = asBuild ? seriesOf(pickCar.get()) : undefined;
  let filterClass = startSeries ? startSeries.family : pickerFamily(cur()),
    filterSub = startSeries ? seriesLabel(startSeries) : 'ALL';
  const entries = () => owned().flatMap((car) => listingsOf(car, filterClass, filterSub)
    .map((build) => ({ car, build })));
  const here = (entry: PickEntry) => entry.car.id === pickCar.get() && entry.build === asBuild;
  const choose = (entry: PickEntry) => {
    pickCar.set(entry.car.id);
    asBuild = entry.build;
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
  const paint = () => {
    const car = cur(), list = entries(), total = list.length, index = list.findIndex(here) + 1;
    classLabel.textContent = filterClass === 'ALL' ? 'ALL' : classOf(filterClass)!.name;
    subLabel.textContent = filterSub === 'ALL' ? 'ALL' : typeText(filterSub);
    // (a road version in its rally class shows its spec tag; with ?buildlist a build shows its
    // race name at its race levels, any other entry of a road version at its stock)
    if (FIX.buildlist) setSpec(menu.profile, car.id, asBuild);
    const name = (asBuild ? buildNameOf(car.id) : null)
      ?? carNameAt(car, levelsOf(car.id, (menu.profile.levels || {})[car.id]));
    lbl.innerHTML = name + `<span>${index} / ${total}</span>`;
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
    const reason = paintLockReason(carId, (menu.profile.levels || {})[carId], isRims);
    lockButton(button, !!reason);
    button.innerHTML = label + (reason ? `<span class="tag">${reason}</span>` : '');
  };
}

/**
 * The garage's UPGRADES button: the car's levels, stat by stat (menu/upgrades.ts).
 * @param menu the menu context
 * @param buttonRow the garage's row of buttons
 */
function addUpgradesButton(menu: Menu, buttonRow: HTMLElement) {
  addButton(menu, buttonRow, 'UPGRADES',
    () => showUpgrades(menu, garageCarId(menu), () => showGarage(menu)));
}

/**
 * The agreed garage's stat sections (menu/statsections.ts).
 * @param menu the menu context
 * @param parent the stats' place
 * @param carId the car shown
 * @param repaint redraws them
 */
function addGarageSections(menu: Menu, parent: HTMLElement, carId: string, repaint: () => void) {
  addStatSections(menu, parent, carId, { open: (stat) => showUpgrades(menu, carId,
    () => showGarage(menu), stat), openTyres: () => showTyreShop(menu), repaint });
}

/** Which car a picker moves: get the id, set a new one. */
interface CarSlot { get: () => string; set: (carId: string) => void }
/**
 * The car the garage shows: the one being looked at (not yours until SELECT).
 * @param menu the menu context
 * @returns the car id
 */
const garageCarId = (menu: Menu) => (menu.garage ? menu.garage.viewing : menu.profile.active);

/**
 * GARAGE (spec §3; user chose: the TOP-DOWN car on a workshop LIFT). Browse owned cars, measured
 * stats.
 * @param menu the menu context
 */
export function showGarage(menu: Menu, back?: () => void) {
  // THE TEST GARAGE (passed 11-03): opened from test setup it shows your car, and goes back there
  if (back || !menu.garage) {
    menu.garage = { viewing: menu.profile.active, back: back || (() => showMainMenu(menu)) };
  }
  const session = menu.garage;
  const panel = addPane(menu, true);
  addElement(panel, 'h2', 'GARAGE');
  addElement(panel, 'div', 'TEST GARAGE · free to try', 'sub');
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
    drawLift(lift, menu.api.carSprite(car.id, (menu.profile.livery || {})[car.id]));
    addGarageSections(menu, stats, car.id, showStats);
  };
  const buttonRow = addElement(panel, 'div', '', 'row');
  const showPaintLock = addPaintButton(menu, buttonRow);
  addButton(menu, buttonRow, 'TYRES', () => showTyreShop(menu));
  // (the rims beside the tyres - owner 11-07: "rims should be a choice next to tyres")
  const showRimsLock = addPaintButton(menu, buttonRow, true);
  addButton(menu, buttonRow, 'BUY CARS', () => {}, '', true, 'SOON');
  addUpgradesButton(menu, buttonRow);
  const showTrailer = addTrailerRow(menu, panel);
  // SELECT locks the car in as yours (owner 11-03); browsing alone changes nothing
  const row = addElement(panel, 'div', '', 'row');
  const select = addButton(menu, row, 'SELECT ✓', () => {
    // (SELECTED on your own car confirms it and goes back too - not a dead end)
    menu.profile.active = session.viewing;
    saveProfile(menu.profile);
    session.back();
  });
  addButton(menu, row, '◀ BACK', () => session.back());
  const showSelect = () => {
    const yours = session.viewing === menu.profile.active;
    select.textContent = yours ? 'SELECTED ✓' : 'SELECT ✓';
    select.className = yours ? 'on' : 'go';
  };
  showCarPicker(menu, pick, (car) => {
    showStats();
    showSelect();
    showTrailer();
    showPaintLock();
    showRimsLock();
    return car;
  }, {
    get: () => session.viewing, set: (carId) => { session.viewing = carId; } });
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
// CHROME and GOLD on the line below the palette for every part (owner 11-07: "can chrome
// and gold be for every colour body second n 3rd too"), the rims also STOCK (the car's own)
const PAINT_PICKS = [...PALETTE, RIM_FINISH.chrome, RIM_FINISH.gold];
const RIM_PICKS = [...PAINT_PICKS, ''];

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
  const cur: ShopLivery = { ...stockLivery, ...((menu.profile.livery || {})[carId] || {}) };
  addElement(panel, 'h2', (rimsMode ? 'RIMS · ' : 'PAINT · ') + car.name);
  const box = addElement(panel, 'div', '', 'garage'), left = addElement(box, 'div', ''),
    right = addElement(box, 'div', '');
  const lift = rimsMode ? null : trackCanvas(document.createElement('canvas'));
  if (lift) {
    lift.className = 'lift';
    lift.width = 360;
    lift.height = 150;
    left.appendChild(lift);
  }
  const rows: [keyof ShopLivery, HTMLButtonElement[]][] = [];
  const geo = wheelGeo(carId), wheel = rimsMode ? wheelPreview(left, geo) : null;
  const showLivery = () => {
    if (lift) drawLift(lift, menu.api.carSprite(carId, FIX.racenum ? { ...cur, num: 0 } : cur));
    if (wheel) {
      const wctx = wheel.getContext('2d')!;
      wctx.clearRect(0, 0, wheel.width, wheel.height);
      drawWheelFace(wctx, wheel.width, rimColour(cur.rims) || stock.rim || STOCK_RIM, cur.spokes,
        geo);
    }
    if (numL) numL.textContent = cur.num ? '#' + cur.num : 'NO NUMBER';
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
  const numL = rimsMode || FIX.racenum ? null : numberRow(menu, left, cur, () => showLivery());
  const buttonRow = addElement(panel, 'div', '', 'row');
  addButton(menu, buttonRow, 'STOCK', () => {
    Object.assign(cur, rimsMode ? { rims: '', spokes: '' } : { ...stockLivery, rims: cur.rims,
      spokes: cur.spokes });
    showLivery();
  });
  addButton(menu, buttonRow, 'TRY ✓', () => {
    menu.profile.livery = menu.profile.livery || {};
    menu.profile.livery[carId] = { ...cur };
    saveProfile(menu.profile);
    showGarage(menu);
  }, 'go');
  // BUY (keeps it for story) comes with story mode's money - shown, greyed
  addButton(menu, buttonRow, 'BUY', () => {}, '', true, 'STORY');
  addButton(menu, panel, '◀ BACK', () => showGarage(menu));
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
  return ['', ...SPOKES].map((choice) => {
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
 * The paint shop's race NUMBER row: -10, -, the number, +, +10.
 * @param menu the menu context
 * @param left the column it goes in
 * @param cur the working livery
 * @param changed called after each change
 * @returns the number's label
 */
function numberRow(menu: Menu, left: HTMLElement, cur: { num: number }, changed: () => void) {
  const numRow = addElement(left, 'div', '', 'row');
  numRow.style.marginTop = '8px';
  const step = (change: number) => () => {
    cur.num = Math.max(0, Math.min(99, cur.num + change));
    changed();
  };
  addButton(menu, numRow, '−10', step(-10));
  addButton(menu, numRow, '−', step(-1));
  const numL = addElement(numRow, 'div', '');
  numL.style.cssText = 'flex:1;display:flex;align-items:center;justify-content:center;\
font-size:15px';
  addButton(menu, numRow, '+', step(1));
  addButton(menu, numRow, '+10', step(10));
  return numL;
}

/**
 * How worn a car's set of tyres is: its most worn tyre, 0 new .. 1 bald.
 * @param menu the menu context
 * @param carId the car
 * @returns the wear
 */
function setWear(menu: Menu, carId: string) {
  const wear = (menu.profile.tyreWear || {})[carId];
  return wear ? Math.max(...wear) : 0;
}

/**
 * The fitted set's wear in the tyre shop, and the FIT button's words: a worn fitted
 * set can be swapped for a NEW SET.
 * @param menu the menu context
 * @param carId the car
 * @param fitted whether the tyre shown is the one fitted
 * @param info the shop's info panel
 * @param fitButton the FIT button
 */
function showSetWear(menu: Menu, carId: string, fitted: boolean, info: HTMLElement,
  fitButton: HTMLButtonElement) {
  const worn = setWear(menu, carId);
  fitButton.innerHTML = !fitted ? 'TRY ✓' : worn > 0.02 ? 'NEW SET ✓' : 'ON THE CAR ✓';
  if (!fitted) return;
  // what the wear costs (physics/tyrewear.ts setHealth): grip lost, the puncture chance
  const health = setHealth((menu.profile.tyreWear || {})[carId] || [0, 0, 0, 0]);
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
 * ?tyrerange: how fast a tyre wears, as the stat row after HEATS UP (none with the switch off).
 * @param tyre the tyre shown
 * @returns the row's markup
 */
function wearRow(tyre: Tyre): string {
  if (!FIX.tyrerange) return '';
  const rate = tyre.wearK ?? 1;
  const word = rate < 0.9 ? 'SLOW' : rate > 1.1 ? 'FAST' : 'NORMAL';
  return `<span>WEARS</span><b>${word} (x${rate})</b>`;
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
 * TYRES (user: 4 brands / 15 types, fit by class, prices shown, the effect shown
 * with the stats). FIT saves it to profile.tyres[id].
 * @param menu the menu context
 */
function showTyreShop(menu: Menu) {
  const panel = addPane(menu, true), carId = garageCarId(menu),
    car = ROSTER.find((x) => x.id === carId)!,
    spec: Partial<CarStat> = CAR_STATS[carId] || {};
  let sel = fittedTyre(car, (menu.profile.tyres || {})[carId]).id;
  addElement(panel, 'h2', 'TYRES · ' + car.name);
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
  const fitB = addButton(menu, fitR, 'TRY ✓', () => {
    menu.profile.tyres = menu.profile.tyres || {};
    menu.profile.tyres[carId] = sel;
    // TYRE WEAR: fitting is a NEW set - the only way to fresh tyres
    menu.profile.tyreWear = menu.profile.tyreWear || {};
    menu.profile.tyreWear[carId] = [0, 0, 0, 0];
    saveProfile(menu.profile);
    showGarage(menu);
  }, 'go');
  // BUY (keeps it for story) comes with story mode's money - shown, greyed
  addButton(menu, fitR, 'BUY', () => {}, '', true, 'STORY');
  addButton(menu, panel, '◀ BACK', () => showGarage(menu));
  const showTyre = () => {
    const tyre = tyreOf(sel), brand = TYRE_BRANDS.find((x) => x.id === tyre.brand)!,
      cur = fittedTyre(car, (menu.profile.tyres || {})[carId]).id === tyre.id;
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
£${tyre.price}${tyre.price ? ' · FREE IN TEST' : ''}</b></div>`;
    showSetWear(menu, carId, cur, info, fitB);
  };
  showTyre();
}
