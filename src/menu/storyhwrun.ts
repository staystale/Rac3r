// menu/storyhwrun.ts - THE HIGHWAY RUN OFFER (?storymoney; story/highwayrun.ts): the card in EVENTS
// that is always there, and the pre-run panel: today's version (name and mood, length, traffic,
// litter, time of day, the pay) and START RUN, which launches the run in YOUR OWNED CAR - its
// levels, its fitted tyre set and that set's wear, its paint. No entry fee; the pay is shown before
// you go; resets are free (every Story event: only damage costs).
import { addButton, addElement } from './widgets.ts';
import { hideMenu } from '../menu.ts';
import { homeCar } from './storycars.ts';
import { pane, rowButton } from './storyscreens.ts';
import { pounds } from './storystrip.ts';
import { MENU_COL } from './palette.ts';
import { storyStore } from '../story/store.ts';
import { storyLivery } from '../story/stickerdeals.ts';
import { storyDay } from '../story/storyday.ts';
import { clockNow } from '../story/hwclock.ts';
import { hourText } from '../world/clock.ts';
import { litterWords, offerNow, trafficWords } from '../story/highwayrun.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { isLocked } from '../story/runcosts.ts';
import { FIX } from '../core/fixes.ts';
import { ROSTER } from '../cars.ts';
import { HW_ROADS, HW_SCENERY } from '../highway/presets.ts';
import type { Menu } from '../menu.ts';
import type { HighwayVersion } from '../story/highwayrun.ts';
import type { OwnedCar } from '../story/save.ts';

// the endless highway's level id
const HIGHWAY_LEVEL = 'highway';

/** @returns the run on offer now, or null (no save) */
function offer(): HighwayVersion | null {
  const save = storyStore().save;
  return save ? offerNow(storyDay(), save, clockNow()) : null;
}

/** @returns the car you would drive: the one at home, as you own it */
function carToDrive(): OwnedCar | undefined {
  const save = storyStore().save, model = homeCar();
  return save && model ? ownedOfModel(save, model) : undefined;
}

/**
 * The HIGHWAY RUN card in EVENTS: today's version, its length and its pay; locked with the
 * reason until you hold the driving licence and own a car.
 * @param menu the menu context
 * @param panel the EVENTS pane
 * @param back EVENTS again (where the pre-run panel's BACK goes)
 */
export function addHighwayCard(menu: Menu, panel: HTMLElement, back: () => void): void {
  const version = offer(), save = storyStore().save;
  const hasLicence = !!save?.licences.includes('driving');
  const reason = !hasLicence ? 'NEEDS LICENCE' : !carToDrive() ? 'NEEDS A CAR'
    : FIX.storycosts && isLocked(carToDrive()) ? 'CAR DAMAGED' : '';
  const note = version && hasLicence ? version.name + ' · ' + version.km + ' KM · '
    + pounds(version.pay) : 'SOLO · NO ENTRY FEE · ALWAYS PAYS';
  rowButton(menu, panel, 'HIGHWAY RUN', note, () => showHighwayRun(menu, back), 'cat go', reason);
}

/**
 * One line of the pre-run panel: a name and its value.
 * @param box the list
 * @param name the left words
 * @param value the right words
 */
function addFact(box: HTMLElement, name: string, value: string): void {
  const row = addElement(box, 'div', '', 'prow');
  addElement(row, 'div', name).style.cssText = 'flex:1;font-size:12px';
  addElement(row, 'div', value).style.cssText = 'font-size:12px;color:' + MENU_COL.good;
}

/**
 * Launches the run in the owned car.
 * @param menu the menu context
 * @param version the run
 * @param car the owned car
 */
function startRun(menu: Menu, version: HighwayVersion, car: OwnedCar): void {
  hideMenu(menu);
  menu.api.launch(HIGHWAY_LEVEL, car.carId, { road: version.road, scenery: version.scenery, ai: 0,
    traffic: version.traffic, litter: version.litter, finish: version.finishCode,
    time: version.isFirst ? version.hour : null, levels: car.levels, tyre: setOnCar(car).tyre,
    livery: storyLivery((menu.profile.livery || {})[car.carId], storyStore().save) ?? undefined,
    story: { carUid: car.id, version } });
}

/**
 * The pre-run panel: what the run is, what it pays, and START RUN.
 * @param menu the menu context
 * @param back EVENTS again
 */
export function showHighwayRun(menu: Menu, back: () => void): void {
  const panel = pane(menu), version = offer(), car = carToDrive();
  addElement(panel, 'h2', 'HIGHWAY RUN');
  if (version && car && FIX.storycosts && isLocked(car)) {
    addElement(panel, 'h2', 'HIGHWAY RUN');
    addElement(panel, 'div',
      'THIS CAR OWES REPAIRS: REPAIR IT IN THE GARAGE, OR PICK ANOTHER CAR', 'sub');
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  if (!version || !car) {
    addElement(panel, 'div', 'YOU NEED A CAR AND YOUR DRIVING LICENCE', 'sub');
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  addElement(panel, 'div', version.name + ' · ' + version.mood, 'sub');
  const box = addElement(panel, 'div', '', 'picker');
  const row = ROSTER.find((each) => each.id === car.carId);
  addFact(box, 'CAR', row ? row.name : car.carId);
  addFact(box, 'LENGTH', version.km + ' KM');
  addFact(box, 'ROAD', (HW_ROADS[version.road]?.name ?? version.road) + ' · '
    + (HW_SCENERY[version.scenery]?.name ?? version.scenery));
  addFact(box, 'TRAFFIC', trafficWords(version.traffic));
  addFact(box, 'LITTER', litterWords(version.litter));
  addFact(box, 'TIME OF DAY', (version.isNight ? 'NIGHT ' : 'DAY ') + hourText(version.hour));
  addFact(box, 'PAYS WHEN YOU FINISH', pounds(version.pay));
  addFact(box, 'REP FOR A FINISH', '+' + version.rep);
  addElement(panel, 'div', 'NO ENTRY FEE. ' + (version.isFirst ? 'JUST SURVIVE. ' : '')
    + (FIX.storycosts ? 'RESETS ARE FREE; DAMAGE AND FINES COST, SHOWN ON THE RESULTS. BUSTED: THE'
      + ' RUN ENDS UNPAID. YOUR TYRES KEEP THEIR WEAR.'
      : 'RESETS ARE FREE. CRASH OUT OR GIVE UP: NO PAY, NO COST. YOUR TYRES KEEP THEIR WEAR.'),
  'sub');
  addButton(menu, panel, 'START RUN ▶', () => startRun(menu, version, car), 'go');
  addButton(menu, panel, '◀ BACK', back);
}
