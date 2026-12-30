// menu/carstletrack.ts - DRIVING THE CARSTLE'S TRACK FROM HOME (?carstle): a row in EVENTS for the
// owner of the Carstle that launches the track they locked in as free laps in the car at home -
// no field, no prize, no rep, no wear and no damage kept (a test drive's rules: nothing it does is
// saved); the pause menu's HOME comes back to the home screen. The lap time is the game's own.
import { hideMenu } from '../menu.ts';
import { carToDrive } from './storyhwrun.ts';
import { homeLineup, storyDress } from './storycars.ts';
import { yardStands } from '../game/hubcars.ts';
import { rowButton } from './storyscreens.ts';
import { homeLevelId } from '../story/homes.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { setOnCar } from '../story/tyrebuy.ts';
import { FIX } from '../core/fixes.ts';
import type { Menu } from '../menu.ts';

/**
 * The EVENTS row of the Carstle's track (only at the Carstle with a track locked in).
 * @param menu the menu context
 * @param panel the EVENTS pane
 */
export function addCarstleTrackRow(menu: Menu, panel: HTMLElement): void {
  const save = storyStore().save;
  if (!FIX.carstle || save?.home !== 'carstle' || !save.carstleTrack) return;
  const car = carToDrive();
  // (?homegarage: your other cars stand on the track where they stand at home, the one you drive gone)
  const lineup = FIX.homegarage ? homeLineup(menu) : null;
  const stands = lineup ? yardStands(lineup.cars, lineup.current) : undefined;
  rowButton(menu, panel, 'THE CARSTLE TRACK', 'FREE LAPS · YOUR LAP TIME ONLY', () => {
    if (!car) return;
    autoSave();
    hideMenu(menu);
    menu.api.launch(homeLevelId('carstle') + '-track', car.carId, { ai: 0, laps: 0, ghost: false,
      levels: car.levels, tyre: setOnCar(car).tyre, testDrive: true, homeStands: stands,
      livery: storyDress(menu, car.carId, car.id) ?? undefined });
  }, 'cat', car ? '' : 'NO CAR AT HOME');
}
