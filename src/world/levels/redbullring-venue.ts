// world/levels/redbullring-venue.ts - RED BULLOCK RING, a NEW venue (world/venue.ts; the world
// championship circuits): the Red Bull Ring (Spielberg, Styria, Austria), the current Grand Prix
// layout (4.318 km, clockwise, 10 corners), from OpenStreetMap (venues/redbullring.ts) at 1/2 of
// real length with the 14 m road: the start straight and the pits, Turn 1 (Niki Lauda Kurve, a
// right-hander uphill), the climb to Remus (Turn 3, the steep hairpin), the Schonberg straight
// down to Schlossgold (Turn 4), Rauch and Wurth (Turns 5-6), the long straight to Rindt (Turn 7)
// and the last two right-handers (Red Bull Mobile) onto the straight. Checked against Wikipedia
// (the circuit 4.318 km; the OSM loop reads 4305 m). The pit lane (Boxenstrasse), OSM's
// grandstands, buildings, paddocks, woods, tyre walls and barriers; the Sudschleife, the MotoGP
// long-lap loop and the motocross courses beside it are left out. EU-DEM heights (25 m) fitted as
// 12 hills (rms 1.3 real m on the lap): the lap climbs 69 m from the start straight to Remus, then
// falls away along the Schonberg straight. North up.
import { REDBULLRING_VENUE } from "./venues/redbullring.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level } from "../types.ts";

// the venue's name (a parody of the Red Bull Ring: RED BULLOCK is the energy drink's entry in
// NOTES.md's register), in one place
export const RED_BULLOCK_RING = 'Red Bullock Ring';

export const REDBULLRING_SPEC: VenueSpec = {
  id: 'redbullring',
  data: REDBULLRING_VENUE,
  share: 0.5,
  // m: the real road (about 14 m, the pit straight 15)
  realRoadM: 14,
  calibrate: { layout: 'gp', realLapM: 4318 },
  // the start line on the start straight, the grid behind it up the straight
  start: [0, -25],
  startOnLine: true,
  pitLane: 'Pit Lane',
  // the pit lane cuts inside Turn 1 to join the climb (the road's measure folds there)
  pitCuts: true,
  minR: 10,
  // real m (scaled with the map): EU-DEM 25 m fitted as 12 hills (rms 1.3 m on the lap)
  hills: [
    { kind: 'hump', x: -450, y: -800, r: 1000, h: 55.9 },
    { kind: 'hump', x: 300, y: -550, r: 450, h: 41.2 },
    { kind: 'hump', x: -750, y: -800, r: 300, h: 27.3 },
    { kind: 'dip', x: -400, y: -450, r: 450, d: 13.1 },
    { kind: 'hump', x: -750, y: 200, r: 700, h: 27.7 },
    { kind: 'hump', x: -300, y: -800, r: 450, h: 6.3 },
    { kind: 'dip', x: -50, y: -450, r: 200, d: 9.8 },
    { kind: 'hump', x: 450, y: 100, r: 450, h: 12.4 },
    { kind: 'dip', x: -550, y: -450, r: 450, d: 2.8 },
    { kind: 'hump', x: -550, y: -800, r: 200, h: 7.3 },
    { kind: 'dip', x: -800, y: -500, r: 200, d: 22.6 },
    { kind: 'hump', x: -50, y: -800, r: 300, h: 4.8 },
  ],
  banks: [],
  // service roads behind the pits and the paddock that end in nothing, double or cross another
  // (found with venueaudit; game m, one point on each)
  finish: {
    drop: [[-39, -68], [-390, -314], [-256, -212], [-96, -134], [237, -246], [-66, -395],
      [-250, -437], [-253, -473], [-285, -458], [-468, -387], [21, -260], [2, -402], [-216, -123],
      [-162, -78], [-186, -107], [-226, -380], [-64, -217], [-164, -43],
      [-288, -438], [15, -356], [-146, -216]],
  },
  // the boards on the barriers at the first corner, the hairpin, Rauch, Schlossgold and Rindt
  boards: [
    { at: [-250, 30], label: 'PIRRELLY' },
    { at: [-460, -470], label: 'FIRESTONED' },
    { at: [-5, -640], label: 'GOOD YEAH' },
    { at: [370, -360], label: 'DUNFLOP' },
    { at: [-100, -35], label: 'RED BULLOCK' },
  ],
  // the first race here was in 1969 (the Osterreichring)
  seed: 1969,
  followRails: true,
  mixFences: true,
  trees: 2500,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const REDBULLRING_LEVELS: Level[] = [
  { id: 'redbullring', name: RED_BULLOCK_RING, venue: RED_BULLOCK_RING,
    _lap: () => venueLap(REDBULLRING_SPEC, 'gp'),
    _build: () => venueLevel(REDBULLRING_SPEC, 'gp', 'redbullring', RED_BULLOCK_RING) } as Level,
];
