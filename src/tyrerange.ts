// tyrerange.ts - THE TYRE RANGE (?tyrerange): tiers with a price that tracks the result, five new
// brands with ten new tyres, a per-tyre WEAR RATE (Tyre.wearK: x on the one wear rate in
// physics/tyrewear.ts, better ranges a little longer-lasting) and a small cost for the stock
// refit in Story. It is DATA for the one tyre system (cars.ts TYRES, the shop, the wear model):
// nothing here is a second system. Brands are the parody names (NOTES register: Michelin =
// MISHLIN, Yokohama = YOKOHAMMER, Hankook = HANKUK, Cooper = COOPA, Wanli = WANLEE).
// Every number is an estimate, kept only where tools/scratch/dw-ladder.mjs measured it.
// Pilot Sporty's tarmac and wet were raised (1.18/1.10 -> 1.20/1.12; owner 12-16: the clear top
// road tyre). The Semi-Slick's dry tarmac 1.18 -> 1.24 so a track-day tyre beats any road tyre on
// a dry circuit (owner 12-16); its wet, wear and price stay.
// The Pirrelly Hard 1.19 -> 1.26 and Medium 1.22 -> 1.27 keep the dry ladder Semi-Slick < Hard <
// Medium < Soft (1.28): full race slicks beat a semi-slick (owner 12-16).
import type { Tyre } from './cars.ts';

/** A shop brand header. */
interface Brand { id: string; name: string; col: string; blurb: string }
/** What the range changes on a tyre the game already has. */
interface Retune { price?: number; wearK?: number; tarmac?: number }
/** A tyre the shop's make function builds. */
interface Maker {
  (tyreId: string, brand: string, name: string, price: number, fits: string[], grips: number[],
    extra?: Partial<Tyre>): Tyre;
}

/** The five new brands, after the old eight in the shop. */
export const RANGE_BRANDS: Brand[] = [
  { id: 'wanlee', name: 'WANLEE', col: '#a8b86a', blurb: 'budget' },
  { id: 'coopa', name: 'COOPA', col: '#c98a4b', blurb: 'all-terrain' },
  { id: 'hankuk', name: 'HANKUK', col: '#4fb98a', blurb: 'road + winter' },
  { id: 'yokohammer', name: 'YOKOHAMMER', col: '#e0507a', blurb: 'sport' },
  { id: 'mishlin', name: 'MISHLIN', col: '#b36bd6', blurb: 'premium road' },
];

// the stock set's refit in Story, in the game's money (the other prices' scale: All-Season 320)
const STOCK_REFIT_PRICE = 30;

// the tyres the game already has: prices stepped up with their tier, wear rate by tier (budget
// fast, premium slow, track soft fast), Tarmac Rally's peak a little higher
const RETUNE: Record<string, Retune> = {
  'pre-spun': { price: STOCK_REFIT_PRICE },
  'all-season': { wearK: 1.3 },
  'semi-slick': { price: 950, wearK: 1.2, tarmac: 1.24 },
  'road-sport': { price: 540 },
  'tarmac-rally': { price: 800, tarmac: 1.16, wearK: 0.85 },
  'gravel': { price: 650 },
  'soft-gravel': { price: 740 },
  'studded': { price: 700 },
  'p-soft': { price: 1500, wearK: 1.5 },
  'p-medium': { price: 1300, wearK: 1.1, tarmac: 1.27 },
  'p-wet': { price: 1150 },
};

const ROAD_RALLY_FITS = ['road', 'rally', 'rx', 'drift'];
const LOOSE_FITS = ['road', 'rally', 'rx', 'offroad'];

/**
 * Retunes the tyres already in the table (price, wear rate, Tarmac Rally's peak).
 * @param tyres the tyre table, changed in place
 */
function retune(tyres: Tyre[]): void {
  for (const tyre of tyres) {
    const change = RETUNE[tyre.id];
    if (!change) continue;
    if (change.price !== undefined) tyre.price = change.price;
    if (change.wearK !== undefined) tyre.wearK = change.wearK;
    if (change.tarmac !== undefined) tyre.grip.tarmac = change.tarmac;
  }
}

/**
 * The ten new tyres. Grip x per surface in TYRE_SURFS order: tarmac wet gravel dirt grass mud sand
 * snow ice; the grass, mud and sand numbers follow each tyre's dirt as the neighbours' do.
 * @param make the shop's tyre maker (cars.ts makeTyre)
 * @param pirrellyFits the classes Pirrelly's track tyres fit
 * @returns the new tyres
 */
function newTyres(make: Maker, pirrellyFits: string[]): Tyre[] {
  return [
    make('wl-thrifty', 'wanlee', 'Thrifty', 140, ['road', 'rally', 'rx', 'drift'],
      [1.02, 1.03, 1.02, 1.02, 1.02, 1.01, 1.02, 1.03, 1.02],
      { rims: [10, 19], wearK: 1.5, note: 'cheap and cheerful: wears fast' }),
    make('wl-thrifty-wet', 'wanlee', 'Thrifty Wet', 260, ['road', 'rally', 'rx', 'drift'],
      [0.98, 1.14, 0.98, 1, 0.99, 0.98, 0.98, 1, 0.98],
      { rims: [10, 18], wearK: 1.4, note: 'cheap wet-weather tread' }),
    make('cp-backroad', 'coopa', 'Backroad A/T', 300, LOOSE_FITS,
      [0.97, 0.98, 1.08, 1.08, 1.1, 1.15, 1.1, 1.04, 1],
      { rims: [15, 18], ploughK: 0.85, wearK: 1.3, note: 'budget all-terrain: mud and gravel' }),
    make('hk-ventoos', 'hankuk', 'Ventoos Road', 420, ROAD_RALLY_FITS,
      [1.08, 1.06, 0.98, 0.98, 0.97, 0.93, 0.95, 0.92, 0.92],
      { rims: [15, 20], opt: [70, 115], peak: 95, note: 'a good road tyre for the money' }),
    make('hk-ichill', 'hankuk', 'Winter i-Chill', 480, ROAD_RALLY_FITS,
      [0.93, 0.98, 1.04, 1.04, 1.02, 0.98, 1, 1.32, 1.5],
      { rims: [13, 18], heatHard: 1.2, note: 'winter tyre: snow and ice, soft on tarmac' }),
    make('yk-asport', 'yokohammer', 'A-Sport', 640, ROAD_RALLY_FITS,
      [1.13, 1.08, 0.98, 0.98, 0.97, 0.93, 0.95, 0.92, 0.92],
      { rims: [15, 20], wearK: 0.95, note: 'sport road tyre: grip and wet manners' }),
    make('ms-sporty', 'mishlin', 'Pilot Sporty', 980, ROAD_RALLY_FITS,
      [1.20, 1.12, 0.98, 0.98, 0.97, 0.93, 0.95, 0.92, 0.92],
      { rims: [15, 20], opt: [70, 115], peak: 95, cold: 0.88, wearK: 0.8,
        note: 'the best road tyre: grips, lasts, warms quickly' }),
    make('ms-rain', 'mishlin', 'Pilot Rain', 780, ROAD_RALLY_FITS,
      [1, 1.3, 0.98, 1, 1, 1, 0.98, 1.02, 0.98],
      { rims: [15, 20], opt: [40, 85], peak: 60, wearK: 0.85,
        note: 'rain tyre: dies on a dry road' }),
    make('p-hard', 'pirrelly', 'Hard', 1000, pirrellyFits,
      [1.26, 0.86, 0.86, 0.86, 0.83, 0.76, 0.8, 0.72, 0.68],
      { rims: [13, 18], opt: [95, 135], peak: 110, cold: 0.82, wearK: 0.7,
        note: 'a long stint: slower, lasts' }),
    make('gravel-hard', 'dunflop', 'Gravel Hard', 720, LOOSE_FITS,
      [0.96, 1, 1.18, 1.16, 1.06, 1.04, 1.04, 1.05, 1],
      { rims: [15, 16], heatHard: 1.4, opt: [45, 95], peak: 70, wearK: 0.75,
        note: 'a harder gravel tyre: lasts, cooks less' }),
  ];
}

/**
 * The range on the tyre table: the new brands, the retuned tyres, the new tyres.
 * @param tyres the tyre table (changed in place)
 * @param brands the brand list (changed in place)
 * @param make the shop's tyre maker
 */
export function applyTyreRange(tyres: Tyre[], brands: Brand[], make: Maker): void {
  retune(tyres);
  brands.push(...RANGE_BRANDS);
  const pirrelly = tyres.find((tyre) => tyre.id === 'p-soft');
  tyres.push(...newTyres(make, pirrelly ? pirrelly.fits : []));
}
