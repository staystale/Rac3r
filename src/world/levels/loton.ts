// world/levels/loton.ts - LOTION PARK (Loton Park; ?moreclimbs; a working name), the Shropshire
// park hill climb: the real course traced from OpenStreetMap (venues/loton.ts, the park's one
// raceway way, tools/shelsleytrace.mjs --venue loton: its first 190 m the paddock road and its last
// loop the way back, both dropped) at FULL SIZE - 1,346 m (the event's ~1,350 m), 41.5 m up (a mean
// 3.1 %, steepest ~11 %); it climbs, dips ~17 m, then climbs the long way up. A right hairpin at
// ~330-370 m, a left at ~900-990 m and a right after it. Built as Shelsley Squalls (shelsley.ts
// buildWoodedClimb) in parkland: scattered park trees, no woods across the map. What the player is
// meant to fail at: the hairpin, and the speed carried out of the dip. North up.
import { buildWoodedClimb } from './shelsley.ts';
import { LOTON_RISE, LOTON_ROAD } from './venues/loton.ts';
import type { Level } from '../types.ts';

// the spectators: m along the road, side (+1 the left), m past the edge, m long
const LOTON_CROWDS: [number, number, number, number][] = [[350, -1, 12, 10],
  [944, 1, 12, 10], [1040, -1, 12, 9]];

// the country: a park - specimen trees scattered, no woods across the map
const LOTON_WOODS = { density: 0.3, farWoods: false };

/**
 * Builds LOTON PARK (?moreclimbs; on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildLoton(): Level {
  return buildWoodedClimb({ id: 'lotion-park', name: 'Lotion Park', road: LOTON_ROAD,
    rises: LOTON_RISE, crowds: LOTON_CROWDS, woods: LOTON_WOODS });
}
