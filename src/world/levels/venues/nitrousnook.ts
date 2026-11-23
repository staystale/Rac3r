// nitrousnook.ts - PLACEHOLDER until tools/scratch/_nitrousdata.mjs writes this file (laid on the
// laptop in PC mode, no node: the generator runs on the PC, job c34). Empty, so the level behind
// ?nitrousnook is not built from it; every export the level reads is here. Edit the generator,
// not this file.
import type { Bump } from '../../types.ts';
import type { VenueData, VenueSpec } from '../../venue.ts';

export const NITROUS_VENUE: VenueData = {
  pieces: [],
  layouts: { rx: [], joker: [] },
  pitLanes: [],
  roads: [],
  footbridges: [],
  dirt: [],
  karting: [],
  tunnels: [],
  traps: [],
  tyres: [],
  stands: [],
  buildings: [],
  paddocks: [],
  woods: [],
  homes: [],
  rails: [],
};

// the floodlight pylons round the lap and the joker (VenueSpec.landmarks)
export const NITROUS_FLOODS: NonNullable<VenueSpec['landmarks']> = [];

// the event's flags along the front of the stands (VenueSpec.landmarks)
export const NITROUS_FLAGS: NonNullable<VenueSpec['landmarks']> = [];

// the litter behind the barriers (VenueSpec.litter)
export const NITROUS_LITTER: NonNullable<VenueSpec['litter']> = [];

// the dressing pass's props and loose objects
export const NITROUS_DRESS: NonNullable<VenueSpec['landmarks']> = [];
export const NITROUS_DRESS_LITTER: NonNullable<VenueSpec['litter']> = [];

// the gap jump over the track: the kicker (a ramp) and the landing (a table), game m
export const NITROUS_JUMP: Bump[] = [];

// the lap's length as laid, m (VenueSpec.calibrate)
export const NITROUS_LAP_M = 1;
