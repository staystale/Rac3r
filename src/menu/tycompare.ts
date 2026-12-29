// menu/tycompare.ts - A TYRE SET BESIDE THE ONE ON THE CAR (?tyresimple): the few things that
// matter (dry grip, wet grip, loose ground, how fast it wears, its best heat) as figures, and
// whether each is better or worse than on the car. Pure: no DOM. The figures are the tyre
// screen's own marks (menu/tyrebars.ts widthOf, menu/tyredata.ts gripsNow).
import { tyreOf } from '../cars.ts';
import { gripsNow } from './tyredata.ts';
import { widthOf } from './tyrebars.ts';
import type { TyreEntry } from './tyredata.ts';

/** Better, worse or the same, as the menu colours them. */
export type Tone = 'up' | 'dn' | 'eq';

/** One line of the comparison. */
export interface CompareRow {
  label: string;
  short: string;   // the label for a narrow cell
  car: string;   // the figure on the car now
  here: string;   // the figure of the set looked at
  change: string;   // "+5", "-3" or '' (words and heat have none)
  tone: Tone;
}

// the grip places (cars.ts TYRE_SURFS order) that count as loose ground: gravel to sand
const LOOSE_FROM = 2, LOOSE_TO = 6;

// a wear rate this far under 1 is SLOW and this far over is FAST (menu/tyrebars.ts)
const RATE_BAND = 0.1;

/** @returns SLOW, NORMAL or FAST */
const wearWord = (rate: number): string => (rate < 1 - RATE_BAND ? 'SLOW'
  : rate > 1 + RATE_BAND ? 'FAST' : 'NORMAL');

/** @returns the three marks of a set: dry, wet, loose ground (0 to 100) */
export function marksOf(set: TyreEntry): { dry: number; wet: number; loose: number } {
  const grips = gripsNow(set).map((grip) => Math.round(widthOf(grip)));
  const loose = grips.slice(LOOSE_FROM, LOOSE_TO + 1);
  return { dry: grips[0], wet: grips[1],
    loose: Math.round(loose.reduce((sum, each) => sum + each, 0) / loose.length) };
}

/** @returns a figure row, the tone and the change following the figures */
function figureRow(label: string, short: string, car: number, here: number): CompareRow {
  const gap = here - car;
  return { label, short, car: String(car), here: String(here),
    change: gap === 0 ? '' : (gap > 0 ? '+' : '') + gap,
    tone: gap > 0 ? 'up' : gap < 0 ? 'dn' : 'eq' };
}

/**
 * The comparison of a set with the one on the car.
 * @param here the set looked at
 * @param onCar the set on the car
 * @returns five rows: DRY GRIP, WET GRIP, LOOSE GROUND, WEARS, BEST HEAT
 */
export function compareRows(here: TyreEntry, onCar: TyreEntry): CompareRow[] {
  const mine = marksOf(here), theirs = marksOf(onCar);
  const hereTyre = tyreOf(here.tyre), carTyre = tyreOf(onCar.tyre);
  const hereRate = hereTyre.wearK ?? 1, carRate = carTyre.wearK ?? 1;
  const heat = (opt: number[] | undefined): string => (opt ?? [65, 110]).join('-') + '°';
  return [figureRow('DRY GRIP', 'DRY', theirs.dry, mine.dry),
    figureRow('WET GRIP', 'WET', theirs.wet, mine.wet),
    figureRow('LOOSE GROUND', 'LOOSE', theirs.loose, mine.loose),
    { label: 'WEARS', short: 'WEARS', car: wearWord(carRate), here: wearWord(hereRate),
      change: '',
      tone: wearWord(hereRate) === wearWord(carRate) ? 'eq' : hereRate < carRate ? 'up' : 'dn' },
    { label: 'BEST HEAT', short: 'HEAT', car: heat(carTyre.opt), here: heat(hereTyre.opt),
      change: '', tone: 'eq' }];
}
