// story/tyrefit.ts - DOES A SHOP TYRE FIT (?tyrewarehouse): a tyre that fits the car looked at is
// bought as ever; one that does not fit it but fits another car you own is bought for the rack
// (after a question); one that fits none of your cars is not sold to you. No DOM: node tests it
// (tools/warehousecheck.mjs).
import { ROSTER, tyreFits, tyreOf } from '../cars.ts';
import { ownedModels } from './save.ts';
import type { StorySave } from './save.ts';

/** How a tyre stands with your cars. */
export interface FitInfo {
  kind: 'fits' | 'other' | 'none';
  /** the model of another car you own that takes it (kind 'other') */
  otherCar?: string;
}

/**
 * How a tyre fits the car looked at and the others you own.
 * @param save the Story save
 * @param carId the model looked at
 * @param tyreId the tyre
 * @returns fits (the car looked at), other (another car of yours; the first in your list) or none
 */
export function fitInfo(save: StorySave, carId: string, tyreId: string): FitInfo {
  const tyre = tyreOf(tyreId);
  const takes = (model: string): boolean => {
    const row = ROSTER.find((each) => each.id === model);
    return !!row && tyreFits(tyre, row);
  };
  if (takes(carId)) return { kind: 'fits' };
  const otherCar = ownedModels(save).find((model) => model !== carId && takes(model));
  return otherCar ? { kind: 'other', otherCar } : { kind: 'none' };
}
