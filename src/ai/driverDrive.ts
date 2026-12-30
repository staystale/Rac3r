// ai/driverDrive.ts: one tick of the circuit driver: place, joker, mistakes, lane, traffic,
// racecraft, then steering and pedals. Takes the driver context.
import { carsOnPitLane, pitStep } from "./driverPits.ts";
import { profileOf, planBrakeOf } from "./line.ts";
import { pushMomentStep } from "./pushMoment.ts";
import { driveOut } from "./driveOut.ts";
import { jokerStep } from "./driverJoker.ts";
import { carsStep, obstacleAvoid } from "./driverTraffic.ts";
import { ownSideCap, capLat } from "./driverOncoming.ts";
import { steerSlideStep, pedalStep } from "./driverPedals.ts";
import { coolStep, COOL_LOOK } from './driverCool.ts';
import {
  advance, placeAtStart, mistakeStep, laneStep, battleStep, racecraftStep,
} from "./driverLane.ts";
import { isGateBlind } from "./gateBlind.ts";
import type { AiCar, CarsAcc, DriveCtx } from "./types.ts";
import { clearHeldPlan } from "./startFan.ts";
import { offTrackTime, carBeside, EDGE_NEAR_M } from "./edgeReturn.ts";
import { rejoinCross, rejoinAim, lateralOf } from "./rejoin.ts";
import { rejoinClear } from "./gapPick.ts";
import { SWERVE_RATE } from "./dodge.ts";
import { stopCap } from "./stopDodge.ts";
import { parkTurn } from "./driverPark.ts";
import { driftOr, driftScale } from "./driftEvent.ts";
import type { Drv, AiPath } from "./driverCtx.ts";
import { openingCare } from "./firstcorner.ts";
import { quickSteer, quickStep } from "./clearLine.ts";

/**
 * The most a driver drives at (a speeder's, ai/trafficSpeeder.ts), m/s.
 * @param ctx the drive context
 * @returns the cap, or Infinity
 */
const capOf = (ctx: DriveCtx) => ctx.vMax ?? Infinity;

/**
 * The road's hand for the driver: -1 on a right-hand road (its road frame the mirror of my line
 * frame: highway/road.ts HwState.hand), else +1.
 * @param ctx the drive context
 * @returns +1 or -1
 */
const handOfRoad = (ctx: DriveCtx): number => ctx.road?.hand ?? 1;

// m: the lateral target never puts the car's centre closer than this to the road edge
const WANDER_EDGE = 1.1;

// look before pulling on: m inside the track's edge a car's middle counts as at the edge, and the
// m it must be coming in by to look first
const EDGE_IN_M = 0.3, COME_IN_M = 1;

/**
 * How far off the track's middle the lateral target may go: the usual edge, past it only while
 * going round a car; and the line's own place (by a kerb it is past the usual
 * edge: line.ts kerbReach).
 * @param state the driver's state
 * @param latLim m, the usual edge
 * @param onMain on the racing line's path
 * @param lineOff m, the line's place off the middle here
 * @returns m
 */
function targetEdge(state: Drv["state"], latLim: number, onMain: boolean, lineOff: number) {
  // (a plain guard - with no window set and the clock below 0 the old test read an unset width,
  // NaN)
  const isWide = state.wide !== undefined && state.t < (state.wideUntil ?? -Infinity);
  const edge = isWide ? state.wide! : latLim;
  return onMain ? Math.max(edge, Math.abs(lineOff)) : edge;
}

/**
 * Where I mean to be across the path - on my side while an oncoming car keeps me
 * there (ai/driverOncoming.ts): read from the plan before it is kept, an oncoming car in its own
 * lane was "in the way" and followed - its speed coming at me made a cap below 0 (the single
 * lane's rolling start, tools/scratch/_rollstop.mjs: the field braked to a stop at the green).
 * @param planned m off my path, the dodge and lane's target
 * @param keepMax the highest place across the road's middle I may take, m (or Infinity)
 * @param lineOff the line's m off the road's middle here
 * @param hand +1, or -1 on a right-hand road (the cap a lowest place: driverOncoming.ts capLat)
 * @returns m off my path
 */
function plannedLat(planned: number, keepMax: number, lineOff: number, hand = 1): number {
  return capLat(planned, keepMax, lineOff, hand);
}

/**
 * THE SOFT RETURN (passed 11-22): a target back toward the line (nearer it than where the car
 * is) - the soft rejoin's cap applies even while making a move. MEASURED before
 * (tools/scratch/_rejoinharsh.mjs): the cap applied in only 23 % of a Brands racer's time on the
 * road and 8 % on the motorway - any car near counted as a move - and 7 % of the Brands time was a
 * snap back (uncapped, 1.5 m+ off).
 * @param actual m off my path now
 * @param latT m off my path aimed at
 * @returns soft
 */
const softBack = (actual: number, latT: number) => Math.abs(latT) < Math.abs(actual);

/**
 * Whether the line is run on purpose - the pit lane, gate by gate - and steered to at once, not
 * eased back to.
 * @param drv the driver
 * @param path its path
 * @returns true when firm
 */
const isFirm = (drv: Drv, path: AiPath) => path.latRoom != null
  || isGateBlind(drv.level, path === drv.main);

/**
 * The cap on the steering's error: the soft rejoin's (cross), or none while making a move - but
 * the soft return keeps it on a move back toward the line.
 * @param moving making a move (a car near, an attack, a cover)
 * @param actual m off my path now
 * @param latT m off my path aimed at
 * @param cross the soft rejoin's cap, m
 * @param firm on the pit lane: back onto it at once, no soft rejoin (MEASURED, Monza: run
 * 6-8 m wide of the lane's tight mouth, the 0.9 m cap held them along the track's edge the whole
 * lane, never reaching a box)
 * @returns m
 */
const crossCap = (moving: boolean, actual: number, latT: number, cross: number, firm = false) => (
  firm || (moving && !softBack(actual, latT)) ? Infinity : cross);


/**
 * Why I am held (read only: tools/scratch/_whyheld.mjs): the cars' reason for the cap kept, or a
 * stopped car's cap (ai/stopDodge.ts).
 * @param followCap the cap kept, m/s
 * @param cars the cars' read
 * @returns the reason
 */
function whyHeld(followCap: number, cars: CarsAcc): string {
  return followCap === cars.followCap ? cars.why ?? '' : 'stopped';
}

/**
 * The cars a driver reads on a branch, the room it has to go round one (m), whether it may (1)
 * and how far off the branch its target may go: on the pit lane (a branch with its own
 * latRoom) only the cars on the pit lane, no going round - the car ahead is followed - and its
 * target out to latRoom, into its box. MEASURED (Brands): a car beyond the pit wall read as
 * stopped in the way, and going round the cars ahead down the lane, sent cars 6-6.5 m off the
 * lane and past their boxes.
 * @param drv the driver
 * @param path its path
 * @param ctx what the game tells it
 * @returns the cars, the room to go round (m), the dodge's share and the target's room (m)
 */
function laneView(drv: Drv, path: AiPath, ctx: DriveCtx) {
  const cars = ctx.cars || [];
  if (path.latRoom == null) return { others: cars, passRoom: 2, dodgeK: 1, edgeRoom: 0 };
  return { others: carsOnPitLane(drv.level, cars), passRoom: 0, dodgeK: 0,
    edgeRoom: path.latRoom };
}

/** Other cars and obstacles, then racecraft: the lateral target, speed scale and gap cap. */
function trafficStep(drv: Drv, car: AiCar, ctx: DriveCtx, path: AiPath, nearIdx: number,
    idx: (pos: number) => number, speed: number, dt: number, lineOff: number, startK: number,
    cur: { latT: number, vMul: number, prof: ReturnType<typeof profileOf> }) {
  const { traits, line, main, state } = drv;
  let { latT, vMul, prof } = cur;
  const view = laneView(drv, path, ctx);
  const others = view.others;
  // ---- OTHER CARS (requirement: avoid waiting for or crashing into other cars, deviating from its
  // chosen path): a car ahead in the way -> pick the side with room and go round it (that IS the
  // overtake); no room -> sit behind it, matching its speed; a car alongside -> keep a gap; a
  // faster car close behind -> a defensive driver covers its side a little
  const prec = traits.prec ?? 0.5;
  const latLim = path === main ? line.hw - WANDER_EDGE : view.passRoom;
  // (the endless road: read the cars by the road; keep to my side for oncoming cars)
  state.roadRead = !!ctx.road;
  state.roadHand = handOfRoad(ctx);
  const keepMax = state.keepMax = ownSideCap(drv, car, ctx, path, nearIdx, lineOff);
  const myLat = plannedLat(state.dodge + latT, keepMax, lineOff, state.roadHand);
  const cars = carsStep(drv, car, others, path, nearIdx, idx, speed, prec, prof, lineOff, latT,
      startK, latLim, myLat);
  let dodgeT = cars.dodgeT, conflict = cars.conflict;
  let followCap = cars.followCap;
  const avoid = obstacleAvoid(drv, car, ctx, path, nearIdx, idx, speed, prec, lineOff, myLat,
      latLim, latT, dt, { dodgeT, conflict });
  ({ dodgeT, conflict } = avoid);
  dodgeT *= view.dodgeK;
  // ---- RACECRAFT (stage 3; requirement: real overtakes, real defending, scrabbling for victory).
  // Stage 2 only went round a car that was already in the way, so circuits were processions
  // (aifieldsuite, Realish: 35 held passes in 12 six-car 3-lap races, Brands and
  // Naffcar ~0). ATTACK: sat behind the same car (longer for the cautious) with a corner coming
  // -> commit to a side for that corner: the INSIDE, unless the car ahead already covers it,
  // then round the OUTSIDE for the switch-back; brake later (K_BRAKE + ATK_KB) and push a
  // little. Ends past the apex, once ahead, if it drops back or after 7 s. DEFENCE: a car
  // closing behind with a corner coming -> a defensive driver (chance = defence) moves over to
  // COVER THE INSIDE once, and pays for the tighter line (off the line into a corner, below).
  if (path === main) {
    ({ vMul, dodgeT, conflict, prof } = racecraftStep(drv, car, path, nearIdx, idx, speed, dt,
        lineOff, latLim, latT, myLat, cars, vMul, dodgeT, conflict, prof));
  } else { state.atk = null; state.cover = null; state.cc = -1; }
  // (a stopped or much slower car still in line with where the car really is: brake to miss it,
  // and steer round it as a move, not a soft rejoin - ai/stopDodge.ts)
  // (the plan as the oncoming car's keep-to-my-side will let it be)
  const planned = capLat(latT + dodgeT, keepMax, lineOff, drv.state.roadHand);
  const stop = stopCap(drv, car, { path, nearIdx, latT: planned }, cars.stopped ?? []);
  followCap = Math.min(followCap, stop.cap);
  conflict ||= stop.inLine;
  // (round a car in the way with no time to spare, the swerve's own rate: ai/dodge.ts)
  // (going round a car, the rate swerveCap counts on - the move was planned at SWERVE_RATE and
  // made at 2.5 m/s, arriving short)
  const rate = state.atk ? 3.5 : cars.urgent || conflict ? Math.max(2.5, SWERVE_RATE) : 2.5;
  state.dodge += Math.max(-rate * dt, Math.min(rate * dt, dodgeT - state.dodge)) * (
      conflict ? 1 : 0.5);
  state.follow = followCap < Infinity;
  state.followWhy = whyHeld(followCap, cars);
  // (the car ahead held behind, when it alone set the cap - the lift first: ai/liftFirst.ts)
  state.hold = followCap === cars.followCap ? cars.hold ?? null : null;
  latT += state.dodge;
  // past the usual edge only while going round a car (above)
  // (the pit lane: never under its own room, a going-round window included - MEASURED:
  // held at a 2.5 m window while 'boxed', AI 1 of 3 at Bathurst, Monza, Yas missed their boxes)
  const edge = Math.max(targetEdge(state, latLim, path === main, lineOff), view.edgeRoom);
  latT = Math.max(-edge, Math.min(edge, lineOff + latT)) - lineOff;
  // (back over at a move's rate, not a rejoin's: ai/driverOncoming.ts)
  if (capLat(latT, keepMax, lineOff, drv.state.roadHand) !== latT) {
    latT = keepMax - lineOff;
    conflict = true;
  }
  if (path === main && cars.seen) latT = lookFirst(car, path, nearIdx, lineOff,
    latT, { hw: line.hw, speed, seen: cars.seen, state });
  return { latT, vMul, prof, followCap, conflict };
}

/**
 * LOOK BEFORE PULLING ON (passed 11-04) - a car at or past the track's edge that wants to come in
 * holds its place (driving on along the edge) until the lines it would cross are clear.
 * @param car my car
 * @param path my path
 * @param nearIdx my point on it
 * @param lineOff the line's m off the track's middle here
 * @param latT where I am going, m off my path
 * @param road the track's half width, my m/s and the cars seen
 * @returns where to go, m off my path
 */
function lookFirst(car: AiCar, path: AiPath, nearIdx: number, lineOff: number, latT: number,
  road: { hw: number; speed: number; seen: NonNullable<ReturnType<typeof carsStep>["seen"]>;
    state: { lookHeld?: boolean } }) {
  const actual = lateralOf(car, path, nearIdx), half = car.spec.wid / 2;
  // at the edge (a reset puts the car's middle on it) or past it, and coming in by a metre or more
  const atEdge = Math.abs(lineOff + actual) > road.hw - EDGE_IN_M;
  const comingIn = Math.abs(lineOff + latT) < Math.abs(lineOff + actual) - COME_IN_M;
  if (!atEdge || !comingIn) { road.state.lookHeld = false; return latT; }
  const clear = rejoinClear(road.seen, actual, latT, half, car.spec.len, road.speed);
  road.state.lookHeld = !clear;   // (read by the tools)
  return clear ? latT : actual;
}

/**
 * The last think the start held me (a rolling start's formation), read by the
 * stopped-car brake (driverTraffic.ts gettingAway).
 * @param state my state
 * @param ctx the drive context (hold)
 */
function noteHeld(state: Drv["state"], ctx: DriveCtx) {
  if (ctx.hold) state.heldT = state.t;
  // (no dodge plan kept while held on the endless road - ai/startFan.ts)
  clearHeldPlan(state, !!ctx.hold);
}

/**
 * Where the rest of a drive step goes on from. A switch onto the joker branch or the pit
 * lane (jokerStep, pitStep) put the branch's path and index 0 into the state, but the step still
 * held the main line's path and index, and a reader of the state's path (hairpinFollow planDecel)
 * took the main line's index into the branch's points (past its end: it threw). With the switch
 * on, the step goes on from the new path and its index.
 * @param drv the driver
 * @param spec the car's spec
 * @param held the path, index and speed profile the step held
 * @returns the path, index and profile to go on from
 */
function afterSwitch(drv: Drv, spec: AiCar["spec"], held: { path: AiPath; nearIdx: number;
  prof: ReturnType<typeof profileOf> }) {
  const { state } = drv;
  if (state.path === held.path) return held;
  return { path: state.path, nearIdx: state.i!, prof: planOn(drv, state.path, spec) };
}

/**
 * The speed plan a driver's car has on a path: its brake share, pace and (?rollsense) tip share.
 * @param drv the driver
 * @param path the path
 * @param spec the car's spec
 * @returns the plan
 */
function planOn(drv: Drv, path: AiPath, spec: AiCar["spec"]) {
  const { main, traits } = drv;
  return profileOf(path, spec, main, planBrakeOf(path, traits), traits.paceK, traits.tipShare);
}

/**
 * The soft rejoin's reading this think: how far off its target the car is, the cap on the
 * steering's error and the aim.
 * @param ctx the driver, car, others, path, place, speed and step
 * @param moving making a move (a dodge, an attack, a cover, a pit move)
 * @param target the lateral target (latT) and the line's place (lineOff), m
 * @param mistakeLat the running mistake's lateral, m
 * @param shape the driver's own line through this corner
 * @returns the aim and the cap
 */
function rejoinStep(ctx: { drv: Drv; car: AiCar; others: AiCar[]; path: AiPath; nearIdx: number;
  speed: number; dt: number }, moving: boolean, target: { latT: number; lineOff: number },
  mistakeLat: number, shape: Parameters<typeof rejoinAim>[5]) {
  const { drv, car, others, path, nearIdx, speed, dt } = ctx, { state, main } = drv;
  // (off the track, back at a racer's angle, the harder the longer off - ai/rejoin.ts)
  const actual = lateralOf(car, path, nearIdx);
  // (a car at the road's edge, not only past it - ai/edgeReturn.ts)
  const reach = Math.abs(target.lineOff + actual);
  state.offT = offTrackTime(state, path === main, reach, drv.line.hw,
    moving || (reach > drv.line.hw - EDGE_NEAR_M && carBeside(car, others)), dt);
  const cross = rejoinCross(drv.traits.skill, actual - target.latT, speed, state.offT);
  const crossMax = crossCap(moving, actual, target.latT, cross, isFirm(drv, path));
  return { aim: rejoinAim(car, path, nearIdx, mistakeLat, cross, shape), crossMax };
}

/** One drive tick: the controls for this car from the driver context, or a drive-out move. */
export function drive(drv: Drv, car: AiCar, dt = 1 / 120, ctx: DriveCtx = {}) {
  const { rnd, main, state, jLaps } = drv;
  state.t += dt;
  noteHeld(state, ctx);
  state.steerHold = null;
  const spec = car.spec, speed = Math.hypot(car.vx, car.vy);
  if (state.i === null) placeAtStart(drv, car);
  advance(drv, car);
  // ---- PARKING: on a level with bays a driver now and then parks in one - while it
  // drives to and from its bay this state has the wheel; on the ring it caps the speed
  const park = parkTurn(drv, car, ctx, dt);
  if (park.drive) return park.drive;
  // ---- DRIVE ITSELF OUT (requirement: it should try to drive it self out, if it falls super far
  // behind / stays off track too long / stays still / drives too slow for too long, ect it can
  // reset). Nearly still for DRIVE_OUT_T s after the green (nose in a wall, beached, tangled with a
  // car) -> REVERSE for ~1-1.5 s with the wheel turned to swing the nose back
  // toward the road, then drive on. The game's reset (main.ts) is the LAST resort now: it waits
  // longer, so this gets two or three tries first. (! : st.i was set just above)
  {
    const out = driveOut(state, car, speed, dt, ctx, rnd, () => state.path.pts[state.i!].h);
    if (out) return out;
  }
  const lap = ctx.lap || Math.max(1, state.lap), laps = ctx.laps || jLaps;
  let path = state.path, nearIdx = state.i!;
  const idx = (pos: number) => (path.closed ? ((pos % path.n) + path.n) % path.n
    : Math.max(0, Math.min(path.n - 1, pos)));
  let prof = planOn(drv, path, spec);
  const others = ctx.cars || [];
  openingCare(drv, car, others, dt);
  const push = battleStep(drv, car, others);
  // ---- JOKER: decide once per lap ~220 m before the branch; take it at the switch point (and a
  // speeder's most)
  // ---- PIT STOPS (?pitstops): decide at the branch, the limiter, the stop in its box
  const pitWant = pitStep(drv, car, ctx, { path, nearIdx, lap, laps, crossed: ctx.crossed });
  const jCap = Math.min(jokerStep(drv, car, ctx, path, nearIdx, lap, laps), capOf(ctx),
    pitWant.cap, park.cap);
  ({ path, nearIdx, prof } = afterSwitch(drv, spec, { path, nearIdx, prof }));
  // ---- MISTAKES (requirement: genuine subtle driving errors that lead to crashes and / or slower
  // lap times), drawn per corner ~45 m out
  const mistakes = mistakeStep(drv, path, nearIdx);
  let vMul = mistakes.vMul * driftScale(ctx, drv.traits.skill)
  const thrForce = mistakes.thrForce;

  // ---- the line and the start lane
  const lane = laneStep(drv, car, path, nearIdx, speed, mistakes.latT);
  // (?linkedbends: the quick line on clear road, ai/clearLine.ts)
  const quick = quickStep(drv, car, others, nearIdx, speed, dt, prof);
  prof = quick.prof;
  let latT = lane.latT + quick.lat;
  vMul *= quick.vMul;
  const lineOff = lane.lineOff, startK = lane.startK;
  // ---- hot tyres: a skilled driver may ease off / find water or grass (ai/driverCool.ts)
  const cool = coolStep(drv, car, path, idx(nearIdx + Math.round(COOL_LOOK / path.sp)),
    path === main ? drv.line.hw - 1 : 1);
  vMul *= cool.vMul * pushMomentStep(drv, car, path, nearIdx, ctx);
  latT += cool.lat + pitWant.lat;

  const traffic = trafficStep(drv, car, ctx, path, nearIdx, idx, speed, dt, lineOff, startK,
      { latT, vMul, prof });
  ({ latT, vMul, prof } = traffic);
  const followCap = traffic.followCap;
  // OFF THE LINE INTO A CORNER (an attack, a cover, a dodge): the profile is for the
  // racing line's radius; x m further INSIDE at the apex is a radius R - x, so the corner speed
  // drops by sqrt((R - x) / R). Without it attackers ran wide on the exit (aifieldsuite Realish
  // off-road 142 -> 299 car-s, MEASURED). (applied in the SPEED section: every bend ahead within
  // braking distance, not only the "corners" — Naffcar's banked turns are wider than CORNER_R,
  // and tow passes on their inside slid off: off-road 0 -> 14 car-s, MEASURED)
  // (R2) not making a move -> a soft rejoin, and corners taken for where it really is
  const moving = traffic.conflict || !!state.atk || !!state.cover || !!pitWant.move;
  const { aim, crossMax } = rejoinStep({ drv, car, others, path, nearIdx, speed, dt }, moving,
    { latT, lineOff }, mistakes.latT, lane.shape);
  const steer = quickSteer(quick.view, path, nearIdx, lineOff, latT);
  const slide = steerSlideStep(drv, car, steer.path, nearIdx, idx, speed, steer.lineOff, steer.latT,
    crossMax);
  state.steerHold = { path: steer.path, nearIdx, latT: steer.latT, lineOff: steer.lineOff,
    crossMax };
  return driftOr(drv, ctx, { car, path, nearIdx, idx, speed, dt }, pedalStep(drv, car, path,
      nearIdx, idx, speed, dt, prof, latT, lineOff,
      { push, vMul, jCap, followCap, thrForce, aim, view: quick.view }, slide));
}

/**
 * The HANDS between thinks - the steering recomputed from where the car is now, onto
 * the line and lateral target the last think chose (MEASURED 11-04: holding or gliding the
 * steering for 1/40-1/30 s lost 0.5-0.8 s a lap at Naffcar; with the steering fresh, nothing).
 * @param drv the driver context
 * @param car the car
 * @returns the steer, or null when the last think was not on the line (driving itself out)
 */
export function steerNow(drv: Drv, car: AiCar): number | null {
  const hold = drv.state.steerHold;
  if (!hold) return null;
  const { path, nearIdx, latT, lineOff, crossMax } = hold, size = path.n;
  const idx = (pos: number) => (path.closed ? ((pos % size) + size) % size
    : Math.max(0, Math.min(size - 1, pos)));
  return steerSlideStep(drv, car, path, nearIdx, idx, Math.hypot(car.vx, car.vy), lineOff,
    latT, crossMax).steer;
}
