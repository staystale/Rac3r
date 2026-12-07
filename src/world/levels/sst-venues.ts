// world/levels/sst-venues.ts - STADIUM SUPER TRUCKS TRACKS (?sst=1, docs/specs/sst.md): the
// series' courses as levels, mostly the venues we have with JUMP RAMPS laid on their laps (the
// terrain's ramp bump: no new physics - the suspension's own airtime and landings) and no joker
// (the series has none). The first: L.A. LIVELY SST, the X Gayms' streets and lots round the
// arena (the real series raced the X Games): the venue's 923 m figure of eight, its joker lane and
// gap jump dropped, three ramps on its straights - the south street after the north-west corner,
// the avenue past the bridge, the north lot's dirt straight - each PAINTED RED at its lip (the
// terrain's own drawing), announced by a JUMP board and a crowd before it, landing on clear road
// (venues/sst-lalively.ts: measured). The fairness rule (owner): nothing invisible or unavoidable -
// a ramp is 8 m across on a 13 m road, so a truck can drive past it.
import { LALIVELY_SPEC, LA_LIVELY } from './lalively-venue.ts';
import { SST_LALIVELY_JUMPS, SST_LALIVELY_LIPS } from './venues/sst-lalively.ts';
import { venueLap } from '../venue.ts';
import { prepBumps } from '../terrain.ts';
import { rallycrossLevel } from './rallycross-venue.ts';
import { solidsFromProps } from '../barriers.ts';
import { trackKit } from './kit.ts';
import type { VenueSpec } from '../venue.ts';
import type { Level, Prop } from '../types.ts';

/** The course's name. */
export const SST_LALIVELY = `${LA_LIVELY} SST`;

// the event's name on the boards (the venue's X GAYMS boards read the trucks' own), in one place
const EVENT_BOARD = 'STADIUM TRUCKS';

// the venue with no joker (the series has none): its joker loop is not raced or built
const SST_LALIVELY_SPEC: VenueSpec = { ...LALIVELY_SPEC, id: 'sstlalively', joker: undefined,
  boards: LALIVELY_SPEC.boards.map((board) => board.label === 'X GAYMS'
    ? { ...board, label: EVENT_BOARD } : board) };

// m before a ramp's lip: its JUMP board stands, and its crowd; m off the road's middle: the board
// (between the road's edge, 6.5 m, and the barrier, 10.7 m) and the crowd (behind the barrier)
const BOARD_BEFORE_M = 34, CROWD_BEFORE_M = 8, BOARD_OFF_M = 8.5, CROWD_OFF_M = 15;

/**
 * The dressing of the ramps: a JUMP board before each, a crowd by its take-off.
 * @param level the built level
 * @returns the props
 */
function rampDress(level: Level): Prop[] {
  const kit = trackKit(level.subtrack!, 31, level.lanes || []);
  const props: Prop[] = [];
  SST_LALIVELY_LIPS.forEach((lip, index) => {
    props.push(kit.prop(lip - BOARD_BEFORE_M, BOARD_OFF_M, { kind: 'board', label: 'JUMP' }));
    const spot = kit.at(lip - CROWD_BEFORE_M, CROWD_OFF_M);
    if (kit.clear(spot.x, spot.y, 5)) {
      props.push(kit.prop(lip - CROWD_BEFORE_M, CROWD_OFF_M,
        { kind: 'crowd', w: 16, h: 4, n: 22, seed: 40 + index }));
    }
  });
  return props;
}

/**
 * The course as a level: the venue's lap with no joker and the series' ramps laid on it.
 * @returns the level
 */
function sstLalivelyLevel(): Level {
  const level = rallycrossLevel(SST_LALIVELY_SPEC, 'rx', 'sst-lalively', SST_LALIVELY);
  const dress = rampDress(level), props = [...(level.props || []), ...dress];
  return { ...level, props, solids: [...(level.solids || []), ...solidsFromProps(dress)],
    bumps: prepBumps([...(level.bumps || []), ...SST_LALIVELY_JUMPS]), streetLamps: true };
}

// built on first use (world/load.ts buildLevel)
export const SST_LEVELS: Level[] = [
  { id: 'sst-lalively', name: SST_LALIVELY, venue: LA_LIVELY,
    _lap: () => venueLap(SST_LALIVELY_SPEC, 'rx'), _build: sstLalivelyLevel } as Level,
];
