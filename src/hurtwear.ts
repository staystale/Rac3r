// hurtwear.ts - PUTS A KEPT LOOK ON A CAR (?damagelook; story/hurtlook.ts): the damage fields a
// race would have left on it (damage.ts), so the one drawing of a hurt car draws it at home and in
// the garage. Standing damage only: the engine, the air and the parts are still, so nothing smokes,
// leaks, burns or falls off.
import { damageInit, repair } from './damage.ts';
import { hasNoDoor } from './world/debris.ts';
import type { DamageCar } from './damage.ts';
import type { LampSim } from './physics/lampsim.ts';
import type { HurtLook } from './story/hurtlook.ts';

// the parts any car may be asked for that some cars have none of (a made-up look asks by corner)
const OWN_PARTS = ['bumper', 'wing', 'panel'];

/** A car that can wear a look: any car of the game. */
type WearCar = DamageCar & { spec: { id?: string }; lampSim?: LampSim };

// the cars wearing a look now (only those are mended when it comes off)
const WEARING = new WeakSet<object>();

/**
 * The lost parts without those the car never had.
 * @param car the car
 * @param partLost "kind:corner" each, joined by ","
 * @returns the same, fewer
 */
const partsItHas = (car: WearCar, partLost: string): string => partLost.split(',')
  .filter((entry) => {
    const [kind, corner] = entry.split(':');
    return entry && !(OWN_PARTS.includes(kind)
      && hasNoDoor(car as Parameters<typeof hasNoDoor>[0], kind, Number(corner)));
  }).join(',');

/**
 * Makes a car look hurt, or whole again.
 * @param car the car, changed in place
 * @param look the look, or null: a car wearing one is mended (any other is left as it is)
 */
export function wearLook(car: WearCar, look: HurtLook | null): void {
  if (!look) {
    if (!WEARING.delete(car)) return;
    repair(car);
    car.lampSim = undefined;
    return;
  }
  damageInit(car);
  Object.assign(car, { dmg: [...look.dmg], crushL: [...look.crushL], crushS: [...look.crushS],
    roofDmg: look.roofDmg, wheelOff: [...look.wheelOff], suspOff: [...look.suspOff],
    tearSize: [...look.tearSize], tyreP: [...look.tyreP], onRim: [...look.onRim],
    partLost: partsItHas(car, look.partLost), _dsp: null });
  // (its lamps have settled: none flickers as if it had just been hit)
  car.lampSim = { seen: [...look.dmg], until: [0, 0, 0, 0], dead: [...look.lampDead],
    hits: [0, 0, 0, 0], seed: 1 };
  WEARING.add(car);
}
