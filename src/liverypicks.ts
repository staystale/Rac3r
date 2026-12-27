// liverypicks.ts - WHAT A CAR'S LIVERY IS MADE OF: the colours of the paint shop and the rims
// screen (menu/garage.ts), and the spots of the sticker editor (menu/stickershop.ts). The rivals'
// cars (rivallooks.ts) are made of the same picks, so the player can wear what a rival wears.
import { PALETTE } from './cars.ts';
import { RIM_FINISH } from './carpaint.ts';
import { PROFILES } from './render/carprofile.ts';
import { SPOKES } from './render/wheelface.ts';
import { STICKER_SPOTS } from './stickers.ts';

/** Every part's colours: the palette, then chrome and gold. */
export const PAINT_PICKS = [...PALETTE, RIM_FINISH.chrome, RIM_FINISH.gold];
/** The rims' colours: the same, and '' for STOCK (the car's own). */
export const RIM_PICKS = [...PAINT_PICKS, ''];
/** The rims' patterns: '' for STEEL, then the spokes. */
export const SPOKE_PICKS = ['', ...SPOKES];

/**
 * The sticker spots a car has: an open-wheeler has no windscreen.
 * @param carId the car's roster id
 * @returns the spots, in the editor's order
 */
export const spotsOnCar = (carId: string): typeof STICKER_SPOTS =>
  STICKER_SPOTS.filter((spot) => spot.id !== 'windscreen' || !PROFILES[carId]?.open);
