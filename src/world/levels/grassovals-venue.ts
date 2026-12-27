// world/levels/grassovals-venue.ts - TWO LOOSE-SURFACE SHORT OVALS (?grassovals; launchable by
// level id only, never in a menu): ten grass championships share one 443 m grass oval, these two
// give the loose-surface races a different place, each its own surface and its own dressing.
// 1. THE SPEEDWAY NIGHT: a temporary shale oval laid round the pitch of a big modern stadium (the
// British Speedway Grand Prix is run on one at Cardiff's stadium), here the Wobbly Stadium's own
// stands and roof by import (venues/wobbly.ts), 471 m, anticlockwise, dark red-grey shale (a look:
// it drives as dirt), an air fence round the outside, pit tents and a grader, floodlights lit.
// 2. THE GRASS MEETING: a present-day grass-track day in the natural bowl of farmland where Brands
// Hatch began (a kidney of about three-quarters of a mile, anticlockwise: Wikipedia), 559 m, short
// grass with dirt worn into the bends and random patches (grass-track.ts, reused), banks of
// standing spectators, a paddock field, gazebos, bales, hedges and oaks.
// The ground off the road is grass under both (the venue's base); no cover (rain, mud, snow) is
// laid by the level, so the weather's own lies on the surfaces above. The speedway starts at 22:00,
// the meeting at 15:00 (Level.hour). North up. Names are placeholders.
import { WOBBLY_VENUE, WOBBLY_FLAGS } from "./venues/wobbly.ts";
import { kidneyLoop, loopData, loopLengthM, offsetAt, ovalLoop } from "./venues/grassgeo.ts";
import { sharesOf, speedwayBoards, speedwayLitter, speedwayProps } from "./venues/grassdress.ts";
import { meetBanks, meetHedges, meetLitter, meetParked, meetProps, meetRows }
  from "./venues/grassmeet.ts";
import { venueLap, venueLevel } from "../venue.ts";
import type { VenueSpec } from "../venue.ts";
import type { Level, Paint, Point } from "../types.ts";

const SPEEDWAY_LOOP = ovalLoop(36, 52);
const MEET_LOOP = kidneyLoop({ halfLength: 116, halfWidth: 64, dent: 50, dentWidth: 0.8,
  skew: 0.1, tilt: 0.2 });

/**
 * A painted line along a lap at an offset (the grooming): a groove, a berm of thrown shale.
 * @param loop the lap
 * @param offsetM m to the outside
 * @param ink the colour
 * @param tone how strongly it shows (0-1)
 * @param width its width, m
 * @returns the mark
 */
function lapLine(loop: Point[], offsetM: number, ink: string, tone: number, width: number): Paint {
  const pts = sharesOf(0, 1, 160).map((share) => offsetAt(loop, share, offsetM).at);
  return { kind: 'line', x: pts[0][0], y: pts[0][1], pts, lw: width, tone, ink };
}

export const SPEEDWAY_SPEC: VenueSpec = {
  id: 'grassoval-speedway',
  // (the stands round the bowl, open: no roof ring, as Old Wobbly: the whole track seen)
  data: { ...WOBBLY_VENUE, ...loopData(SPEEDWAY_LOOP, 'oval', 'dirt'), tyres: [], rails: [],
    buildings: [] },
  share: 1,
  realRoadM: 13,
  calibrate: { layout: 'oval', realLapM: Math.round(loopLengthM(SPEEDWAY_LOOP)) },
  start: [0, 52],
  rollingStart: true,
  minR: 10,
  trace: { oval: { passes: 2, kern: 2 } },
  hills: [],
  banks: [],
  roadArt: 'shale',
  // the air fence round the outside, 2 m past the road's edge, in a sponsor's colour
  ovalWall: { layout: 'oval', gapM: 2.05, kind: 'wall', col: '#f0a020' },
  followRails: true,
  innerKerb: { width: 1.2, h: 0.06, lineM: 1 },
  boards: speedwayBoards(SPEEDWAY_LOOP),
  landmarks: [...WOBBLY_FLAGS, ...speedwayProps(SPEEDWAY_LOOP)],
  litter: speedwayLitter(),
  parked: [{ at: [44, 18], rot: 0.4, car: 'tractor' }],
  seed: 1929,
  runoffM: 3,
  trees: 0,
  bushless: true,
  // the pitch's mown stripes inside the oval
  mown: [{ at: [0, 0], pxM: 6, rows: Array.from({ length: 11 }, () => '#.#.#.#.#.#.#.#.#.') }],
  paint: [lapLine(SPEEDWAY_LOOP, -3.2, '#e8c9bd', 0.22, 1.2),
    lapLine(SPEEDWAY_LOOP, 1.4, '#1a1210', 0.28, 2.4),
    lapLine(SPEEDWAY_LOOP, 5.4, '#9a7a70', 0.24, 1.4)],
};

export const MEET_SPEC: VenueSpec = {
  id: 'grassoval-meet',
  data: { ...WOBBLY_VENUE, stands: [], buildings: [], tyres: [], rails: [],
    ...loopData(MEET_LOOP, 'lap'), ...meetRows(MEET_LOOP) },
  share: 1,
  realRoadM: 13,
  calibrate: { layout: 'lap', realLapM: Math.round(loopLengthM(MEET_LOOP)) },
  start: [0, 66],
  rollingStart: true,
  minR: 14,
  trace: { lap: { passes: 4, kern: 3 } },
  // the natural bowl: the middle of the field a few metres down
  hills: [{ kind: 'dip', x: 0, y: 0, r: 110, d: 2.6 }],
  banks: meetBanks(MEET_LOOP),
  grassBase: true,
  // a post-and-rail fence round the field's racing side
  ovalWall: { layout: 'lap', gapM: 3, kind: 'woodfence' },
  followRails: true,
  kerbless: true,
  boards: [],
  landmarks: meetProps(MEET_LOOP),
  litter: meetLitter(MEET_LOOP),
  parked: meetParked(MEET_LOOP),
  // the worn way: two pale-straw wheel ruts and the paler band between them, straights and bends
  paint: [lapLine(MEET_LOOP, 0, '#cdbf86', 0.22, 6),
    lapLine(MEET_LOOP, -1.9, '#8f7a46', 0.5, 1.4), lapLine(MEET_LOOP, 1.9, '#8f7a46', 0.5, 1.4)],
  seed: 1926,
  runoffM: 3,
  trees: 10,
  bushless: true,
  pads: meetHedges(MEET_LOOP),
};

// the two names, in one place: the speedway's is the owner's; the meeting's is a PLACEHOLDER until
// he names it
const SPEEDWAY_NAME = 'Shale Night', MEET_NAME = 'Grass Meeting (name open)';

// the two levels - built on first use (world/load.ts buildLevel); never in a menu list
export const GRASSOVAL_LEVELS: Level[] = [
  { id: 'grassoval-speedway', name: SPEEDWAY_NAME, venue: SPEEDWAY_NAME,
    hour: 22, _lap: () => venueLap(SPEEDWAY_SPEC, 'oval'),
    _build: () => ({ ...venueLevel(SPEEDWAY_SPEC, 'oval', 'grassoval-speedway', SPEEDWAY_NAME),
      hour: 22 }) } as Level,
  { id: 'grassoval-meet', name: MEET_NAME, venue: MEET_NAME,
    hour: 15, _lap: () => venueLap(MEET_SPEC, 'lap'),
    _build: () => ({ ...venueLevel(MEET_SPEC, 'lap', 'grassoval-meet', MEET_NAME),
      hour: 15 }) } as Level,
];
