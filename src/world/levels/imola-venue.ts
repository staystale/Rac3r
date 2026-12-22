// world/levels/imola-venue.ts - the IMOLA circuit, a NEW venue (world/venue.ts; the world
// championship circuits): the Autodromo Enzo e Dino Ferrari (Imola, Italy), the Grand Prix
// circuit (4.909 km, anticlockwise), from OpenStreetMap (venues/imola.ts) at 1/2 of real length
// with the 14 m road: the pit straight to the Tamburello chicane, the Villeneuve chicane, the
// Tosa hairpin, the climb to Piratella, the Acque Minerali, the Variante Alta and the drop
// through Rivazza 1 and 2 back to the line. Checked against Wikipedia (4.909 km; the OSM loop
// reads 4910 m). OSM maps every piece with its corner number, the circuit's fences and walls, the
// stands, the pit lane, the river Santerno and the park (Parco delle Acque Minerali) inside the
// lap with its trees; the gravel traps are laid (tools/scratch/gm-imextras.mjs). The ground
// rises and falls: SRTM 30 m heights fitted as 12 hills (36 m on the lap). North up.
import { IMOLA_VENUE } from "./venues/imola.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level } from "../types.ts";

// the venue's name (a parody of Imola, one entry in NOTES.md's register), in one place
export const IMOLASSES = 'Imolasses';

export const IMOLA_SPEC: VenueSpec = {
  id: 'imola',
  data: IMOLA_VENUE,
  share: 0.5,
  // m: the real road (12-14 m)
  realRoadM: 14,
  calibrate: { layout: 'gp', realLapM: 4909 },
  // the start line on the pit straight (the mapped pit lane runs along it), the grid behind it
  start: [-108.5, -58.2],
  startOnLine: true,
  pitLane: 'Pit Lane',
  minR: 10,
  // real m (scaled with the map): the lap's SRTM 30 m heights (36 m at Tosa's foot, 72 m on the
  // climb to Piratella) fitted greedily as 12 hills (rms 1.2 m on the lap)
  hills: [
    { kind: 'hump', x: 100, y: 850, r: 1500, h: 38.3 },
    { kind: 'dip', x: 300, y: -150, r: 450, d: 18.5 },
    { kind: 'hump', x: 850, y: 550, r: 700, h: 32.9 },
    { kind: 'hump', x: -600, y: 850, r: 450, h: 11.4 },
    { kind: 'dip', x: -450, y: 350, r: 700, d: 7.7 },
    { kind: 'hump', x: -1000, y: 850, r: 200, h: 10.8 },
    { kind: 'dip', x: -800, y: 600, r: 200, d: 6 },
    { kind: 'hump', x: 100, y: 700, r: 450, h: 29.7 },
    { kind: 'dip', x: 700, y: -150, r: 300, d: 5.1 },
    { kind: 'hump', x: -500, y: 800, r: 300, h: 3.7 },
    { kind: 'dip', x: -300, y: 350, r: 100, d: 13.4 },
    { kind: 'hump', x: 700, y: 100, r: 100, h: 6.5 },
  ],
  banks: [],
  boards: [
    { at: [-949, 813], label: 'PIRRELLY' },
    { at: [843, -112], label: 'FIRESTONED' },
    { at: [-749, 602], label: 'GOOD YEAH' },
    { at: [241, 362], label: 'DUNFLOP' },
    { at: [-108.5, -58.2], label: 'IMOLASSES' },
  ],
  // the first Italian Grand Prix here was 1980 (the circuit opened 1953)
  seed: 1953,
  // two mapped buildings overlap on the Rivazza side: the smaller moved clear
  finish: { move: [{ at: [448, 30], by: [-4, -6] }] },
  followRails: true,
  mixFences: true,
  trees: 900,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const IMOLA_LEVELS: Level[] = [
  { id: 'imola', name: IMOLASSES, venue: IMOLASSES,
    _lap: () => venueLap(IMOLA_SPEC, 'gp'),
    _build: () => venueLevel(IMOLA_SPEC, 'gp', 'imola', IMOLASSES) } as Level,
];
