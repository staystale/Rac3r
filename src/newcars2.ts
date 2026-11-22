// newcars2.ts - CAR BATCH 1 (owner 11-22: forty cars before sound and Story, in batches of ten;
// the names approved): the UK's everyday cars, each its real specs, its own crash parts and its
// real share of the traffic, each behind its own switch until passed. ONE CAR, MANY SPECS: the
// road car is the car; its race / rally versions come later as its upgrades (the Fjord Fiester RX
// is the Fiester's).
import { FIX } from './core/fixes.ts';
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// Ford Fiesta Mk7 (2008-17) 1.25 Duratec 82 PS five-door, five-speed manual (auto-data.net, Top
// Gear's spec, Honest John): the 1.25 four across the front, 60 kW at 6,000, 114 Nm at 4,100, FWD,
// 3,950 x 1,722 mm, wheelbase 2,489, track 1,473 / 1,460, ABS; 168 km/h, 0-100 13.3 s. Conflicting:
// the kerb weight (970-1,109 kg by year and trim: 1,055 taken, Honest John's 5-door Zetec) and the
// power's rpm (Top Gear 5,800). EST: the 6,500 limit, the ratios and final drive (the iB5's, to its
// 168 near the power peak in fifth), 195/50 R15 (the Zetec's), Cd 0.33 x 2.05 m^2, 61 / 39, the
// CG, the tyres' grip and stiffness (everyday tyres), the springs; no stability control.
const FIESTER: RosterRow = {
  id: 'fiester-mk7', name: 'Fjord Fiester', kind: 'fiester7', cls: 'road', sub: 'Hatch',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  cg: 0.52, rideH: 0.14, cyl: 4,
  aids: { abs: true, tcs: false },
  mass: 1055, lf: 0.971, lr: 1.518, len: 3.95, wid: 1.722, trackWidth: 1.47,
  tyreWidth: 0.195, wheelR: tyreR(195, 50, 15),
  drive: 1.0, brakeBiasF: 0.65, caF: 85000, caR: 80000, mu: 1.12,
  curve: realCurve({ idle: 800, low: 0.65, nm: 114, nmFrom: 4100, nmTo: 4500,
    kw: 60, kwAt: 6000, redline: 6500 }),
  redline: 6500, upshiftRpm: 6200, downshiftRpm: 2400, idleRpm: 800,
  gears: [3.583, 1.926, 1.281, 0.951, 0.756], finalDrive: 4.067, dragC: dragOf(0.33, 2.05),
  susF: 1.35, susZ: 0.4,
  // Race Red, the roof in the paint's darker red, black details, silver wheels
  paint: '#c8102e', trim: '#a50d26', glass: '#2a2f38', rim: '#c9ccd4',
};

/** Batch 1's cars in the roster, each behind its switch, in the list's order. */
export const BATCH1_CARS: RosterRow[] = [...(FIX.fiester7 ? [FIESTER] : [])];
