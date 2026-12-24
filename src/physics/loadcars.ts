// physics/loadcars.ts - THE LOADED CAR TRANSPORTER'S CARS (physics/cargoloose.ts).
// Real cars of the roster, nose to tail in ONE line a deck: three on the upper deck, three on the
// lower,
// as a real car carrier is loaded (the upper deck's seen from above; the lower's shows at the
// ends). The same table draws them on the deck (render/cars.ts), paints them on the rolled side
// (render/cargoroll.ts) and sets them on the road when they fall off (ai/trafficDrop.ts), so what
// is seen is what falls.

import { CAR_IDS, spec } from '../cars.ts';

// m: the loaded transporter's height, the height of each deck's floor, and a car's height (the
// rolled body's side picture, its cars and the cars leaving a lying trailer read the same)
export const TRANSPORTER_HEIGHT_M = 4.0;
export const DECK_FLOOR_M: Record<DeckName, number> = { upper: 2.8, lower: 1.45, flat: 0.62 };
// m: the car trailer's height with a car on it (the transporter's TRANSPORTER_HEIGHT_M, for a flat
// deck: the rolled body's measures)
export const FLAT_HEIGHT_M = 1.95;
export const DECK_CAR_HEIGHT_M = 1.3;

/** A deck: a transporter's upper or lower, or a car trailer's flat one. */
export type DeckName = 'upper' | 'lower' | 'flat';

/**
 * The height of the rolled body a deck's cars ride in, m.
 * @param deck the deck
 * @returns m
 */
export const bodyHeightOf = (deck: DeckName): number =>
  deck === 'flat' ? FLAT_HEIGHT_M : TRANSPORTER_HEIGHT_M;

/** A transporter's car: its roster id, its deck, its middle along the trailer (m, + ahead). */
export interface DeckCar { id: string; deck: DeckName; along: number }

// m: the trailer's whole length 13.6; cars 0.3 m apart; the lower deck a little further back (its
// front car under the upper deck's, its rear car's tail at the trailer's end)
export const TRANSPORTER_CARS: DeckCar[] = [
  { id: 'fiester-mk7', deck: 'upper', along: 4.52 },
  { id: 'saloon-rwd', deck: 'upper', along: 0.02 },
  { id: 'hatch-fwd', deck: 'upper', along: -4.52 },
  { id: 'hatch-rwd', deck: 'lower', along: 3.2 },
  { id: 'mini-fwd', deck: 'lower', along: -0.63 },
  { id: 'focust-st', deck: 'lower', along: -4.65 },
];

// the road cars a car trailer can carry: a short, narrow one (a hatchback or smaller fits its
// 4.6 x 2.1 m deck with room at the head and tail)
const DECK_CAR_MAX_LEN_M = 3.95, DECK_CAR_MAX_WID_M = 1.78;
let trailerCars: string[] | null = null;

/**
 * A roster road car for a car trailer's deck, at random.
 * @param rnd the random source
 * @returns the car's id
 */
export function trailerDeckCar(rnd: () => number = Math.random): string {
  trailerCars ??= CAR_IDS.filter((carId) => {
    const row = spec(carId);
    return row.cls === 'road' && row.len <= DECK_CAR_MAX_LEN_M && row.wid <= DECK_CAR_MAX_WID_M;
  });
  return trailerCars[Math.floor(rnd() * trailerCars.length)];
}
