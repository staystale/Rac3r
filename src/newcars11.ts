// newcars11.ts - THE STADIUM SUPER TRUCKS (docs/specs/sst.md): two purpose-built spec trucks for
// the SST tracks (world/levels/sst-venues.ts), each its own vehicle in ONE class, Offroad / Super
// truck, behind its own switch (core/fixes.ts sst1, sst2: the tracks' ?sst is separate) until the
// owner passes it. They are not road cars, so no traffic share. The names are PROPOSED 12-07
// (NOTES.md register). Every number marked EST is a guess and says why.
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve } from './realcars.ts';

// Stadium Super Truck SST-1, the series spec (Wikipedia Stadium Super Trucks, read 12-07, via
// docs/specs/sst.md): a 600 hp (447 kW) Chevrolet LS V8 of about 6.2 L, 2,900 lb (1,315 kg), a
// steel tube frame under a fibreglass body, 4.09 m long and 1.57 m high, a three-speed gearbox,
// up to 140 mph
// (225 km/h), long-travel suspension. EST (the article does not say): rear drive, the width
// (2.0 m, track 1.75) and the 2.7 m wheelbase, 55 / 45 front, the torque (690 Nm) and the power's
// rpm (6,200), the 7,000 limit, the ratios (a sequential three-speed's: 2.2 / 1.45 / 1.0) and
// the final drive (set for 225 km/h), the 33 x 12.5 R15 tyres, Cd 0.55 x 2.3 m^2, the CG
// height, the springs (about 0.4 m of wheel travel, less than a trophy truck's), the tyres'
// grip and stiffness, no ABS or traction control.
const SST1: RosterRow = {
  id: 'stadyum-sst1', name: 'Stadyum Supa Truck SST-1', kind: 'sst1', cls: 'offroad',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  stockTyre: 'all-terrain',
  cg: 0.78, rideH: 0.32, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 1315, lf: 1.2, lr: 1.5, len: 4.09, wid: 2.0, trackWidth: 1.75,
  // 33 x 12.5 R15: 0.84 m across, 0.32 m wide
  tyreWidth: 0.318, wheelR: 0.419,
  drive: 0.0, brakeBiasF: 0.6, caF: 125000, caR: 135000, mu: 1.25,
  curve: realCurve({ idle: 1100, low: 0.6, nm: 690, nmFrom: 4500, nmTo: 5800,
    kw: 447, kwAt: 6200, redline: 7000 }),
  redline: 7000, upshiftRpm: 6800, downshiftRpm: 3800, idleRpm: 1100,
  gears: [2.2, 1.45, 1.0], finalDrive: 4.8, dragC: dragOf(0.55, 2.3),
  susF: 1.1, susZ: 0.4,
  // the series' white, a red band (big), dark glass, black wheels
  paint: '#f2f2ee', trim: '#c42a22', glass: '#2a2f38', rim: '#16181d',
};

// Stadium Super Truck SST-2, the lighter, twitchier build (docs/specs/sst.md; the numbers are
// the plan's, none published): 540 hp (403 kW), 1,200 kg, 3.9 m long, the same three speeds with
// a shorter final drive (about 200 km/h, quicker off the line). EST: everything not in the plan
// as for the SST-1 (the 2.6 m wheelbase, the width 1.95 with track 1.7, the torque 620 Nm, the
// stiffer tyre and axle figures for the lower weight, the springs a little firmer and shorter).
const SST2: RosterRow = {
  id: 'stadyum-sst2', name: 'Stadyum Supa Truck SST-2 Lite', kind: 'sst2', cls: 'offroad',
  rimIn: 15,   // its real rim, inches (what tyres fit)
  stockTyre: 'all-terrain',
  cg: 0.74, rideH: 0.3, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 1200, lf: 1.15, lr: 1.45, len: 3.9, wid: 1.95, trackWidth: 1.7,
  tyreWidth: 0.318, wheelR: 0.419,
  drive: 0.0, brakeBiasF: 0.6, caF: 115000, caR: 125000, mu: 1.25,
  curve: realCurve({ idle: 1100, low: 0.6, nm: 620, nmFrom: 4500, nmTo: 5800,
    kw: 403, kwAt: 6200, redline: 7000 }),
  redline: 7000, upshiftRpm: 6800, downshiftRpm: 3800, idleRpm: 1100,
  gears: [2.2, 1.45, 1.0], finalDrive: 5.4, dragC: dragOf(0.55, 2.2),
  susF: 1.3, susZ: 0.36,
  // black, a yellow band (big), dark glass, black wheels
  paint: '#1a1c20', trim: '#e8c21a', glass: '#2a2f38', rim: '#16181d',
};

// ?sstlook (owner 12-08: "I don't really like how they look, and they feel a bit too slippy and
// slidey ... based on real images of Super Trucks"): the same two trucks from the series' own
// numbers. SOURCES: Wikipedia "Stadium Super Trucks" (en.wikipedia.org/wiki/Stadium_Super_Trucks,
// read 12-08): Chevrolet LS V8, 600 hp, 2,900 lb (1,300 kg), 13 ft 5 in (4.09 m) long, 5 ft 2 in
// (1.57 m) high, a three-speed gearbox, 140 mph, a steel tube frame, a fibreglass body, Toyo or
// Continental tyres; The Checkered Flag, "Introducing Stadium Super Trucks"
// (thecheckeredflag.co.uk, 2015-03): 5 ft 9 in (1.75 m) wide, 26 in (660 mm) of suspension travel,
// independent
// double-wishbone front, an 18 in dual A-arm, dual coil-over, 4-link rear, Toyo DOT 35 in tyres,
// four-wheel discs with adjustable bias. REAL: the mass, length, height, WIDTH 1.75 m (overall: the
// track is that less a tyre, EST 1.45 m), the 35 in tyres (0.889 m across, wheelR 0.4445), the 660
// mm of travel (soft, well-damped springs: ride 0.9 Hz, damping 0.45, as the trophy truck's), the
// rear wing (downforce EST). NOT PUBLISHED, so EST: the 2.7 m wheelbase, 52 / 48 front, the CG
// height (0.7 m), the tyre width (12.5 in) and the cornering stiffness (about 18 x the axle load,
// as the rally car's and the hatchback's). Left out on purpose: the rear turning brake. The old
// trucks (without ?sstlook) were 2.0 m wide on 33 in tyres with a stiff rear (23.5 x its load
// against 17.4 at the front), no wing and a light yaw: a step of the wheel at 80 km/h spun them.
const SST1L: RosterRow = {
  ...SST1,
  cg: 0.7, rideH: 0.36,
  mass: 1300, lf: 1.3, lr: 1.4, len: 4.09, wid: 1.75, trackWidth: 1.45,
  // 35 in: 0.889 m across, a 15 in rim, 12.5 in wide
  tyreWidth: 0.318, wheelR: 0.4445,
  caF: 112000, caR: 134000,
  downforceF: 0.12, downforceR: 0.8, aeroK: 1.3, izzK: 3.4,
  susF: 0.9, susZ: 0.45,
  // (the 35 in tyre is 6 % taller: the final drive keeps the top speed at 225 km/h)
  finalDrive: 5.1,
};
const SST2L: RosterRow = {
  ...SST2,
  cg: 0.67, rideH: 0.34,
  mass: 1200, lf: 1.25, lr: 1.35, len: 3.9, wid: 1.7, trackWidth: 1.4,
  tyreWidth: 0.318, wheelR: 0.4445,
  caF: 102000, caR: 124000,
  downforceF: 0.1, downforceR: 0.7, aeroK: 1.3, izzK: 3.4,
  susF: 1.0, susZ: 0.45,
  finalDrive: 5.7,
};

/** The two super trucks (newcars.ts NEW_CARS takes them). */
export const SST_CARS: RosterRow[] = FIX.sstlook ? [SST1L, SST2L] : [SST1, SST2];
