// tyrebalance.ts - THE TYRE BALANCE (?tyrebalance; owner 12-26): a few retunes so the range has
// noticeable steps worth their price. DATA for the one tyre table (cars.ts TYRES): grip, price and
// wear of tyres the game already has; nothing else changes. gt3-slick, btcc-slick and rx-tyre are
// not touched. Off, the table is exactly tyrerange.ts / tyres2.ts as they stand.
import type { Tyre } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { addInterTyres } from './tyreinter.ts';
import { addGapTyres } from './tyregaps.ts';

/** What the balance changes on one tyre: its dry (tarmac) and wet grip, price and wear rate. */
interface Change { tarmac?: number; wet?: number; price?: number; wearK?: number }

// the race slicks spread a little (Hard 1.26 -> 1.25, Medium 1.27 -> 1.28, Soft 1.28 -> 1.31;
// prices and wear as they are, the dry ladder Semi-Slick < Hard < Medium < Soft stays); the top
// road tyre's wet falls to 1.06 (its dry 1.20 stays); Polyglass is cheap, a period look and a
// muscle car's factory set; Radial T/A becomes a real tyre (Pre-Spun beat it); Street Slick grips
// dry; Road Sport 1.10 -> 1.11 and Pilot Rain lasts longer (its step over KUM Wet was too small to
// feel); Gravel Hard is cheaper; the drift tyre lasts when it is slid (its grip is its point)
const CHANGES: Record<string, Change> = {
  'p-hard': { tarmac: 1.25 },
  'p-medium': { tarmac: 1.28 },
  'p-soft': { tarmac: 1.31 },
  'ms-sporty': { wet: 1.06 },
  'road-sport': { tarmac: 1.11 },
  'ms-rain': { wearK: 0.75 },
  'polyglass': { price: 60 },
  'radial-ta': { tarmac: 1.04, wet: 0.96, wearK: 0.8 },
  'et-street': { tarmac: 1.18, wearK: 1.5 },
  'gravel-hard': { price: 600 },
  'drift': { price: 300, wearK: 0.6 },
};

/**
 * Applies the balance to the tyre table.
 * @param tyres the tyre table, changed in place
 */
export function applyTyreBalance(tyres: Tyre[]): void {
  for (const tyre of tyres) {
    const change = CHANGES[tyre.id];
    if (!change) continue;
    if (change.tarmac !== undefined) tyre.grip.tarmac = change.tarmac;
    if (change.wet !== undefined) tyre.grip.wet = change.wet;
    if (change.price !== undefined) tyre.price = change.price;
    if (change.wearK !== undefined) tyre.wearK = change.wearK;
  }
}

/**
 * The tyre table's switched changes, in order: the intermediates (?intertyres), the gap tyres
 * (?tyregaps), then the balance
 * (?tyrebalance; it is applied over the whole table).
 * @param tyres the tyre table, changed in place
 * @param make the shop's tyre maker
 */
export function applyTyreSwitches(tyres: Tyre[], make: Parameters<typeof addInterTyres>[1]): void {
  if (FIX.intertyres) addInterTyres(tyres, make);
  if (FIX.tyregaps) addGapTyres(tyres, make);
  if (FIX.tyrebalance) applyTyreBalance(tyres);
}
