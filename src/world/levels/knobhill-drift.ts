import { venueLap } from "../venue.ts";
import { KNOBHILL_SPEC } from "./knobhill-venue.ts";
import { venueDriftLevel } from "./venuedrift.ts";
import type { VenueDrift } from "./venuedrift.ts";
import type { Level } from "../types.ts";
// =============================================================================================
// KNOBHILL THE HILL - a parody of Knockhill's drift layout (the British drift championship's
// round there): the SAME ROAD, ground, hills, stands and scenery as Knobhill Circuit
// (knobhill-venue.ts, the venue's own data, not traced again), driven as a drift event. The
// lap is the circuit's, from the pit straight's crest; the JUDGED SECTION is the real one's
// (READ, Drifted's round report: the launch over the blind crest into Duffus Dip's apex, the
// rear clip after it, the right-hander Scotsman, on the throttle toward the end of the section):
// Duffus Dip, Leslie's and Scotsman each with a clipping ring, three cones on the inside and an
// outer zone. The rest of the lap (Butcher's to the hairpin) is the run-back and scores nothing.
// INTENDED FAILURE: Duffus Dip drops away after a crest (speed carries the car wide to the outer
// armco), Leslie's is a gentle bend where the angle runs out, Scotsman needs a late
// transition from Leslie's.
// =============================================================================================
const DRIFT_ID = 'knobhill-drift';
export const KNOBHILL_DRIFT_NAME = 'Knobhill The Hill';
const KNOBHILL_DRIFT: VenueDrift = {
  spec: KNOBHILL_SPEC, layout: 'circuit', id: DRIFT_ID, name: KNOBHILL_DRIFT_NAME,
  // Duffus Dip's first point to Scotsman's last (venues/knobhill.ts, real m)
  sectionFrom: [197.5, -255.7], sectionTo: [415.2, -102.7], leadM: 10,
  // down to a 20 deg turn: Leslie's is a gentle bend
  kerbOpts: { maxR: 70, exitR: 0, width: 2.0, minTurn: 20, mergeGap: 12 },
};

export const KH_DRIFT_LEVELS: Level[] = [
  ({ id: DRIFT_ID, name: KNOBHILL_DRIFT_NAME, venue: 'Knobhill',
    _lap: () => venueLap(KNOBHILL_SPEC, 'circuit'),
    _build: () => venueDriftLevel(KNOBHILL_DRIFT) } as Level),
];
