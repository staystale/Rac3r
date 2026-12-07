// game/crowdscene.ts - WHAT THE CROWD SOUND NEEDS OF THE GAME (audiocrowdwind.ts):
//  - STADIUM START: a level with a grandstand prop ('grandstand' / 'stadium_grandstand'). At the
//    START of a race there the share is 1 from the level fly-in (the zoom in; game.start is on
//    while it plays) through the countdown to the green, then falls to 0 over STADIUM_FADE_S of
//    race clock. Never in the menu demo, behind the loading screen, or on the endless highway.
//  - CROWDS BY DISTANCE (owner 12-06: "if your car is close to the stadium too / near a crowd fade
//    in n out with distance"): the metres from the player's car to the nearest crowd source: a
//    'crowd' prop (the stages' hairpins and jumps, the venues' crowds) by its centre, a
//    grandstand by its NEAREST EDGE (a stand is 36 m long or more: from its middle the car would
//    be 'far' while driving along it). In a session only, never in the menu or behind the
//    loading screen.
import { game, shared } from './state.ts';
import { loadingNow } from './loading.ts';
import { LEVEL, PROPS } from '../world/state.ts';
import { STADIUM_FADE_S } from '../audiocrowdwind.ts';
import type { CrowdScene } from '../audiocrowdwind.ts';
import type { Prop } from '../world/types.ts';

// the level's answers, kept per level (PROPS is the level's own array)
let seenProps: Prop[] | null = null;
let hasStands = false;
let crowds: Prop[] = [];
let stands: Prop[] = [];

/** Reads the level's props once per level. */
function readProps(): void {
  if (seenProps === PROPS) return;
  seenProps = PROPS;
  hasStands = PROPS.some((prop) => prop.kind === 'grandstand'
    || prop.kind === 'stadium_grandstand');
  crowds = PROPS.filter((prop) => prop.kind === 'crowd');
  stands = PROPS.filter((prop) => prop.kind === 'grandstand'
    || prop.kind === 'stadium_grandstand');
}

/**
 * The stadium start's share of the crowd.
 * @returns 0..1
 */
export function stadiumShare(): number {
  readProps();
  const start = game.start;
  if (!hasStands || shared.mode !== 'session' || !shared.started || LEVEL.endless
    || loadingNow() || !start.on) return 0;
  if (!start.green) return 1;
  return Math.max(0, 1 - (start.t - start.tGreen) / STADIUM_FADE_S);
}

/**
 * Metres from a point to a grandstand's nearest edge (its box: w along its rot, h across).
 * @param stand the grandstand prop
 * @param x metres
 * @param y metres
 * @returns metres (0 inside)
 */
export function standEdgeDistance(stand: Prop, x: number, y: number): number {
  const rot = stand.rot || 0, cos = Math.cos(rot), sin = Math.sin(rot);
  const dx = x - stand.x, dy = y - stand.y;
  const along = Math.abs(dx * cos + dy * sin) - (stand.w || 36) / 2;
  const across = Math.abs(-dx * sin + dy * cos) - (stand.h || 7.5) / 2;
  return Math.hypot(Math.max(0, along), Math.max(0, across));
}

/**
 * Metres from a point to the nearest crowd source: a spectator crowd's centre or a grandstand's
 * nearest edge.
 * @param x metres
 * @param y metres
 * @returns metres (Infinity with none)
 */
export function crowdDistance(x: number, y: number): number {
  readProps();
  let best = Infinity;
  for (const crowd of crowds) best = Math.min(best, Math.hypot(crowd.x - x, crowd.y - y));
  for (const stand of stands) best = Math.min(best, standEdgeDistance(stand, x, y));
  return best;
}

/**
 * The crowd scene now.
 * @returns the share and the distance
 */
export function crowdSceneNow(): CrowdScene {
  return { stadium: stadiumShare(),
    crowdM: shared.mode === 'session' && !loadingNow() ? crowdDistance(game.car.x, game.car.y)
      : Infinity };
}

/**
 * Whether the level has a grandstand (a stadium venue: its finish cheer is the stadium's).
 * @returns true with a stand
 */
export function levelHasStands(): boolean {
  readProps();
  return hasStands;
}
