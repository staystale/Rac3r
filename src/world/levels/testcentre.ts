// world/levels/testcentre.ts - THE TEST CENTRE (behind ?tcmap=1): a UK learner-driver test
// centre and training ground, 600 x 450 m of tarmac roads, car parks and open areas, laid as data
// (the tc* files). Drive on the left.
//   - the OUTER RING (the level's subtrack: lap timer, RESET and the racing line come with it),
//     clockwise, 8 m wide, about 1.5 km, through four roundabouts (R1 top, R4 east, R2 bottom, R5
//     west);
//   - the spine and the cross road meet in R3; 8 roundabouts in all (R1-R7 and a mini roundabout);
//   - north-west: the learner's office and cafe, the forecourt (start boxes), car park A (80
//     FORWARD bays), a turn-in-the-road stub; the ZEBRA crossing on the cross road's west leg;
//   - north-east: car park B (56 REVERSE bays) and the supermarket's car park (132 forward bays);
//   - south-east: Park Street (46 PARALLEL bays, both sides) and the CONED COURSE (slalom, gates,
//     a coned reverse box); the HILL START on the cross road's east leg (a table bump whose
//     steepest 8 % is the painted stop box);
//   - south-west: the wet SKID PAN (80 m wide) on its tarmac apron;
//   - west: a residential loop (Oak Close: two T-junctions, a mini roundabout) and Elm Road (40
//     parallel bays); east: a dual carriageway with two slip roads and a turn-round roundabout at
//     each end.
// Bays are data (Level.bays: rect, heading, kind, lot; painted from the same rows); nothing reads
// them yet. WHAT IT IS MEANT TO FAIL YOU AT: roundabouts, tight bays, the hill, the pan, cones.
// It is a road, not a race track: no race kerbs, gravel or stands. The base under the pan's wet
// surface is its tarmac apron; the ground between the roads is short grass.
import { SURFACES } from '../surfaces.ts';
import { createSubtrack } from '../subtrack.ts';
import { solidsFromProps } from '../barriers.ts';
import { TEST_TRACK_BUSHES } from './bushes.ts';
import { ALL_ROWS, FULL_SHARE } from './tcparks.ts';
import { baysOf, paintOf, fillBays } from './tcbays.ts';
import { allLanes, ringPoints, ROAD_M } from './tcroads.ts';
import { areaBumps, areaPaint, areaZones, coneCourse, reverseSlalomCones } from './tcareas.ts';
import { roadMarkings } from './tcmarks.ts';
import { testCentreLearners } from './tclearners.ts';
import { FIX } from '../../core/fixes.ts';
import { missionCones, missionPaintOf, reserveMissionBays } from '../../missions/testcentre.ts';
import { signProps, streetLamps, islandChevrons } from './tcsigns.ts';
import { buildingProps, dressBarriers, hedgeBeds, treeProps } from './tcdress.ts';
import type { Level } from '../types.ts';

/** The level's name (its loading screen's title). */
export const TEST_CENTRE_NAME = 'TEST CENTRE';

// m: the floor's half sizes (the map is 600 x 450); the parked cars' chance seed
const FLOOR_HALF_X_M = 300, FLOOR_HALF_Y_M = 225, PARKED_SEED = 31;
// the start: the ring's top straight, in the left (north) lane, heading east, 12 m before the line
const SPAWN = { x: -80, y: -167, heading: 0 };

/**
 * Builds the TEST CENTRE (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildTestCentre(): Level {
  const ring = createSubtrack(ringPoints(), ROAD_M, [], [], true);
  const lanes = allLanes();
  const bays = baysOf(ALL_ROWS);
  // (urban roads: no painted edge lines on the ring, which would run across every junction)
  ring.noLines = true;
  const marks = roadMarkings(ring);
  const props = [...buildingProps(), ...signProps(marks.entries), ...islandChevrons(),
    ...treeProps(lanes, ring)];
  fillBays(bays, FULL_SHARE, PARKED_SEED);
  // (?tcmissions: the missions' own bays stay free, with a car on each side)
  if (FIX.tcmissions) reserveMissionBays(bays);
  return {
    id: 'testcentre', name: TEST_CENTRE_NAME, coneCount: true,
    base: SURFACES.grassShort, subtrack: ring, lanes, zones: areaZones(), bumps: areaBumps(),
    paint: [...marks.paint, ...paintOf(ALL_ROWS), ...areaPaint(!FIX.tcmissions),
      // (?tcmissions: the goals the missions paint on the road, as data: missions/testcentre.ts)
      ...(FIX.tcmissions ? missionPaintOf('testcentre') : [])], boards: [], seams: false,
    // (?tcmissions: mission 4's own cones in place of the apron's old slalom, gates and box)
    cones: FIX.tcmissions ? missionCones(reverseSlalomCones()) : coneCourse(), props,
    solids: solidsFromProps(props),
    barriers: dressBarriers(),
    lamps: streetLamps(ring), bays,
    // (?tctraffic: the learner traffic; off, the level is as it was)
    ...(FIX.tctraffic ? { learners: testCentreLearners() } : {}),
    bushes: { ...TEST_TRACK_BUSHES, every: 0, band: [0, 0], clear: 0, beds: hedgeBeds() },
    spawn: SPAWN,
    bounds: { x0: -FLOOR_HALF_X_M, x1: FLOOR_HALF_X_M, y0: -FLOOR_HALF_Y_M, y1: FLOOR_HALF_Y_M },
    floor: Math.max(FLOOR_HALF_X_M, FLOOR_HALF_Y_M),
  };
}
