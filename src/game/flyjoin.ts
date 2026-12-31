// game/flyjoin.ts - WHERE THE LAND FLOWN OVER MEETS THE NEW LEVEL'S OWN (game/flyfields.ts): the
// join is laid along a line both lands have, past the strips the screen shows.
import { FIX } from '../core/fixes.ts';
import { FY0, FY1 } from '../world/bounds.ts';
import { farmlandFrom, joinedLand, landNow, linesFrom } from '../world/countryside.ts';
import type { LandLine } from '../world/countryside.ts';
import { TRAVEL_STEPS } from './flypath.ts';
import type { Trip } from './flytrip.ts';
import { game, shared } from './state.ts';

// s from the join being laid to the new light's coming in, as reckoned for the join's place, and
// the ms that takes
const LOOK_WAIT_S = 0.3;
export const LOOK_FADE_MS = 700;
// ?flyworld: how far before the screen a strip may still be painted again: so many times what a
// strip has taken on this device so far, within these s of flight
const REPAINT_TIMES = 6, REPAINT_LEAST_S = 0.7, REPAINT_MOST_S = 1.8;
// m: past a floor's edge the land is whole (hedges, crowns, the floor's edge band)
export const CLEAR_M = 20;
const JOIN_CLEAR_M = 150;
// lattice lines looked at on each side for the join
const JOIN_LINES = 12;

/** @returns the metres at which strips from an index on cover the whole screen */
export const coveredFrom = (one: Trip, index: number): number =>
  (index - 0.5) * one.size.stepM + one.size.highM / 2;

/** @returns the first strip in hand that is far enough ahead of the screen to be painted again */
function firstUnseen(one: Trip): number {
  const { size, plan } = one, { stats } = shared.renderer.flyView;
  const stripS = (stats.stripMs + stats.sheetMs) / Math.max(1, stats.stripsPainted) / 1000;
  const spareS = Math.max(REPAINT_LEAST_S, Math.min(REPAINT_MOST_S, REPAINT_TIMES * stripS));
  const ahead = one.layer.placeNow() + one.speed * plan.slow * spareS + size.highM / 2;
  return Math.min(one.nextStrip, Math.ceil(ahead / size.stepM + 0.5));
}

/** The shortest pair of like lines: of the land flown over and of the land round the level. */
function nearestPair(mine: LandLine[], theirs: LandLine[]): [LandLine, LandLine] {
  let best: [LandLine, LandLine] = [mine[0], theirs[0]], least = Infinity;
  for (const first of mine) for (const second of theirs) {
    const length = Math.abs(first.y - mine[0].y) + Math.abs(second.y - theirs[0].y);
    if (first.isLane !== second.isLane || length >= least) continue;
    least = length;
    best = [first, second];
  }
  return best;
}

// m past the screen's edge a car (with a trailer) has nothing of it on the screen
const CAR_CLEAR_M = 20;

/** @returns true when all the level's cars are behind the view for good (it is faster than any) */
export function isRacePast(one: Trip): boolean {
  const behind = one.metres - one.size.highM / 2;
  if (behind > one.exitM) return true;
  if (shared.hub) return false;
  const isPast = ({ y }: { y: number }) => one.path.metresAt(y) < behind - CAR_CLEAR_M;
  return isPast(game.car) && (game.ai ?? []).every(({ car }) => isPast(car));
}

// m of ground past the take-over's view shaded with it (the shading's grids wrap at 512 m)
const TAKE_OVER_AHEAD_M = 130;
// m past its place the take-over waits for that, at the most
const TAKE_OVER_WAIT_M = 60;

/**
 * A piece of the light and shade, and the water lying, that the first live view over the level come
 * to will show (on the strips' grids, which are the live view's from then on), also when it comes
 * later than planned.
 * @returns true while there was some to do
 */
export function warmTakeOver({ path, size, takeOver, layer }: Trip): boolean {
  const place = Math.max(takeOver, layer.placeNow());
  const { flyView } = shared.renderer, { x, y } = path.placeAt(place);
  const far = path.placeAt(place + TAKE_OVER_AHEAD_M).y, half = size.highM / 2;
  let isMade = false;
  path.inLand(() => flyView.inFarLand(() => {
    isMade = flyView.warmLand({ x0: x - size.wideM / 2, x1: x + size.wideM / 2,
      y0: Math.min(y, far) - half, y1: Math.max(y, far) + half });
  }));
  return !isMade;
}

/**
 * The last look before the live view takes over: nothing it shows is left to be made in its first
 * frame, or it has been waited for long enough (the strips do not last for ever).
 * @param one the trip
 * @param place where the fields are, m along the trip
 * @returns true when it may take over
 */
export const isTakeOverWarm = (one: Trip, place: number): boolean =>
  !warmTakeOver(one) || place > one.takeOver + TAKE_OVER_WAIT_M;

// m: a row of the shading's and the water's chunks (render/glshade.ts); ms of a piece of them
const CHUNK_ROW_M = 8, AHEAD_PIECE_MS = 2;
let aheadOf: Trip | null = null, aheadM = 0;

/**
 * A piece of the light and shade, and the water lying, of the land still to be flown over live,
 * from the take-over's view on to the landing's.
 * @returns true while there was some to do
 */
export function makeLandAhead(one: Trip): boolean {
  const { path, size, homeMetres } = one, { flyView } = shared.renderer, half = size.highM / 2;
  const until = performance.now() + AHEAD_PIECE_MS;
  if (aheadOf !== one) aheadM = one.takeOver + half;
  aheadOf = one;
  // (the weather still moves on the way to a race: its water may lie by the time it is reached)
  const isCoverDue = !!one.sky;
  let isWhole = true;
  path.inLand(() => {
    while (isWhole && aheadM < homeMetres + half && performance.now() < until) {
      const { x, y } = path.placeAt(aheadM);
      isWhole = flyView.makeAhead({ x0: x - size.wideM / 2, x1: x + size.wideM / 2, y0: y, y1: y },
        until, isCoverDue);
      if (isWhole) aheadM += CHUNK_ROW_M;
    }
  });
  return aheadM < homeMetres + half;
}

/** The landing starts: the level's race runs again, and its tyres change the ground. */
export function dropLandAhead(): void {
  aheadOf = null;
  shared.renderer.flyView.dropAhead();
}

/**
 * The land flown over is joined to the new level's own: past the strips painted so far, and off
 * the screen till the new look is in (the old strips show the land flown over to their end).
 */
export function layJoin(one: Trip): void {
  const { path, size, plan, home } = one, { way } = plan, land = landNow()!, leg = path.leg();
  const lineFrom = (metres: number) => path.placeAt(metres).y;
  // (where both are plain green fields: a dry or snowy level's own ground reaches further)
  const greenFrom = farmlandFrom(one.landFrom)
    ? Math.abs(leg.y0 - (way > 0 ? leg.land!.floor.y0 : leg.land!.floor.y1))
      + farmlandFrom(one.landFrom) : 0;
  const lookAt = Math.max(one.layer.placeNow(), coveredFrom(one, one.firstStrip))
    + one.speed * plan.slow * (LOOK_WAIT_S + LOOK_FADE_MS / 1000);
  // (?flyworld: the strips in hand well ahead of the screen are painted again, the join in them)
  const painted = FIX.flyworld ? (firstUnseen(one) - 0.5) * size.stepM
    : Math.max((one.nextStrip - 0.5) * size.stepM,
      Math.min(one.oldReach, lookAt) + size.highM / 2);
  const mine = linesFrom(leg.land!, lineFrom(Math.max(greenFrom, painted + CLEAR_M)), way,
    JOIN_LINES);
  // (far enough before the view for the take-over and the landing)
  const clear = Math.max(farmlandFrom(land), JOIN_CLEAR_M);
  const least = home.y + way * (one.landing[TRAVEL_STEPS] + size.highM + CLEAR_M);
  const start = way > 0 ? Math.max(FY1 + clear, least) : Math.min(FY0 - clear, least);
  const theirs = linesFrom(land, start, -way, JOIN_LINES);
  const [first, second] = nearestPair(mine, theirs);
  path.enter({ x: leg.x, y0: leg.y0 + second.y - first.y,
    land: joinedLand(leg.land!, first, land, second, way), viewY: home.y });
  if (FIX.flyworld) shared.renderer.flyView.newLand();
  one.joinAt = path.metresAt(second.y);
  one.homeMetres = path.metresAt(home.y);
  const joinStrip = Math.floor((one.joinAt - CLEAR_M) / size.stepM + 0.5);
  if (FIX.flyworld && joinStrip < one.nextStrip) {
    one.layer.dropFrom(joinStrip);
    one.nextStrip = joinStrip;
  }
  one.takeOver = path.metresAt(second.y) + size.highM / 2 + CLEAR_M;
}
