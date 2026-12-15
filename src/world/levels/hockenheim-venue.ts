// world/levels/hockenheim-venue.ts - HOCKENHEEM, a NEW venue (world/venue.ts; the world
// championship circuits): the Hockenheimring (Germany), the GP layout since 2002 (4.574 km), from
// OpenStreetMap (venues/hockenheim.ts) at 1/2 of real length with the 13 m road: the start
// straight and the
// Sudkurve, Turn 1 (Nordkurve, Ravenol-Kurve), the Bernie-Ecclestone-Kurve, the Parabolika's long
// straight out to the Spitzkehre hairpin, back down the Parabolika to the Mobil 1 Kurve, the
// Sachs-Kurve and into the Motodrom's stadium. Checked against Wikipedia (the GP circuit 4.574 km;
// the OSM loop reads 4570 m). The pit lane beside the start straight, OSM's grandstands, buildings,
// paddocks, woods and barriers. EU-DEM heights (25 m) fitted as 6 hills (rms 1.1 real m on the
// lap): the stadium lowest, the Parabolika 15 m above it. North up.
import { HOCKENHEIM_VENUE } from "./venues/hockenheim.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level } from "../types.ts";

// the venue's name (a parody of Hockenheim, one entry in NOTES.md's register), in one place
export const HOCKENHEEM = 'Hockenheem';

export const HOCKENHEIM_SPEC: VenueSpec = {
  id: 'hockenheim',
  data: HOCKENHEIM_VENUE,
  share: 0.5,
  // m: the real road (12-15 m on the aerial photographs)
  realRoadM: 15,
  calibrate: { layout: 'gp', realLapM: 4574 },
  start: [-598.9, 209.4],
  startOnLine: true,
  pitLane: 'Pit Lane',
  minR: 10,
  // real m (scaled with the map): EU-DEM 25 m fitted as 6 hills (rms 1.1 m on the lap)
  hills: [
    { kind: 'hump', x: 300, y: -400, r: 1500, h: 16.2 },
    { kind: 'dip', x: -300, y: 200, r: 300, d: 4.5 },
    { kind: 'hump', x: -200, y: -400, r: 700, h: 2.7 },
    { kind: 'dip', x: 700, y: -200, r: 300, d: 4.4 },
    { kind: 'hump', x: -600, y: 400, r: 300, h: 2.9 },
    { kind: 'dip', x: -600, y: 100, r: 300, d: 2.1 },
  ],
  banks: [],
  // the boards on the barriers at the first corner, the hairpin, the stadium and the Parabolika
  boards: [
    { at: [-700, -60], label: 'PIRRELLY' },
    { at: [700, -300], label: 'FIRESTONED' },
    { at: [-420, 440], label: 'GOOD YEAH' },
    { at: [100, -170], label: 'HOCKENHEEM' },
  ],
  // the Hockenheimring opened in 1932
  seed: 1932,
  followRails: true,
  mixFences: true,
  trees: 2500,
};

// the one layout - built on first use (world/load.ts buildLevel)
export const HOCKENHEIM_LEVELS: Level[] = [
  { id: 'hockenheim', name: HOCKENHEEM, venue: HOCKENHEEM,
    _lap: () => venueLap(HOCKENHEIM_SPEC, 'gp'),
    _build: () => venueLevel(HOCKENHEIM_SPEC, 'gp', 'hockenheim', HOCKENHEEM) } as Level,
];
