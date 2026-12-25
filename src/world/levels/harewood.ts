// world/levels/harewood.ts - HAIRWOOD HILL (Harewood; ?moreclimbs; a working name), the longest
// English hill climb (Yorkshire, the Harewood estate): the real course traced from OpenStreetMap
// (venues/harewood.ts: the fifteen raceway ways chained, tools/shelsleytrace.mjs --venue harewood)
// at FULL SIZE - 1,432 m (the event's ~1,450 m), 45.8 m up (a mean 3.2 %, steepest ~12 % over 100
// m): it drops ~17 m through the first 300 m before the long climb. Twisty: ten corners, the Esses
// at ~280-470 m, a left at ~550-600 m, a hairpin right at ~870-910 m, Farmhouse Bend at ~1030-1120
// m and the big right of the Quarry at ~1320-1420 m. Built as Shelsley Squalls (shelsley.ts
// buildWoodedClimb) on open parkland hillside: scattered trees, no woods across the map. What the
// player is meant to fail at: staying tidy through the Esses and the length of it. North up.
import { buildWoodedClimb } from './shelsley.ts';
import { HAREWOOD_RISE, HAREWOOD_ROAD } from './venues/harewood.ts';
import type { Level } from '../types.ts';

// the spectators: m along the road, side (+1 the left), m past the edge, m long
const HAREWOOD_CROWDS: [number, number, number, number][] = [[320, -1, 12, 10],
  [420, -1, 12, 9], [1070, 1, 12, 10], [1370, -1, 14, 12]];

// the country: open estate parkland and hillside - scattered trees, no woods across the map
const HAREWOOD_WOODS = { density: 0.25, farWoods: false };

/**
 * BUILDS HAIRWOOD HILL (?moreclimbs; on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildHarewood(): Level {
  return buildWoodedClimb({ id: 'hairwood-hill', name: 'Hairwood Hill', road: HAREWOOD_ROAD,
    rises: HAREWOOD_RISE, crowds: HAREWOOD_CROWDS, woods: HAREWOOD_WOODS });
}
