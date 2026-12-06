// game/crowdscene.ts - WHAT THE CROWD SOUND NEEDS OF THE GAME (?crowdwind, audiocrowdwind.ts):
//  - STADIUM: a level with a grandstand prop ('grandstand' / 'stadium_grandstand': the circuits
//    and the stadiums have them, the rally stages do not). At the START of a race there the share
//    is 1 from the level fly-in (the zoom in; game.start is on while it plays) through the
//    countdown to the green, then falls to 0 over STADIUM_FADE_S of race clock. Never in the menu
//    demo, behind the loading screen, or on the endless highway.
//  - SPECTATORS: the metres from the player's car to the nearest 'crowd' prop (the stages'
//    hairpins, squares and jumps; the rallycross venues' crowds). Not on a level with grandstands:
//    the stadiums' own few crowds are not rally corners, their crowd is the start's.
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

/** Reads the level's props once per level. */
function readProps(): void {
  if (seenProps === PROPS) return;
  seenProps = PROPS;
  hasStands = PROPS.some((prop) => prop.kind === 'grandstand'
    || prop.kind === 'stadium_grandstand');
  crowds = PROPS.filter((prop) => prop.kind === 'crowd');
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
 * Metres from a point to the nearest spectator crowd.
 * @param x metres
 * @param y metres
 * @returns metres (Infinity with none)
 */
export function crowdDistance(x: number, y: number): number {
  readProps();
  let best = Infinity;
  if (hasStands) return best;
  for (const crowd of crowds) best = Math.min(best, Math.hypot(crowd.x - x, crowd.y - y));
  return best;
}

/**
 * The crowd scene now.
 * @returns the share and the distance
 */
export function crowdSceneNow(): CrowdScene {
  return { stadium: stadiumShare(),
    crowdM: shared.mode === 'session' ? crowdDistance(game.car.x, game.car.y) : Infinity };
}
