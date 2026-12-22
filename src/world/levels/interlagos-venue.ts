// world/levels/interlagos-venue.ts - the INTERLAGOS circuit, a NEW venue (world/venue.ts; the world
// championship circuits): the Autodromo Jose Carlos Pace (Sao Paulo, Brazil), the Grand Prix
// circuit (4.309 km, anticlockwise), from OpenStreetMap (venues/interlagos.ts) at 1/2 of real
// length with the 14 m road: the pit straight downhill to the Senna S, the Curva do Sol, the Reta
// Oposta up the far side, the Descida do Lago, the Ferradura and Laranjinha, the Pinheirinho
// hairpin, the Bico de Pato, the Mergulho, the Juncao and the Subida dos Boxes back up to the
// line. Checked against Wikipedia (4.309 km, 15 corners; the OSM loop reads 4313 m). OSM maps
// every piece with its corner number, the circuit's catch fences and walls, the pavilion along
// the pits and the map's stands and woods; the pit lane (the map's own way runs on over half the
// lap), the extra grandstands and the gravel traps are laid (tools/scratch/gi-ilextras.mjs). The
// bowl is hilly: SRTM 30 m heights fitted as 12 hills (43 m from the Descida do Lago to the
// pits). North up.
import { INTERLAGOS_VENUE } from "./venues/interlagos.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level } from "../types.ts";

// the venue's name (a parody of Interlagos, one entry in NOTES.md's register), in one place
export const INTERLAGOON = 'Interlagoon';

export const INTERLAGOS_SPEC: VenueSpec = {
  id: 'interlagos',
  data: INTERLAGOS_VENUE,
  share: 0.5,
  // m: the real road (13-15 m)
  realRoadM: 14,
  calibrate: { layout: 'gp', realLapM: 4309 },
  // the start line on the pit straight, the grid behind it up the straight
  start: [-32, 5],
  startOnLine: true,
  pitLane: 'Pit Lane',
  minR: 10,
  // real m (scaled with the map): the lap's SRTM 30 m heights (745 m at the Descida do Lago's
  // foot, 788 m on the pit straight) fitted greedily as 12 hills (rms 1.2 m on the lap)
  hills: [
    { kind: 'hump', x: -250, y: 150, r: 1500, h: 39.9 },
    { kind: 'dip', x: 300, y: -250, r: 450, d: 19.5 },
    { kind: 'hump', x: -250, y: -800, r: 700, h: 30.6 },
    { kind: 'hump', x: -250, y: 350, r: 700, h: 10.3 },
    { kind: 'dip', x: 400, y: -500, r: 300, d: 5.7 },
    { kind: 'hump', x: 600, y: -200, r: 300, h: 6.9 },
    { kind: 'hump', x: -200, y: -450, r: 200, h: 24.2 },
    { kind: 'hump', x: -150, y: -200, r: 100, h: 29.2 },
    { kind: 'dip', x: 50, y: -250, r: 200, d: 6.6 },
    { kind: 'dip', x: 50, y: -500, r: 150, d: 5.5 },
    { kind: 'hump', x: 250, y: -200, r: 100, h: 11.5 },
    { kind: 'dip', x: 100, y: -200, r: 100, d: 10.1 },
  ],
  banks: [],
  boards: [
    { at: [-92, -264], label: 'PIRRELLY' },
    { at: [449, 76], label: 'FIRESTONED' },
    { at: [213, -249], label: 'GOOD YEAH' },
    { at: [278, -527], label: 'DUNFLOP' },
    { at: [-32, 5], label: 'INTERLAGOON' },
  ],
  // the first Brazilian Grand Prix here was 1973
  seed: 1973,
  followRails: true,
  mixFences: true,
  trees: 900,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const INTERLAGOS_LEVELS: Level[] = [
  { id: 'interlagos', name: INTERLAGOON, venue: INTERLAGOON,
    _lap: () => venueLap(INTERLAGOS_SPEC, 'gp'),
    _build: () => venueLevel(INTERLAGOS_SPEC, 'gp', 'interlagos', INTERLAGOON) } as Level,
];
