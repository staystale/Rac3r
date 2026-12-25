// world/levels/rangiers.ts - LES DANGLERS (Saint-Ursanne - Les Rangiers; ?moreclimbs; a working
// name, a parody: the owner picks), the long European championship hill climb (Jura, Switzerland):
// the real course traced from OpenStreetMap (venues/rangiers.ts, tools/spikestrace.mjs --venue
// rangiers: the road from just past the Saint-Ursanne motorway junction up to the col) at HALF
// SIZE as Spikes Peak and the WRC stages are - 2.6 km of the real 5.2 km, 151 m up of the real
// ~300 (a mean 5.8 %, the real grades kept), the road fast and sweeping with four hairpins
// (8.8-9.3 m radius) near its middle. Built as Shelsley Squalls (shelsley.ts buildWoodedClimb)
// as a Jura mountain road: spruce woods thinned to clearings, no climb inside a hairpin
// (hairpinrise.ts), crowds at two hairpins and the finish. What the player is meant to fail at:
// keeping speed through the long sweepers and braking for the hairpins. North up.
import { buildWoodedClimb } from './shelsley.ts';
import { RANGIERS_RISE, RANGIERS_ROAD } from './venues/rangiers.ts';
import type { Level } from '../types.ts';

// the spectators: m along the road, side (+1 the left), m past the edge, m long
const RANGIERS_CROWDS: [number, number, number, number][] = [[1336, -1, 10, 10],
  [1580, -1, 10, 10], [2560, -1, 14, 14]];

// the country: Jura spruce woods and pasture - half the valley's trees, none across the map
const RANGIERS_WOODS = { density: 0.5, farWoods: false };

/**
 * Builds LES DANGLERS (?moreclimbs; on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildRangiers(): Level {
  return buildWoodedClimb({ id: 'les-danglers', name: 'Les Danglers', road: RANGIERS_ROAD,
    rises: RANGIERS_RISE, crowds: RANGIERS_CROWDS, woods: RANGIERS_WOODS, hairpinRise: true });
}
