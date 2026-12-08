// ttfeel.ts - THE TROPHY TRUCK FROM ITS REAL NUMBERS (?ttfeel, owner 12-08: "maybe check them
// too", after the Super Trucks that spun). SOURCES: Wikipedia "Trophy truck" (read 12-08): a large
// V8 of 800 hp and up (over 1,100 hp quoted), a wet weight of about 6,500 lb (2,900 kg) minimum,
// 24 in of front and 36 in of rear wheel travel, tyres 40 in tall or more on 17 in rims, rear
// drive, a three-speed automatic or a six-speed sequential; Jimco and Mason Motorsports' published
// specs: a 122 to 125 in (3.1 to 3.18 m) wheelbase, 26 in front and 32 in rear travel, 6,000 to
// 6,200 lb (2.7 to 2.8 t) ready to race. REAL: the mass (2,800 kg here), the wheelbase (3.15 m, as
// it was), the tyre (40 in: wheelR 0.5), the long travel (soft, well-damped springs: as it was),
// no wing. NOT PUBLISHED, so EST: the CG (0.95 m), the weight split, the tyre stiffness, the
// yaw inertia. MEASURED (tools/scratch/_sstTune.mjs, before): peak grip was in range (0.88 g
// tarmac, 0.63 dirt, 0.67 gravel); coasting past the limit it settles at 1 to 4 deg like the rally
// car; the fault was a held steer under power and a step of the wheel at speed that did not settle
// on dirt and gravel (ends at 37 and 15 deg of body slip). The light yaw of a 2.5 t truck on a
// 5.6 m body, and a rear axle no stiffer than the front, let the tail swing; set from the weight
// and the long wheelbase below (yaw inertia as the other rear-drive car's, a stiffer rear axle).
import type { RosterRow } from './cars.ts';

/** What changes on the trophy truck's row with ?ttfeel. */
export const TROPHY_FEEL: Partial<RosterRow> = {
  mass: 2800, izzK: 3.4,
  // 40 in tyres (1.0 m across) on 17 in rims
  wheelR: 0.5, tyreWidth: 0.34,
  caF: 150000, caR: 190000,
};
