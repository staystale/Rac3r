// tyreinter.ts - INTERMEDIATE TYRES (?intertyres; owner 12-26: "perhaps we need some intermediate
// tires too ... for drizzling dry or drizzling heavy"): a tyre between a slick and a full wet, for
// ground that is damp. Grip on a hard road runs in a line from the dry figure to the wet one by how
// wet it is (physics/tyres.ts tyreGripOn), so a tyre with a middling dry AND a middling wet figure
// is the best of its price somewhere in the middle of the wetness range, and nowhere else. DATA for
// the one tyre table (cars.ts TYRES): three tyres, one for race cars, one for sport road cars and a
// budget one, in brands whose range was thin. Off, the table is exactly as it was. Wear is its own
// rule (Tyre.inter, physics/tyrewear.ts), not the rain-tyre threshold.
import type { Tyre } from './cars.ts';
import { punctOfPrice } from './tyres2.ts';

/** A tyre the shop's make function builds. */
interface Maker {
  (tyreId: string, brand: string, name: string, price: number, fits: string[], grips: number[],
    extra?: Partial<Tyre>): Tyre;
}

/** The ids of the intermediates (the WET bay and the rack's WET stand them; tools check them). */
export const INTER_IDS = ['p-inter', 'yk-damp', 'gy-drizzle'];

// the damp-road line the shop shows under the tyre's name
export const INTER_WORDS = 'DAMP ROAD';

// the heat window: between a slick's and a wet's (a wet's is 40-85, peak 60)
const INTER_WINDOW = { opt: [50, 95] as [number, number], peak: 72 };

/**
 * Adds the three intermediates.
 * @param tyres the tyre table (changed in place)
 * @param make the shop's tyre maker
 */
export function addInterTyres(tyres: Tyre[], make: Maker): void {
  const raceFits = tyres.find((tyre) => tyre.id === 'p-wet')?.fits ?? [];
  // grip x per surface in TYRE_SURFS order: tarmac wet gravel dirt grass mud sand snow ice; the
  // loose numbers are the matching wet tyre's
  tyres.push(
    make('p-inter', 'pirrelly', 'Intermediate', 1200, raceFits,
      [1.20, 1.22, 0.95, 0.95, 0.95, 0.92, 0.92, 0.85, 0.8],
      { rims: [13, 18], ...INTER_WINDOW, wearK: 0.9, punct: punctOfPrice(1200), inter: true,
        note: 'for a damp track: grips between slicks and full wets' }),
    make('yk-damp', 'yokohammer', 'A-Sport Damp', 700, ['road', 'rally', 'rx', 'drift'],
      [1.12, 1.20, 1, 1.02, 1.02, 1.05, 1, 1.04, 1],
      { rims: [15, 20], ...INTER_WINDOW, wearK: 0.95, punct: punctOfPrice(700), inter: true,
        note: 'a sport tyre for a damp road: safe in a shower' }),
    make('gy-drizzle', 'goodyeah', 'Drizzle Radial', 380, ['road', 'rally', 'rx', 'drift'],
      [1.07, 1.16, 0.98, 1, 0.99, 0.98, 0.98, 1, 0.98],
      { rims: [13, 18], ...INTER_WINDOW, wearK: 1.4, punct: punctOfPrice(380), inter: true,
        note: 'a cheap damp-road tyre: wears fast' }),
  );
}
