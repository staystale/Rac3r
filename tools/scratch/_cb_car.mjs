// _cb_car.mjs (scratch, worker CB): an item's car, as _cb_gap.mjs and _cb_field.mjs build it.
import { makeCar } from '../../src/vehicle.ts';
import { ROSTER, applyTyre, tyreOf } from '../../src/cars.ts';
import { levelMods, rallyLevels, rallyRowOf, rallyBuildSpec, levelsOf } from '../../src/carlevels.ts';
import { planGripOf } from '../../src/racegrip.ts';

/**
 * Builds an item's car.
 * @param {object} item label, id, kind, tyre
 * @returns {object} the car
 */
export function carOf(item) {
  let car;
  if (item.kind === 'R') {
    const key = item.id + '~race';
    if (!ROSTER.find((row) => row.id === key)) ROSTER.push({ ...rallyRowOf(item.id), id: key });
    car = makeCar(key);
  } else car = makeCar(item.id);
  if (item.kind === 'B') {
    const levels = levelsOf(item.id, rallyLevels(item.id));
    Object.assign(car.mods, levelMods(item.id, levels));
    Object.assign(car.spec, rallyBuildSpec(item.id, levels) || {});
  }
  if (item.tyre) {
    applyTyre(car.spec, item.tyre);
    // (game/grid.ts fitRaceTyre: the AI plans for the grip it has)
    if (item.kind === 'B') car.spec.planGrip = planGripOf(car.mods.gripLat || 1, tyreOf(item.tyre));
  }
  return car;
}

