// world/levels/mugello-venue.ts - MUGELLOW, a NEW venue (world/venue.ts; the world championship
// circuits): the Autodromo Internazionale del Mugello (Tuscany, Italy), the GP circuit (5.245 km),
// from OpenStreetMap (venues/mugello.ts) at 1/2 of real length with the 14 m road: the long start
// straight past the pits, San Donato, Luco and Poggio Secco, the Materassi / Borgo San Lorenzo /
// Casanova / Savelli sweeps, the two fast Arrabbiata rights, Scarperia, Palagio, Correntaio,
// Biondetti and the Bucine final corner. Checked against Wikipedia (the GP circuit 5.245 km; the
// OSM loop reads 5251 m). The pit lane beside the start straight, OSM's grandstands, buildings,
// paddocks and woods. North up. Gravel traps (laid, OSM has none: tools/scratch/ds-mugtraps.mjs) on
// the outside of the fast corners, the stand-in rails behind them.
import { MUGELLO_VENUE } from "./venues/mugello.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level } from "../types.ts";

// the venue's name (a parody of Mugello, one entry in NOTES.md's register), in one place
export const MUGELLOW = 'Mugellow';

export const MUGELLO_SPEC: VenueSpec = {
  id: 'mugello',
  data: MUGELLO_VENUE,
  share: 0.5,
  // m: the real road (14-15 m)
  realRoadM: 14,
  calibrate: { layout: 'gp', realLapM: 5245 },
  start: [30, -50],
  startOnLine: true,
  pitLane: 'Pit Lane',
  minR: 10,
  // real m (scaled with the map): EU-DEM 25 m fitted as 12 hills (rms 1.7 m on the lap): the lap
  // spans 46 m, the Arrabbiata corners lowest, the Poggio Secco side highest
  hills: [
    { kind: 'hump', x: 800, y: -650, r: 2500, h: 34.1 },
    { kind: 'hump', x: -750, y: 100, r: 700, h: 52.7 },
    { kind: 'dip', x: -50, y: 450, r: 300, d: 15.4 },
    { kind: 'hump', x: 750, y: 100, r: 700, h: 26.5 },
    { kind: 'dip', x: 150, y: -100, r: 300, d: 14.4 },
    { kind: 'hump', x: -300, y: -150, r: 300, h: 29.6 },
    { kind: 'dip', x: 0, y: 150, r: 200, d: 11.2 },
    { kind: 'hump', x: 550, y: -450, r: 200, h: 12 },
    { kind: 'dip', x: 150, y: -600, r: 450, d: 8.8 },
    { kind: 'hump', x: -400, y: 450, r: 150, h: 7.3 },
    { kind: 'dip', x: -200, y: 700, r: 200, d: 12.6 },
    { kind: 'dip', x: 300, y: -250, r: 200, d: 15.8 },
  ],
  banks: [],
  boards: [
    { at: [450, -612], label: 'PIRRELLY' },
    { at: [-250, 590], label: 'FIRESTONED' },
    { at: [-230, 400], label: 'GOOD YEAH' },
    { at: [40, -100], label: 'MUGELLOW' },
  ],
  // the Mugello circuit opened in 1974
  seed: 1974,
  followRails: true,
  mixFences: true,
  trees: 1800,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const MUGELLO_LEVELS: Level[] = [
  { id: 'mugello', name: MUGELLOW, venue: MUGELLOW,
    _lap: () => venueLap(MUGELLO_SPEC, 'gp'),
    _build: () => venueLevel(MUGELLO_SPEC, 'gp', 'mugello', MUGELLOW) } as Level,
];
