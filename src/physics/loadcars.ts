// physics/loadcars.ts - THE LOADED CAR TRANSPORTER'S CARS (?cargoloose, physics/cargoloose.ts).
// Real cars of the roster, nose to tail in ONE line a deck: three on the upper deck, three on the
// lower,
// as a real car carrier is loaded (the upper deck's seen from above; the lower's shows at the
// ends). The same table draws them on the deck (render/cars.ts), paints them on the rolled side
// (render/cargoroll.ts) and sets them on the road when they fall off (ai/trafficDrop.ts), so what
// is seen is what falls.

/** A transporter's car: its roster id, its deck, its middle along the trailer (m, + ahead). */
export interface DeckCar { id: string; deck: 'upper' | 'lower'; along: number }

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
