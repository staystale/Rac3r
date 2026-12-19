// tyres2.ts - TYRES ROUND 2 (?tyres2): ten more tyres for the gaps the audit found (mud, sand,
// ice, wet loose ground, no cheap off-road or winter tyre, no premium all-terrain), seven new
// brands in the parody register (Toyo = TOYOH, Ling Long = LINGLUNG, Maxxis = MAXXISS, Falken =
// FALKIN, Westlake = WESTLEAK, Nankang = NANKANK, Kenda = KENDER) and RELIABILITY, a per-tyre
// multiplier on every puncture chance (Tyre.punct, lower = tougher; physics/tyrelaw2.ts applies
// it). DATA for the one tyre system (cars.ts TYRES): nothing here is a second system. Every
// number is an estimate, sized against the neighbours in cars.ts and tyrerange.ts; a cheap tyre
// never beats a dearer one on the dearer one's home ground.
import type { Tyre } from './cars.ts';

/** A shop brand header. */
interface Brand { id: string; name: string; col: string; blurb: string }
/** A tyre the shop's make function builds. */
interface Maker {
  (tyreId: string, brand: string, name: string, price: number, fits: string[], grips: number[],
    extra?: Partial<Tyre>): Tyre;
}

/** The seven new brands, after the old thirteen in the shop. */
export const TYRES2_BRANDS: Brand[] = [
  { id: 'toyoh', name: 'TOYOH', col: '#e07b2a', blurb: 'mud-terrain' },
  { id: 'linglung', name: 'LINGLUNG', col: '#8f9a5a', blurb: 'cheap mud' },
  { id: 'maxxiss', name: 'MAXXISS', col: '#d94f4f', blurb: 'extreme mud' },
  { id: 'falkin', name: 'FALKIN', col: '#d6b24a', blurb: 'sand + dune' },
  { id: 'westleak', name: 'WESTLEAK', col: '#5fb0b8', blurb: 'cheap sand' },
  { id: 'nankank', name: 'NANKANK', col: '#7aa0d8', blurb: 'cheap winter' },
  { id: 'kender', name: 'KENDER', col: '#b0884f', blurb: 'cheap rally' },
];

// RELIABILITY OF THE EXISTING TYRES, one rule on the price: x1 at 400, 0.3 less per doubling of
// the price (cheap tyres puncture more, premium ones less), kept between 0.7 and 1.5 and rounded
// to 0.05. Pre-Spun and every car's own factory set are the reference, x1.
const PUNCT_REF_PRICE = 400, PUNCT_PER_DOUBLING = 0.3, PUNCT_MIN = 0.7, PUNCT_MAX = 1.5;

/**
 * The reliability the price rule gives a tyre.
 * @param price the tyre's price
 * @returns the puncture multiplier, 0.7 .. 1.5
 */
export function punctOfPrice(price: number): number {
  const raw = 1 - PUNCT_PER_DOUBLING * Math.log2(Math.max(1, price) / PUNCT_REF_PRICE);
  return Math.round(Math.min(PUNCT_MAX, Math.max(PUNCT_MIN, raw)) * 20) / 20;
}

const LOOSE_FITS = ['road', 'rally', 'rx', 'offroad'];
const SMALL_FITS = ['road', 'rally', 'rx', 'drift', 'offroad'];
const TRUCK_FITS = ['offroad'];

/**
 * The ten new tyres. Grip x per surface in TYRE_SURFS order: tarmac wet gravel dirt grass mud sand
 * snow ice. Knobbly and paddle tyres cook on tarmac (heatHard) as the Mud-Plugger does.
 * @param make the shop's tyre maker (cars.ts makeTyre)
 * @returns the new tyres
 */
function newTyres(make: Maker): Tyre[] {
  return [
    make('tm-mudclaw', 'toyoh', 'Mud Claw M/T', 780, ['road', 'rally', 'offroad'],
      [0.9, 0.92, 1.15, 1.22, 1.3, 1.55, 1.15, 1.15, 0.9],
      { rims: [15, 18], ploughK: 0.6, wearK: 1.1, punct: 0.8, heatHard: 1.5, opt: [50, 95],
        note: 'premium mud-terrain: digs and cleans itself' }),
    make('ll-slophog', 'linglung', 'Slop Hog', 240, SMALL_FITS,
      [0.9, 0.92, 1.08, 1.1, 1.18, 1.3, 1.08, 1.05, 0.9],
      { rims: [13, 17], ploughK: 0.7, wearK: 1.6, punct: 1.6, heatHard: 1.6, opt: [50, 95],
        note: 'cheap mud tyre: wears fast, punctures easily' }),
    make('mx-bogboss', 'maxxiss', 'Bog-Boss', 1100, TRUCK_FITS,
      [0.82, 0.85, 1.1, 1.25, 1.35, 1.8, 1.15, 1.1, 0.85],
      { rims: [15, 17], ploughK: 0.45, wearK: 1.4, punct: 1, heatHard: 1.8, opt: [50, 95],
        note: 'extreme mud: climbs what nothing else will' }),
    make('fk-dune', 'falkin', 'Dune Paddle', 950, ['offroad', 'rally'],
      [0.8, 0.8, 1, 1.05, 1.05, 1, 1.45, 0.95, 0.8],
      { rims: [15, 17], ploughBy: { sand: 0.4 }, wearK: 1.8, punct: 1, heatHard: 1.4,
        opt: [50, 95], note: 'sand paddles: floats on dunes, hopeless on tarmac' }),
    make('wl-beach', 'westleak', 'Beach Bum', 260, SMALL_FITS,
      [0.9, 0.9, 1, 1, 1.05, 1, 1.3, 1, 0.9],
      { rims: [13, 16], ploughK: 0.6, wearK: 1.5, punct: 2, heatHard: 1.3,
        note: 'cheap sand tyre: wide and soft, fails early' }),
    make('ms-iceclaw', 'mishlin', 'Ice Claw', 1250, LOOSE_FITS,
      [0.9, 0.97, 1.08, 1.06, 1, 0.98, 0.98, 1.65, 2.4],
      { rims: [15, 19], wearK: 1.3, punct: 0.7, heatHard: 1.3,
        note: 'premium studded: the ice tyre' }),
    make('nk-frost', 'nankank', 'Frostbite', 380, LOOSE_FITS,
      [0.86, 0.93, 1.05, 1.04, 1, 0.97, 0.97, 1.35, 1.6],
      { rims: [13, 17], wearK: 1.6, punct: 1.4, heatHard: 1.4,
        note: 'cheap studded: grips ice, wears out' }),
    make('df-trail', 'dunflop', 'Trail Master+', 700, LOOSE_FITS,
      [1, 1.02, 1.15, 1.15, 1.18, 1.25, 1.2, 1.15, 1.05],
      { rims: [15, 20], ploughK: 0.75, wearK: 0.8, punct: 0.7,
        note: 'premium all-terrain: good everywhere, lasts' }),
    make('df-stagegravel', 'dunflop', 'Stage Gravel+', 900, ['road', 'rally', 'rx'],
      [0.95, 1, 1.34, 1.28, 1.17, 1.14, 1.14, 1.1, 1],
      { rims: [15, 16], wearK: 1.3, punct: 0.9, heatHard: 1.6, opt: [45, 90], peak: 65,
        note: 'premium rally gravel: the best stage tyre' }),
    make('kd-scramble', 'kender', 'Scramble', 380, ['road', 'rally', 'rx', 'offroad'],
      [0.92, 0.96, 1.18, 1.14, 1.08, 1.06, 1.06, 1.03, 1],
      { rims: [13, 16], wearK: 1.5, punct: 1.5, heatHard: 1.8, opt: [45, 90], peak: 65,
        note: 'cheap rally tyre: grips gravel, cooks on tarmac' }),
  ];
}

/**
 * ?tyres2 on the tyre table: the new brands and tyres, and a reliability on every tyre (the new
 * ones state theirs; the others take the price rule, Pre-Spun is x1).
 * @param tyres the tyre table (changed in place)
 * @param brands the brand list (changed in place)
 * @param make the shop's tyre maker
 */
export function addTyres2(tyres: Tyre[], brands: Brand[], make: Maker): void {
  brands.push(...TYRES2_BRANDS);
  tyres.push(...newTyres(make));
  for (const tyre of tyres) {
    if (tyre.punct !== undefined) continue;
    tyre.punct = tyre.id === 'pre-spun' ? 1 : punctOfPrice(tyre.price);
  }
}

/**
 * A car's own factory set is the reference: it is what the car is built to run, so it takes x1
 * whatever the price rule says (the roster is built after the tyre table).
 * @param tyres the tyre table (changed in place)
 * @param rows the roster rows
 */
export function factorySetsAreReference(tyres: Tyre[], rows: { stockTyre?: string }[]): void {
  const factory = new Set(rows.map((row) => row.stockTyre));
  for (const tyre of tyres) if (factory.has(tyre.id)) tyre.punct = 1;
}

/**
 * The word for a reliability.
 * @param punct the puncture multiplier (Tyre.punct)
 * @returns HIGH (tougher than the reference), NORMAL or LOW
 */
export function reliabilityWord(punct: number): string {
  return punct < 0.9 ? 'HIGH' : punct > 1.1 ? 'LOW' : 'NORMAL';
}

/**
 * How reliable a tyre is, as a stat row of the shop and the stats panel (the WEARS row's style).
 * @param tyre the tyre shown
 * @returns the row's markup, empty with ?tyres2 off
 */
export function reliabilityRow(tyre: Tyre): string {
  if (tyre.punct === undefined) return '';
  return `<span>RELIABILITY</span><b>${reliabilityWord(tyre.punct)} (PUNCTURES x${tyre.punct})</b>`;
}
