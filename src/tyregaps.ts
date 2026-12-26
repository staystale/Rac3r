// tyregaps.ts - EIGHT MORE TYRES FOR THE GAPS (?tyregaps; owner 12-26: tyres "can be slightly
// padded out, so there's a bit of choice and preference and price difference"): the offroad cars
// had nothing better than 1.02 on tarmac, wet or dry; race and touring cars had no cheap set
// between the 30-pound standard and 950; a road tyre that grips but wears had no place. Each sits
// on a brand with one or two tyres and has its own character, said in its note. DATA for the one
// tyre table (cars.ts TYRES): nothing else changes; off, the table is as it was. Every number was
// sized against its neighbours by tools/scratch/_tyrevalue.mjs and _tyreladder.mjs.
import type { Tyre } from './cars.ts';
import { punctOfPrice } from './tyres2.ts';

/** A tyre the shop's make function builds. */
interface Maker {
  (tyreId: string, brand: string, name: string, price: number, fits: string[], grips: number[],
    extra?: Partial<Tyre>): Tyre;
}

/** The ids of the gap tyres by what they are for (the shop's classes: tyreuse.ts). */
export const GAP_USE: Record<string, string[]> = {
  dry: ['cp-cruiser', 'hk-suv', 'tm-hwy', 'hk-club', 'yk-club', 'mt-sportsman', 'kd-tarmac'],
  wet: ['wl-clubwet'],
};

// the tread each is drawn with (render/treadlook.ts)
export const GAP_TREAD: Record<string, 'road' | 'slick' | 'wet'> = { 'cp-cruiser': 'road',
  'hk-suv': 'road', 'tm-hwy': 'road', 'hk-club': 'slick', 'yk-club': 'slick',
  'mt-sportsman': 'road', 'kd-tarmac': 'road', 'wl-clubwet': 'wet' };

const RACE = ['single', 'oval', 'gt', 'touring', 'proto', 'hillclimb'];

/**
 * Adds the gap tyres, each with the puncture rule of its price.
 * @param tyres the tyre table (changed in place)
 * @param make the shop's tyre maker
 */
export function addGapTyres(tyres: Tyre[], make: Maker): void {
  // grip x per surface in TYRE_SURFS order: tarmac wet gravel dirt grass mud sand snow ice
  const built = [
    make('cp-cruiser', 'coopa', 'Cruiser H/T', 300, ['offroad'],
      [1.05, 1.05, 1.04, 1.04, 1.05, 0.98, 1.03, 1, 0.97],
      { rims: [15, 20], wearK: 1.1, note: 'a cheap highway tyre for 4x4s: quiet, ordinary' }),
    make('hk-suv', 'hankuk', 'Ventoos SUV', 520, ['offroad'],
      [1.09, 1.08, 1.06, 1.06, 1.07, 1.02, 1.06, 1.03, 0.98],
      { rims: [15, 20], wearK: 0.9, note: 'a good highway tyre for 4x4s: grips and lasts' }),
    make('tm-hwy', 'toyoh', 'Open Land H/T', 700, ['offroad'],
      [1.13, 1.11, 1.08, 1.08, 1.09, 1.05, 1.08, 1.05, 1],
      { rims: [15, 20], wearK: 0.8, note: 'the best highway tyre for 4x4s: still no sports tyre' }),
    make('hk-club', 'hankuk', 'Club Sport', 450, RACE,
      [1.14, 0.86, 0.86, 0.86, 0.83, 0.76, 0.8, 0.72, 0.68],
      { rims: [13, 18], opt: [80, 125], peak: 100, cold: 0.82, wearK: 1.25,
        note: 'a cheap track tyre: grips, wears out' }),
    make('yk-club', 'yokohammer', 'Advan Club', 700, RACE,
      [1.19, 0.88, 0.86, 0.86, 0.83, 0.76, 0.8, 0.72, 0.68],
      { rims: [13, 18], opt: [85, 130], peak: 105, cold: 0.82, wearK: 1,
        note: 'a middle track tyre: a good stint for the money' }),
    make('wl-clubwet', 'wanlee', 'Club Wet', 300, RACE,
      [1, 1.17, 0.95, 0.95, 0.95, 0.92, 0.92, 0.85, 0.8],
      { rims: [13, 18], opt: [40, 80], peak: 60, wearK: 1.5,
        note: 'a cheap wet track tyre: grips, wears fast' }),
    make('mt-sportsman', 'tomson', 'Sportsman Pro', 420, ['road', 'drift'],
      [1.13, 0.8, 0.9, 0.9, 0.88, 0.82, 0.86, 0.78, 0.78],
      { rims: [14, 18], opt: [70, 115], peak: 95, wearK: 1.3,
        note: 'grips on a dry road, wears out, hopeless in the wet' }),
    make('kd-tarmac', 'kender', 'Scramble Tarmac', 400, ['road', 'rally', 'rx'],
      [1.1, 1.02, 1.06, 1.04, 1, 0.98, 0.98, 0.97, 0.95],
      { rims: [13, 17], opt: [50, 100], peak: 75, wearK: 1.4, heatHard: 1.3,
        note: 'a cheap rally tyre for mixed stages: gravel and tarmac' }),
  ];
  for (const tyre of built) tyre.punct = punctOfPrice(tyre.price);
  tyres.push(...built);
}
