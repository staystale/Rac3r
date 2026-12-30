// ai/gapPick.ts - GAP SPOTTING (the AI rework R8 stage 4, one AI, passed 11-04; owner: "mostly
// drivers need to pick their path with dodging and gap spotting"; "make sure ai don't wait and
// swim thru traffic correctly like they're racing, not slowing down or only using the hard
// shoulder"). The circuit driver went round ONE car at a time - each car it saw overwrote the
// side the last one chose, fine with a car or two on a circuit, wrong in a wall of traffic
// (MEASURED: on the highway it hit the traffic in 29-30 of 45 weavecheck scenarios). This is the
// old highway driver's line scoring (ai/weaverLine.ts, deleted; every cost MEASURED with
// weavecheck / pacesuite) for every driver: lines across the room it has, each scored by the
// free road along it
// - the nearest car whose body (+ margin) is on it, as far as the driver reads ahead (by skill) -
// less the swerve to it, with a bonus for the line already chosen; a line whose way across is
// blocked halfway, or that a faster car behind is about to arrive on, is out; past the usual edge
// only when it is clearly quicker.
import { reachOf } from './dodge.ts';
import type { AiCar } from './types.ts';

/** A car as the gap picker sees it, in my path's frame. */
export interface SeenCar { fwd: number; lat: number; v: number; across: number; along: number;
  dec?: number;   // how fast it slows (m/s/s), as read (ai/dodge.ts readBraking)
  near?: boolean;   // a traffic car moving over to the near side
  traffic?: boolean;   // a traffic car, not a racer
  drift?: number }   // its m/s sideways across my path (a car moving over)

/** The near side's option past the lanes (ai/wallShoulder.ts), m off my path: the
 * room's near edge without it, the tarmac's reach, the reach with the verge, the side (+1 / -1),
 * the place's costs on the tarmac and the grass, and whether I am on it already. */
export interface SideOption { from: number; tarTo: number; to: number; sign: number;
  tarCost: number; soilCost: number; onIt: boolean }
// m clear ahead on an option to move onto it (the first form's SHOULDER_CLEAR_M)
const ENTER_CLEAR_M = 60;
// the shares across an option (from its inner edge) of the lines tried on it
const OPTION_SHARES = [0.35, 0.7, 1];

// lines tried across the room, the bonus for the line already chosen, the swerve cost (a m, + a m
// per m/s), the verge's cost and the room's step to it (m), the m beside a car that is alongside,
// a blocked way across or the mirror's cost, the mirror's s, the most m across in one think
const LINES = 11, COMMIT = 25, MOVE_K = 1.5, MOVE_SPEED_K = 0.05, VERGE = 40, OUT = 400;
// the cost a m off the racing line (MEASURED _wide.mjs, the stock car oval: a driver
// went round a pack by the outside wall, 11 m off the line, then kept that free line - nothing
// said the line itself is quicker - 20 % of its race > 2 m outside the line, a lone car 2 %)
const LINE_COST = 3;
const MIRROR_S = 1.5, REACH_M = 4.5, MARGIN = 0.55, FREE_BONUS = 60, KEPT_V = 1.2;
// m between the lines a rejoining car checks on its way across
const REJOIN_STEP_M = 1;
// A LINE WITH LANES (the highway, owner 11-29: "move fluidly into a space between or clear lane and
// weave thru"): a line scored by the road it lets me cover at the speed I want over FLOW_LOOK_K x
// my reading time - stopping FLOW_SAFE_M behind the car on it, which keeps going - so a slow car
// far ahead costs little and a gap between two lanes' cars is as good as a clear lane; the
// keep-the-line bonus kept at COMMIT (8 measured: more dithering, slower speeders, more touches)
const FLOW_LOOK_K = 2, FLOW_SAFE_M = 5;
// m/s: the most over my speed I count on wanting (the plan on an open road is the profile's cap,
// 95 m/s, not a speed the car will reach in the look)
const FLOW_GAIN_MS = 6;
// the share of the lane-middle cost (LINE_COST a m) a line between lanes still pays
const FLOW_LANE_K = 0.5;

/**
 * The car ahead on a line (or one beside it: no way through).
 * @param seen the cars seen
 * @param off the line, m off my path
 * @param half my half width, m
 * @param len my length, m
 * @returns its gap (m) and speed (m/s), side = beside me, or null
 */
export function blockOn(seen: SeenCar[], off: number, half: number, len: number) {
  let block: { gap: number; v: number; dec?: number; side?: boolean } | null = null;
  for (const car of seen) {
    const reach = (len / 2 + car.along) + 1;
    if (car.fwd < -reach || Math.abs(car.lat - off) >= car.across + half + MARGIN) continue;
    if (car.fwd < reach) return { gap: 0, v: car.v, side: true };
    const gap = car.fwd - reach + 1;
    if (!block || gap < block.gap) block = { gap, v: car.v, dec: car.dec };
  }
  return block;
}

/**
 * Whether a faster car behind would arrive on a line before I am across.
 * @param seen the cars seen
 * @param off the line
 * @param half my half width
 * @param speed my m/s
 * @returns true when it is coming
 */
function inMirror(seen: SeenCar[], off: number, half: number, speed: number) {
  for (const car of seen) {
    if (car.fwd >= 0 || car.v <= speed + 0.5) continue;
    if (Math.abs(car.lat - off) >= car.across + half + MARGIN) continue;
    if ((-car.fwd - car.along) / (car.v - speed) < MIRROR_S) return true;
  }
  return false;
}

/**
 * Whether a car coming back onto the track may cross from where it is to its line -
 * no car on the track arriving (MIRROR_S) on, or alongside on, the lines it would cross (owner
 * 11-04: "make cars look before pulling onto the track"; a car on the track has priority).
 * @param seen the cars seen (my path's frame)
 * @param from where I am, m off my path
 * @param dest where I am going, m off my path
 * @param half my half width, m
 * @param len my length, m
 * @param speed my m/s
 * @returns true when it is clear
 */
export function rejoinClear(seen: SeenCar[], from: number, dest: number, half: number,
  len: number, speed: number): boolean {
  const steps = Math.max(1, Math.ceil(Math.abs(dest - from) / REJOIN_STEP_M));
  for (let i = 1; i <= steps; i++) {
    const off = from + (dest - from) * i / steps;
    if (inMirror(seen, off, half, speed)) return false;
    const block = blockOn(seen, off, half, len);
    if (block && block.side) return false;
  }
  return true;
}

/**
 * What a line costs for where it is: past the usual edge (the verge), and for every m
 * off the racing line - the fast way round.
 * @param off the line, m off my path
 * @param centre my path's m off the road's middle
 * @param edge the usual room's edge, m from the road's middle
 * @param lanes the line's lanes, m off it (the highway), if it has them
 * @returns the cost
 */
function placeCost(off: number, centre: number, edge: number, lanes?: number[]) {
  // (with lanes: from the nearest lane - every lane is as good as the line - and a lane's middle
  // still preferred, at FLOW_LANE_K of the cost - two drivers each picking the same gap between
  // lanes met side by side: racer-racer touches 11 -> 27 with no lane cost)
  const fromLane = lanes ? Math.min(...lanes.map((lane) => Math.abs(off - lane))) : 0;
  const fromLine = !lanes ? Math.abs(off) : fromLane * FLOW_LANE_K + Math.max(0,
    Math.min(...lanes) - off, off - Math.max(...lanes));
  return (Math.abs(centre + off) > edge ? VERGE : 0) + LINE_COST * fromLine;
}

/**
 * A line's place cost on the near side's option - its tarmac's or its grass's in
 * place of the verge's, and OUT moving onto it with a car on it within ENTER_CLEAR_M - or null
 * (the line is not on it).
 * @param option the option
 * @param dest the line, m off my path
 * @param block the car on the line, or null
 * @param lineCost its cost off the racing line (placeCost with no edge)
 * @returns the cost, or null
 */
function optionPlace(option: SideOption, dest: number, block: { gap: number } | null,
  lineCost: number): number | null {
  if ((dest - option.from) * option.sign <= 0) return null;
  const onSoil = (dest - option.tarTo) * option.sign > 0;
  const enter = !option.onIt && block && block.gap < ENTER_CLEAR_M ? OUT : 0;
  return lineCost + (onSoil ? option.soilCost : option.tarCost) + enter;
}

/**
 * A line's place cost: on the near side's option its own (optionPlace), else placeCost's.
 * @param option the near side's option, or none
 * @param dest the line, m off my path
 * @param block the car on the line, or null
 * @param road my path's m off the road's middle, the usual room's edge, the lanes
 * @param road.centre m
 * @param road.edge m
 * @param road.lanes m off my path
 * @returns the cost
 */
function linePlace(option: SideOption | null | undefined, dest: number,
  block: { gap: number } | null, road: { centre: number; edge: number; lanes?: number[] }) {
  const { centre, edge, lanes } = road;
  const onOption = option && optionPlace(option, dest, block, placeCost(dest, centre, Infinity,
    lanes));
  return onOption ?? placeCost(dest, centre, edge, lanes);
}

/**
 * The free road along a line up to the car on it: its gap, or - one coming at me -
 * what I cover before we meet (a two-way road's other lane: read as its gap, a car 150 m off at a
 * 55 m/s closing speed looked as free as an empty lane).
 * @param block the car on the line: its gap (m) and m/s along my way
 * @param speed my m/s
 * @returns m
 */
function freeTo(block: { gap: number; v: number }, speed: number): number {
  if (block.v >= 0) return block.gap;
  return block.gap * speed / Math.max(1, speed - block.v);
}

/**
 * The line to take through the cars: the best scored across the room.
 * @param seen the cars seen (my path's frame)
 * @param mine my place: lat (m off the path), base (the line chosen last), half width, length,
 *   speed (m/s), look (s ahead it reads), lo / hi (the room), edge (the usual room's edge, m
 *   from the road's middle) and centre (my path's m off the road's middle)
 * @returns the line, m off my path
 */
export function gapLine(seen: SeenCar[], mine: { lat: number; base: number; half: number;
  len: number; speed: number; look: number; lo: number; hi: number; edge: number;
  centre: number; lanes?: number[]; wantV?: number; option?: SideOption | null }): number {
  const { base, lo, hi } = mine;
  let best = base, bestScore = -Infinity;
  const tries: number[] = [base];
  for (let i = 0; i < LINES; i++) tries.push(lo + (hi - lo) * i / (LINES - 1));
  // (the near side's option, its own lines - the room's kept as they were: spread
  // over the wider room they were coarser in the lanes)
  const option = mine.option;
  if (option) {
    for (const share of OPTION_SHARES) tries.push(option.from + (option.to - option.from) * share);
  }
  for (const want of tries) {
    const parts = lineScore(seen, want, mine);
    if (parts && parts.total > bestScore) { bestScore = parts.total; best = parts.off; }
  }
  return best;
}

/**
 * A line still blocked ahead (boxed - no way past) moved to the nearest lane's
 * middle when that is free beside me: between lanes only to get past, never to queue (MEASURED,
 * the dual carriageway: racers queued half a lane out, the next lane's cars read on their line -
 * they yielded and slowed, 95 / 104 -> 89 / 90 km/h).
 * @param seen the cars seen
 * @param line the line picked, m off my path
 * @param mine my half width and length and the lanes (a line without lanes: as picked)
 * @returns the line, m off my path
 */
export function boxedLane(seen: SeenCar[], line: number, mine: { half: number; len: number;
  lanes?: number[] }): number {
  const { half, len, lanes } = mine;
  if (!lanes) return line;
  const block = blockOn(seen, line, half, len);
  if (!block || block.side) return line;
  let lane = lanes[0];
  for (const each of lanes) if (Math.abs(each - line) < Math.abs(lane - line)) lane = each;
  const there = blockOn(seen, lane, half, len);
  return there && there.side ? line : lane;
}

/**
 * Whether the gap picker reads the room on the line itself (passed 11-22): on a line with lanes -
 * the highway's - only.
 * MEASURED (tools/scratch/_aibase.mjs, 4 seeds): on the motorway the racers' speed 110.9 -> 122.1
 * km/h and their braking for traffic 838 -> 505 car-s, the crashes the same; on the circuits more
 * incidents (Brands 129 -> 151, Moanaco 112 -> 128, Croughed RX 91 -> 118) and no faster - a
 * roomier line there is often across the racing line - and weighing the racing line 4x for such a
 * line still left them above off (136 / 118 / 119): owner 11-21, "only if we have to".
 * @param lanes the line's lanes, if it has them
 * @returns on
 */
const destOn = (lanes?: number[]) => !!lanes;

/**
 * The car on a line out of one swerve's reach, as its room ahead (one beside me there
 * counts as no room: its gap 0, not a side - I am not there yet).
 * @param seen the cars seen
 * @param dest the line, m off my path
 * @param half my half width, m
 * @param len my length, m
 * @returns its gap and speed, or null
 */
function destBlock(seen: SeenCar[], dest: number, half: number, len: number) {
  const block = blockOn(seen, dest, half, len);
  return block && block.side ? { gap: 0, v: block.v } : block;
}

/**
 * The swerve's cost to a line (a m across from the line chosen and a share from where I am, more
 * at speed), less COMMIT for the line already chosen.
 * @param dest the line, m off my path
 * @param from the line chosen last, where I am (m) and my m/s
 * @param from.base m
 * @param from.lat m
 * @param from.speed m/s
 * @returns the cost
 */
function moveCost(dest: number, from: { base: number; lat: number; speed: number }): number {
  const { base, lat, speed } = from;
  return (Math.abs(dest - base) + 0.3 * Math.abs(dest - lat)) * (MOVE_K + speed * MOVE_SPEED_K)
    - (Math.abs(dest - base) < 0.6 ? COMMIT : 0);
}

/**
 * A line's room ahead and the kept speed of the car on it; with lanes (wantV given): the road
 * it lets me cover at the speed I want (flowReach), no kept term.
 * @param block the car on the line, or null
 * @param speed my m/s
 * @param look s ahead I read
 * @param wantV m/s I want (with lanes); null without
 * @returns its room (m) and kept speed term
 */
function roomOn(block: { gap: number; v: number } | null, speed: number, look: number,
  wantV: number | null): { ahead: number; kept: number } {
  if (wantV != null) {
    const want = Math.max(speed, Math.min(wantV, speed + FLOW_GAIN_MS));
    return { ahead: flowReach(block, want, look * FLOW_LOOK_K), kept: 0 };
  }
  if (!block) return { ahead: speed * look + FREE_BONUS, kept: 0 };
  return { ahead: Math.min(freeTo(block, speed), speed * look),
    kept: Math.max(0, block.v) * KEPT_V };
}

/**
 * The road a line lets me cover at the speed I want over the look - up to
 * FLOW_SAFE_M behind the car on it, which covers its own road meanwhile.
 * @param block the car on the line: its gap (m) and m/s along my way, or null
 * @param want m/s I want
 * @param lookS s
 * @returns m
 */
function flowReach(block: { gap: number; v: number } | null, want: number, lookS: number) {
  const free = want * lookS;
  // (a clear line keeps the old bonus: a clear lane is still the first choice)
  if (!block) return free + FREE_BONUS;
  return Math.min(free, Math.max(0, freeTo(block, want) - FLOW_SAFE_M) + Math.max(0, block.v)
    * lookS);
}

/** A line's score as the gap picker reckons it, by its parts (lineScore). */
export interface LineParts {
  off: number;     // the line scored, m off my path (no further across than a swerve makes)
  ahead: number;   // the room ahead on it (its free road, or the reading + FREE_BONUS)
  kept: number;    // the speed of the car on it, x KEPT_V
  move: number;    // the swerve's cost, less COMMIT for the line already chosen
  place: number;   // the verge's and the off-the-racing-line cost
  outMid: number;  // OUT: a car beside the way across (half way)
  outMirror: number;   // OUT: a faster car behind arriving on it or half way
  total: number;
}

/**
 * One line's score, by its parts - gapLine's own reckoning (the BOXED trace reads it too:
 * ai/boxedTrace.ts).
 * @param seen the cars seen (my path's frame)
 * @param want the line, m off my path
 * @param mine as gapLine's
 * @returns the parts, or null when a car is beside me on it (no way through)
 */
export function lineScore(seen: SeenCar[], want: number, mine: { lat: number; base: number;
  half: number; len: number; speed: number; look: number; edge: number; centre: number;
  lanes?: number[]; wantV?: number; option?: SideOption | null }): LineParts | null {
  const { lat, base, half, len, speed, look, edge, centre, lanes } = mine;
  // no further across in one think than a swerve makes
  const off = Math.abs(want - lat) > REACH_M ? lat + Math.sign(want - lat) * REACH_M : want;
  const near = blockOn(seen, off, half, len);
  if (near && near.side) return null;
  // (on the highway: the room and the move read on the line itself - the car still steers there one
  // swerve a think; else on the part-way point)
  const dest = destOn(lanes) ? want : off;
  const block = dest === off ? near : destBlock(seen, dest, half, len);
  const { ahead, kept } = roomOn(block, speed, look, lanes ? mine.wantV ?? speed : null);
  const move = moveCost(dest, { base, lat, speed });
  const place = linePlace(mine.option, dest, block, { centre, edge, lanes });
  let outMid = 0, outMirror = 0;
  if (Math.abs(off - lat) > 1.2) {
    const mid = blockOn(seen, (off + lat) / 2, half, len);
    if (mid && mid.gap < 1) outMid = OUT;
    if (inMirror(seen, off, half, speed) || inMirror(seen, (off + lat) / 2, half, speed)) {
      outMirror = OUT;
    }
  }
  let total = block ? ahead + kept : ahead;
  total -= move;
  total -= place;
  total -= outMid;
  total -= outMirror;
  return { off, ahead, kept, move, place, outMid, outMirror, total };
}

/**
 * A car as the gap picker sees it.
 * @param other the car
 * @param fwd m ahead of me along my heading
 * @param lat m off my path
 * @param vAlong its m/s along my way
 * @param pathH my path's heading by it
 * @returns the seen car
 */
export function seeCar(other: AiCar, fwd: number, lat: number, vAlong: number,
  pathH: number): SeenCar {
  const reach = reachOf(other, pathH);
  return { fwd, lat, v: vAlong, across: reach.across, along: reach.along,
    drift: -other.vx * Math.sin(pathH) + other.vy * Math.cos(pathH) };
}
