// newcars15.ts - THE NEXT GEN CUP CARS (owner 12-07: "a NASCAR rebuild so it's like a modern day
// NASCAR ... 5 different ones for the different manufacturers ... just so there's some variation
// to pick from"): in real life one spec chassis with a manufacturer body, three manufacturers, so
// three cars on ONE shared spec - the Naffcar Chevvy Camarro ZL1, the Naffcar Fjord Mustung Dark
// Hoarse and the Naffcar Toyoter Camree XSE - in the oval class Naffcar beside the older Naffcar
// V8, so a Naffcar race deals a mixed field. Sources (en.wikipedia.org/wiki/Next_Gen_(NASCAR)):
// the 5.86 L naturally aspirated V8 (Chevrolet R07, Ford FR9, Toyota TRD) at 670 hp, rear drive,
// 3,400 lb (1,542 kg) minimum with the driver, a five-speed sequential (Xtrac), independent rear
// suspension, 18-inch single-nut BBS wheels, 110 in (2,794 mm) wheelbase, 193.4 in (4,912 mm) long,
// 78.6 in (1,996 mm) wide, 50.4 in (1,280 mm) high, a rear diffuser. The rows share the Naffcar
// V8's measured spec (src/cars.ts): EST (not on the page) the 670 hp's rpm (9,000: the rev limit
// 9,500), the torque (610 Nm), the ratios and the final drive, the Goodyear slick's grip and
// width, Cd x A, the CG height, the springs. Each behind its own switch (core/fixes.ts) until the
// owner passes it. THE PECKING ORDER (owner 12-07): the three rows differ only in the peak power,
// by well under 1 % (Chevrolet 504 kW, Toyota 501, Ford 497; the shared 500: +0.8 / +0.2 / -0.6 %),
// after the Next Gen era race wins (jayski.com/cup-manufacturers-stats, July 2026: Camaro 73, Camry
// 51, Mustang 38; 2024: Chevrolet 15 wins and the manufacturers title, Ford 10, Toyota 9).
// The names are PROPOSED 12-08 (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve } from './realcars.ts';

/** Chevrolet Camaro ZL1: the Next Gen body, the one spec. */
const NAFFCARCHEVVY: RosterRow = {
  id: 'naffcar-chevvy', name: 'Naffcar Chevvy Camarro ZL1', kind: 'stock', cls: 'oval',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cyl: 8, cg: 0.48, rideH: 0.1,
  aids: { abs: false, tcs: false },
  mass: 1542, lf: 1.35, lr: 1.444, len: 4.912, wid: 1.996, trackWidth: 1.85,
  tyreWidth: 0.33, wheelR: 0.356,
  drive: 0.0, brakeBiasF: 0.65, caF: 139244, caR: 149559, mu: 1.74,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 610, nmFrom: 6500, nmTo: 7500,
    kw: 504, kwAt: 9000, redline: 9500 }),
  redline: 9500, upshiftRpm: 9200, downshiftRpm: 5500, idleRpm: 1500,
  gears: [2.85, 1.97, 1.49, 1.2, 1.0], finalDrive: 3.9, dragC: dragOf(1.0, 0.9),
  aeroK: 1.1, downforceF: 0.8, downforceR: 1.2,
  susF: 2.1, susZ: 0.35,
  paint: '#f2c500', trim: '#16181d', glass: '#2a2f38', rim: '#16181d',
};
/** Ford Mustang Dark Horse: the Next Gen body, the one spec. */
const NAFFCARFJORD: RosterRow = {
  id: 'naffcar-fjord', name: 'Naffcar Fjord Mustung Dark Hoarse', kind: 'stock', cls: 'oval',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cyl: 8, cg: 0.48, rideH: 0.1,
  aids: { abs: false, tcs: false },
  mass: 1542, lf: 1.35, lr: 1.444, len: 4.912, wid: 1.996, trackWidth: 1.85,
  tyreWidth: 0.33, wheelR: 0.356,
  drive: 0.0, brakeBiasF: 0.65, caF: 139244, caR: 149559, mu: 1.74,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 610, nmFrom: 6500, nmTo: 7500,
    kw: 497, kwAt: 9000, redline: 9500 }),
  redline: 9500, upshiftRpm: 9200, downshiftRpm: 5500, idleRpm: 1500,
  gears: [2.85, 1.97, 1.49, 1.2, 1.0], finalDrive: 3.9, dragC: dragOf(1.0, 0.9),
  aeroK: 1.1, downforceF: 0.8, downforceR: 1.2,
  susF: 2.1, susZ: 0.35,
  paint: '#1f4e9c', trim: '#f0f0f0', glass: '#2a2f38', rim: '#16181d',
};
/** Toyota Camry XSE: the Next Gen body, the one spec. */
const NAFFCARTOYOTER: RosterRow = {
  id: 'naffcar-toyoter', name: 'Naffcar Toyoter Camree XSE', kind: 'stock', cls: 'oval',
  rimIn: 18,   // its real rim, inches (what tyres fit)
  cyl: 8, cg: 0.48, rideH: 0.1,
  aids: { abs: false, tcs: false },
  mass: 1542, lf: 1.35, lr: 1.444, len: 4.912, wid: 1.996, trackWidth: 1.85,
  tyreWidth: 0.33, wheelR: 0.356,
  drive: 0.0, brakeBiasF: 0.65, caF: 139244, caR: 149559, mu: 1.74,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 610, nmFrom: 6500, nmTo: 7500,
    kw: 501, kwAt: 9000, redline: 9500 }),
  redline: 9500, upshiftRpm: 9200, downshiftRpm: 5500, idleRpm: 1500,
  gears: [2.85, 1.97, 1.49, 1.2, 1.0], finalDrive: 3.9, dragC: dragOf(1.0, 0.9),
  aeroK: 1.1, downforceF: 0.8, downforceR: 1.2,
  susF: 2.1, susZ: 0.35,
  paint: '#c42a22', trim: '#f0f0f0', glass: '#2a2f38', rim: '#16181d',
};

/** The Next Gen cars that are switched on (newcars.ts NEW_CARS takes them). */
export const NEXTGEN_CARS: RosterRow[] = [
  ...(FIX.nextgen1 ? [NAFFCARCHEVVY] : []),
  ...(FIX.nextgen2 ? [NAFFCARFJORD] : []),
  ...(FIX.nextgen3 ? [NAFFCARTOYOTER] : []),
];
