// ai/wallShoulder.ts - ?wallshoulder (owner 11-29: "hard shoulder as option if the road is
// blocked / slip roads or off road slightly even"; "They don't have to be fully walled to use
// them, just there as options"): THE NEAR SIDE AS OPTIONS in the gap picker's room - past the
// lanes on the near side, where ai/sideRoom.ts finds it drivable over the stretch ahead: the hard
// shoulder or a slip road (tarmac), and the verge, the car's middle up to VERGE_OUT_M past the
// tarmac (one side's wheels on the grass). Each costs its place (ai/gapPick.ts lineScore): the
// tarmac TAR_COST x (1.5 - risk), the grass SOIL_COST x (1.5 - risk) x (1.5 - skill) - so a lane
// with room always wins and a careful or weak driver uses them least; a lane that scores better
// takes it back in at once. Moving onto one: only from the lane beside it (one across 2-3 lanes
// of traffic slowed the field - MEASURED, the first form), with it clear ENTER_CLEAR_M ahead (and
// no car beside, nothing faster in the mirror: the picker's own checks). A traffic car moving over
// to the near side (its indicator on) is read as on the option too: never undertaken. Where the
// option ends ahead (a post, a barrier, a slip peeling away) a car stands there for the picker: it
// rejoins before it, or slows.
import { FIX } from '../core/fixes.ts';
import { stripAt } from './sideRoom.ts';
import { blockOn } from './gapPick.ts';
import type { SeenCar, SideOption } from './gapPick.ts';
import type { AiCar, CircuitState, RacingLine, Traits } from './types.ts';

// m past the tarmac's edge the car's middle may be on the verge; m of the option the stretch
// must hold to be offered; m ahead it is read to (the most)
const VERGE_OUT_M = 1, ENTER_RUN_M = 40, RUN_MAX_M = 120;
// the line's m between points (ai/roadLine.ts LINE_SP)
const LINE_STEP_M = 2;
// the place's costs at risk / skill 0.5, m of road gained (MEASURED, tools/scratch/_flowcheck.mjs,
// the motorway, 16 seeds a side: at the verge's own 40 / 80 the racers were 4.4 km/h slower than
// with no options (109.3 / 113.7) with 3 more racer-traffic touches a run (16.5 / 13.6); at 100 /
// 200, 112.6 km/h and 13.3 touches - the options taken a third as often)
const TAR_COST = 100, SOIL_COST = 200;
// m of tarmac past the hard shoulder from which a car counts as on a slip road (the tools; a road
// with no shoulder has its edge strip)
const SLIP_PAST_M = 1;
// m of a bend's radius under which the verge is not offered (a wide line on grass in a bend)
const SOIL_BEND_M = 300;
// m from the option's inner edge a racer may be to be offered it: the lane beside it only
const NEXT_LANE_M = 3;
// m an option must reach past the lanes' room to count; m it may narrow ahead before it is an end
const OPTION_MIN_M = 0.6, NARROW_M = 0.5;
// m an option's end (a standing car) reaches across, past its outer edge
const END_PAD_M = 0.5;
// THE ROAD FULL (v3, owner 11-30: "only really do so if the road ahead is full of traffic"): m
// between the lines across the usual room each checked for traffic; m/s slower than me a car must
// be to block its line (one keeping my pace does not)
const FULL_STEP_M = 1, FULL_SLOWER_MS = 2;
// m past my half width the end's inner edge stands from the reach left (ai/gapPick.ts MARGIN)
const END_CLEAR_M = 0.6;

/** Where I am and what I read, for the options. */
export interface OptionMine {
  myLat: number; half: number; len: number; speed: number; look: number; lineOff: number;
  nearIdx: number; inner: number;   // the room's near edge before the options, m off my path
  far: number;   // the room's other edge, m off my path
  pos: { x: number; y: number };   // my car's place (myLat is where I mean to be)
}

/**
 * Where my car really is across my path (the line's own: ai/rejoin.ts lateralOf), m.
 * @param line the line
 * @param idx my point on it
 * @param pos my car's place
 * @param pos.x m
 * @param pos.y m
 * @returns m off the path
 */
function actualOff(line: RacingLine, idx: number, pos: { x: number; y: number }): number {
  const point = line.pts[idx];
  return (pos.x - point.x) * -Math.sin(point.h) + (pos.y - point.y) * Math.cos(point.h);
}

/**
 * The m past the lanes' near edge a car's middle may be at a line point: on the tarmac, and with
 * the verge (none in a bend).
 * @param line the line
 * @param idx the point
 * @param half my half width, m
 * @returns the two, or null (not probed: past the stretch dressed)
 */
function reachAt(line: RacingLine, idx: number, half: number) {
  const side = line.side!, strip = stripAt(side, line.pts, idx, side.sBase);
  if (!strip) return null;
  const tar = strip.tar - half;
  const point = line.pts[idx], bent = Math.abs(point.R ?? 1e4) < SOIL_BEND_M;
  const soil = bent ? tar : Math.max(tar, Math.min(strip.clear - half, strip.tar + VERGE_OUT_M));
  return { tar, soil };
}

/**
 * The option over the stretch ahead: its reach past the lanes' edge (the least over ENTER_RUN_M),
 * the tarmac's, and the m ahead where it narrows (its end) and to what.
 * @param line the line
 * @param from my point
 * @param half my half width, m
 * @param run m ahead read
 * @returns the reach, or null
 */
function stretchOf(line: RacingLine, from: number, half: number, run: number) {
  let soil = Infinity, tar = Infinity, end = Infinity, endReach = -Infinity;
  const steps = Math.ceil(run / LINE_STEP_M);
  for (let step = 0; step <= steps; step++) {
    const idx = Math.min(line.pts.length - 1, from + step);
    const here = reachAt(line, idx, half);
    const ahead = step * LINE_STEP_M;
    if (ahead <= ENTER_RUN_M) {
      if (!here) return null;
      soil = Math.min(soil, here.soil);
      tar = Math.min(tar, here.tar);
    } else if (!here || here.soil < soil - NARROW_M) {
      end = ahead;
      endReach = here ? here.soil : -Infinity;
      break;
    }
  }
  return { soil, tar, end, endReach };
}

/**
 * ?wallshoulder: the near side's option for the gap picker now, or null (none, not on the
 * highway's main road, or not from the lane beside it). Its standing end and any car moving over
 * onto it are added to what I see.
 * @param drv the driver: its line, state (its road's hand) and traits (risk, skill)
 * @param drv.line the line
 * @param drv.state its state
 * @param drv.traits its traits
 * @param seen the cars seen (my path's frame; added to)
 * @param mine where I am and what I read
 * @returns the option, in my path's frame
 */
export function sideOption(drv: { line: RacingLine; state: CircuitState; traits: Traits },
  seen: SeenCar[], mine: OptionMine): SideOption | null {
  const { line, state, traits } = drv;
  if (!FIX.wallshoulder || !line.side) return null;
  const hand = state.roadHand ?? 1, sign = -hand;
  // (the lanes' near edge, m off my path; my m past it)
  const edge = line.side.edge * hand - mine.lineOff;
  const actual = actualOff(line, mine.nearIdx, mine.pos), mineOut = (actual - edge) * sign;
  const onIt = mayTake(seen, mine, { actual, mineOut, sign });
  if (onIt == null) return null;
  const run = Math.min(RUN_MAX_M, Math.max(ENTER_RUN_M + 10, mine.speed * mine.look));
  const reach = stretchOf(line, mine.nearIdx, mine.half, run);
  if (!reach) return null;
  const outer = edge + sign * reach.soil;
  if ((outer - mine.inner) * sign < OPTION_MIN_M) return null;
  const risk = traits.risk ?? 0.5;
  const option: SideOption = { from: mine.inner, tarTo: edge + sign * reach.tar, to: outer, sign,
    tarCost: TAR_COST * (1.5 - risk), soilCost: SOIL_COST * (1.5 - risk) * (1.5 - traits.skill),
    onIt };
  const mid = (option.from + outer) / 2, across = Math.abs(outer - option.from) / 2 + END_PAD_M;
  // (its end stands on the part lost only: a post on the verge does not close the shoulder; a
  // car whose middle is within the reach left is clear of it)
  if (reach.end < Infinity) {
    const lost = Math.max(reach.endReach, (option.from - edge) * sign) + mine.half + END_CLEAR_M;
    const near = edge + sign * lost, far = outer + sign * END_PAD_M;
    if ((far - near) * sign > 0) {
      seen.push({ fwd: reach.end, lat: (near + far) / 2, v: 0, along: 1,
        across: Math.abs(far - near) / 2 });
    }
  }
  // (one moving over beside me is read just ahead: I drop back behind it, never alongside)
  for (const other of seen.slice()) {
    if (!other.near || other.fwd < -mine.len) continue;
    seen.push({ ...other, fwd: Math.max(other.fwd, mine.len + other.along + 1), lat: mid, across });
  }
  return option;
}

/**
 * ?wallshoulder: where my car is past the lanes, each think (state.optionOn, the tools read it):
 * on the hard shoulder, a slip road (tarmac past the shoulder) or the verge, or none - none off
 * the line's own path.
 * @param drv the driver: its line, state
 * @param drv.line the line
 * @param drv.state its state
 * @param onMain on the line's own path
 * @param mine my car's place, the path's m off the line, my point on it
 * @param mine.pos my car
 * @param mine.pos.x m
 * @param mine.pos.y m
 * @param mine.lineOff m
 * @param mine.nearIdx the point
 */
export function noteOption(drv: { line: RacingLine; state: CircuitState }, onMain: boolean,
  mine: { pos: { x: number; y: number }; lineOff: number; nearIdx: number }): void {
  const { line, state } = drv, side = line.side;
  if (!FIX.wallshoulder) return;
  state.optionOn = undefined;
  if (!side || !onMain) return;
  const hand = state.roadHand ?? 1;
  const actual = actualOff(line, mine.nearIdx, mine.pos);
  const mineOut = (actual + mine.lineOff - side.edge * hand) * -hand;
  if (mineOut < 0.5) return;
  const strip = stripAt(side, line.pts, mine.nearIdx, side.sBase);
  if (!strip || mineOut > strip.tar) state.optionOn = 'verge';
  else state.optionOn = mineOut > side.shoulder + SLIP_PAST_M ? 'slip' : 'shoulder';
}

/**
 * Whether I may take the option: on it already (true), or from the lane beside it with the road
 * full (false); else null.
 * @param seen the cars seen
 * @param mine where I am, what I read, the room
 * @param where my real m off my path, my middle's m past the lanes' edge, the near side's sign
 * @param where.actual m
 * @param where.mineOut m
 * @param where.sign +1 / -1
 * @returns on it, or null
 */
function mayTake(seen: SeenCar[], mine: OptionMine,
  where: { actual: number; mineOut: number; sign: number }): boolean | null {
  const { actual, mineOut, sign } = where;
  if (Math.abs(actual - mine.inner) > NEXT_LANE_M && mineOut < -mine.half) return null;
  if ((actual - mine.inner) * sign > mine.half) return true;
  return roadFull(seen, mine) ? false : null;
}

/**
 * v3: whether the road ahead is FULL of traffic - every line across the usual room (FULL_STEP_M
 * apart) has a traffic car beside me, or ahead within my reading (my m/s x the s I read) going
 * FULL_SLOWER_MS slower than me (an oncoming one counts). One lane merely slower is not full.
 * @param seen the cars seen
 * @param mine where I am, what I read, the usual room's edges
 * @returns true when full
 */
function roadFull(seen: SeenCar[], mine: OptionMine): boolean {
  const traffic = seen.filter((other) => other.traffic);
  if (!traffic.length) return false;
  const reach = mine.speed * mine.look, steps = Math.max(1, Math.ceil(Math.abs(mine.far
    - mine.inner) / FULL_STEP_M));
  for (let i = 0; i <= steps; i++) {
    const off = mine.inner + (mine.far - mine.inner) * i / steps;
    const block = blockOn(traffic, off, mine.half, mine.len);
    if (!block) return false;
    if (!block.side && (block.gap > reach || block.v > mine.speed - FULL_SLOWER_MS)) return false;
  }
  return true;
}

/**
 * ?wallshoulder (read only, the tools): when the gap picker chose a line on the option.
 * @param state my state (its clock; optionPickT set)
 * @param option the option, or null
 * @param line the line picked, m off my path
 */
export function notePick(state: CircuitState, option: SideOption | null, line: number): void {
  if (option && (line - option.from) * option.sign > 0) state.optionPickT = state.t;
}

/**
 * Whether a seen car is a traffic car (?wallshoulder; false with it off).
 * @param other the car
 * @returns true when it is
 */
export function isTrafficSeen(other: AiCar): boolean {
  return FIX.wallshoulder && !!other.traffic;
}

/**
 * Whether a traffic car is moving over to the near side (its indicator on that way).
 * @param other the car
 * @param hand +1, or -1 on a right-hand road
 * @returns true when it is
 */
export function movingOver(other: AiCar, hand: number): boolean {
  if (!FIX.wallshoulder) return false;
  return !!other.traffic && (other as { indicator?: number }).indicator === -hand;
}
