// The AI's shared shapes. Car shapes describe ONLY the fields src/ai/ and src/highwayrace.ts read
// (types from vehicle.ts / cars.ts); road-level shapes come from JavaScript not converted yet
// (highway.js).
import type { Lane, Surface as GroundSurface } from "../world/types.ts";
import type { Quirk } from './trafficQuirk.ts';
import type { Spec, Surface } from "../cars.ts";
import type { Car, CarTelemetry } from "../vehicle.ts";
import type { AxlePeaks } from "../physics/wheelspin.ts";
import type { DamageCar } from "../damage.ts";
import type { HwLevel } from '../highway/hwtypes.ts';
import type { TrafficPolice } from './trafficPolice.ts';
import type { TrafficTrip } from './trafficTrips.ts';
import type { StoppedCar } from './stopDodge.ts';
import type { SpeedRead } from './dodge.ts';

// One row of DIFFICULTIES: the centre of a difficulty's spread.
export interface Difficulty {
  id: string;
  name: string;
  pace: number;
  lineQ: number;
  wander: number;
  mistake: number;
  slip: number;
}

// What aiTraits returns: one AI's personality, dealt on top of its difficulty.
export interface Traits {
  diff: string;
  // ?opentrack: s of headway kept behind a car it follows, on top of the usual gap (none: 0)
  followGap?: number;
  persona: string;
  skill: number;
  prec: number;
  pace: number;
  lineQ: number;
  wander: number;
  mistake: number;
  slip: number;
  aggression: number;
  defence: number;
  seed: number;
  risk?: number;     // 0..1, later braking / faster entries
  kBrake?: number;   // the braking grip it plans (line.ts K_BRAKE by default)
  // (?wideline) the extra braking grip a skilled driver plans on a circuit or stage line
  brakeGain?: number;
  // (?wideline) the skill share 0..1 (0 at skill 0.3, 1 at 1.0)
  brakeShare?: number;
  paceCeil?: number;   // ?careerramp: the ceiling difficulty's base pace (ai/driverPedals.ts)
  paceK?: number;    // its speed plan's corner and braking grip x this (ai/tune.ts PACE)
  careAware?: number;   // ?firstcorner: how far it looks and how soon it reacts, 0..1
  careBack?: number;   // ?firstcorner: how far it backs off at the first corner, 0..1
  cornerGain?: number;   // ?cornerpace: the plan's grip x this on a dry circuit (cornerpace.ts)
  linkShare?: number;   // ?linkedbends: its share of the quickest line through linked bends
  power?: number;    // its engine power share (a weak driver gives a little away)
  // ?packstyle: 0..1, the room it keeps beside a car it races: today's at 0, paint on paint at 1
  lean?: number;
  tipShare?: number;   // ?rollsense: the share of its car's tip point its corners are planned at
}

// What a driver returns each step (the scripted driver has no reverse).
export interface DriveInput {
  steer: number;
  throttle: number;
  brake: number;
  handbrake: number;
  reverse?: number;
}

// A car's ROAD FRAME on the highway, set once per step by hwFrames.
export interface RoadFrame {
  s: number;
  off: number;
  v: number;
}

// A car model's numbers (cars.ts Spec), the fields the AI reads; the optional ones are
// optional here because the AI is also driven by tools with plain objects.
export type AiSpec = Pick<Spec, 'id' | 'lf' | 'L' | 'mu' | 'paint' | 'wid' | 'len'>
  // (drive: circuit.ts drifts only below 0.5; planGrip: ?racegrip, ai/line.ts carGrip)
  & Partial<Pick<Spec, 'steerMax' | 'aiK' | 'planGrip' | 'drive' | 'tyre'>>;

// A car (vehicle.ts Car), the narrow view of the fields the AI reads.
export interface AiCar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  yawRate: number;
  delta: number;
  num?: number;
  engineOff?: boolean;   // ai/standing.ts: parked, the engine off
  dmgBill?: number;
  spec: AiSpec;
  surface: Pick<Surface, 'mu'>;
  t: Pick<CarTelemetry, 'slipR'>
    & Partial<Pick<CarTelemetry, 'slipF' | 'spinR' | 'spinF' | 'lockedF' | 'lockedR'>>
    & AxlePeaks;
  _hwf?: RoadFrame | null;
  _trOff?: number | null;   // traffic.ts: the lane offset a lane-changing car is heading for
  traffic?: boolean;   // traffic.ts: a traffic car, not another racer
  _hwS?: number;   // traffic.ts: this racer's road distance last step
   // (the hint for its next road frame)
  _jokers?: number;   // main.ts: jokers taken (the joker tactics read it)
  dragMul?: number;   // physics/wake.ts: the tow (1 = no tow)
  joining?: boolean;   // game/pitjoin.ts: coming out of an open track's pits onto the lap
  absOn?: boolean;   // vehicle.ts: the car's ABS works (a lock is its own business)
}

// One point of the highway's road centre line (highway.js): distance along it, curvature.
export interface RoadPoint {
  s: number;
  curv?: number;
}

// The player's place on the highway road (highway.js locate): distance, offset, road direction.
export interface RoadQ {
  s: number;
  off: number;
  dx: number;
  dy: number;
}

// A highway level (highway.ts; highway/hwtypes.ts): highwayrace.ts, ai/roadLine.ts and traffic.ts
// read its road.
export type HighwayLevel = HwLevel;

// What a driver is told each step: hold = keep station (the rolling start), cars = everyone else.
export interface DriveCtx {
  hold?: boolean;
  cars?: AiCar[];
  lap?: number;   // main.ts, circuit driver: the current lap, 1-based
  laps?: number;   // main.ts, circuit driver: the race length
  crossed?: boolean;   // game/ai.ts: the car's race progress is past the start-finish line
  obstacles?: LooseObstacle[];   // main.ts, circuit driver: loose objects near the car
  vMax?: number;   // the most it drives at, m/s (ai/trafficSpeeder.ts)
  // The event asks for drift (game/ai.ts)
  drift?: import('../world/driftevent.ts').DriftEvent;
  // the endless road (game/ai.ts): cars read by the road; a two-way road's middle line
  // (road frame off, m), null on a road with a central reservation (ai/driverOncoming.ts)
  // (hand: -1 on a right-hand road - its road frame's offsets the mirror of the driver's line
  // frame: highway/road.ts HwState.hand)
  road?: { middleOff: number | null; hand?: number };
}

// A loose object on the road (a cone, a tyre) the circuit driver steers round.
export interface LooseObstacle {
  x: number;
  y: number;
  r: number;
  fixed?: boolean;   // a standing post (a lamp): seen off the road too
  ground?: boolean;   // a hill or a pit (game/aisolids.ts): gone round, not stopped for
}

// What decideJoker is told: the driver's ctx plus its own car.
export interface JokerCtx extends DriveCtx {
  self: AiCar;
}

// The drive-out state (ai/driveOut.ts).
export interface DriveOutState {
  t: number;
  revUntil?: number;
  slowT?: number;
  slowFrom?: number;   // m/s when it went slow (gaining since = trying, not stuck)
  nOut?: number;
  outN?: number;
  outAt?: number;
  giveUp?: boolean;
  // (the last think's - held to a car ahead's speed, and the target speed, m/s: ai/driveOut.ts)
  follow?: boolean; capBinds?: boolean; vT?: number;
  heldT?: number;   // s still while held (ai/driveOut.ts HELD_T)
  revAway?: number;   // backing up for room, the nose swung this way (sign; 0 = not)
}

// A point of a path: finishPath sets h, R, turn and mu.
export interface PathPoint {
  x: number;
  y: number;
  h: number;
  R: number;
  turn: number;
  mu: number;
  // the share of the ground's grip the speed plan counts on (ai/roadLine.ts: less by an edge the
  // ground falls away from - a gorge's lip); none: all of it
  edge?: number;
}

// The speed plan's factors: corner and braking grip, the car's cornering g and braking g.
export interface PlanFactors {
  kCorner: number; kBrake: number; gripG: number; brakeG: number;
  tipAy?: number;   // ?rollsense: the sideways acceleration cap, m/s^2 (ai/tipplan.ts)
}

// A point of the racing line: the centre-line point it lies beside and its offset from it.
export interface LinePoint extends PathPoint {
  nx: number;
  ny: number;
  dist: number;
  off: number;
}

// Target speed (m/s) at every point of a path, for one car model.
export type SpeedProfile = Float64Array;

// A path of points (the racing line or a branch) with its speed profiles cached by car model.
export interface Path<P extends PathPoint = PathPoint> {
  pts: P[];
  n: number;
  closed: boolean;
  total: number;
  sp: number;
  prof: Record<string, SpeedProfile>;
  wetEpoch?: number;   // the weather's wetness step the grip (pts mu) was read at (profileOf)
  // the grip the speed plan counts per point (ai/patchPlan.ts)
  muPlan?: Float64Array;
  // (?wideline) the ground's braking grip over its cornering grip per point (surface longK)
  brakeK?: Float64Array;
  // the ground's surface at each point as last read, and the bare road's (ai/line.ts regripPath)
  surfaces?: (GroundSurface | undefined)[];
  bareSurfaces?: GroundSurface[];
  wetnessRead?: number;   // the weather's wetness at that reading
  switchI?: number;   // branch: the main-line index where it leaves
  rejoin?: number;   // branch: the main-line index where it merges back
  // branch: m its lateral target may go off it (the pit lane: to a box; else 2)
  latRoom?: number;
}

// A run of the racing line tighter than CORNER_R.
export interface Corner {
  start: number;
  apex: number;
  turn: number;
  angle?: number;   // circuit.ts: the corner's total turn (rad), summed once when first needed
}

// The racing line of a level (racingLine): a closed path plus the road it was cut from.
export interface RacingLine extends Path<LinePoint> {
  hw: number;
  lat: number[];   // lateral offsets sampled across the road
  mu: number[][];   // grip at every point x lateral offset, smoothed along the track
  best: number[];   // best grip across each cross-section
  cid: Int32Array;   // corner index of each point, -1 on a straight
  corners: Corner[];
  // the lane centres, m off the line - every one as good as the line (the highway)
  lanes?: number[];
  // the near side past the lanes, probed as asked (the highway; ai/sideRoom.ts)
  side?: import('./sideRoom.ts').SideRef;
}

// The branch paths of a level (branches): the joker lane, the start lane.
export interface Branches {
  joker?: Path;
  pit?: Path;   // ?pitstops: the pit lane as a branch (ai/driverPits.ts)
  start?: Path;
  startLane?: Lane;
}

// The measured numbers of one car model (carstats.ts, tools/carstats.mjs): carGrip reads the
// grip and braking, the garage all of them.
export interface CarStat {
  gripG?: number;
  brake100?: number;
  topKph?: number; zeroTo100?: number | null; massKg?: number; drive?: string;
  aids?: { abs: boolean; tcs: boolean } | null;
}

// A mistake in progress: drawn per corner, ends once through the corner.
export interface Mistake {
  kind: string;
  sev: number;
  corner: number;
  inside: boolean;
  t: number;
  fired?: boolean;   // the "throttle" kind: the slide has been started
  spin?: boolean;    // one meant to spin (ai/driverSlide.ts spinChance)
  spun?: boolean;    // ... its throttle held
}

// An overtake in progress: the car attacked, the side taken, the corner (-1 = a tow pass).
export interface Attack {
  car: AiCar;
  side: number;
  corner: number;
  t0: number;
}

// A cover move in progress: the side taken, the corner it is for.
export interface CoverMove {
  side: number;
  corner: number;
  t0: number;
}

// A point of the path the circuit driver follows: the racing line has off,
// a branch (joker, start lane) does not.
export interface DrivePoint extends PathPoint {
  off?: number;
}

// What stands ahead in the way / close behind (circuit.ts): the car, its gap along us and its
// place across.
export interface Lead {
  c: AiCar;
  f: number;
  oc: number;
  vAlong: number;
}
export interface Threat {
  c: AiCar;
  f: number;
  oc: number;
}

// What the circuit driver learns from the cars around it (carsStep) and what it reads from drive.
export interface CarsAcc {
  dodgeT: number; followCap: number; conflict: boolean; lead: Lead | null;
  threat: Threat | null; side: number; alg: number[];
  urgent?: boolean;   // swerving round a car in the way needs the fast rate
  // the car being attacked, m off my path (the attack goes beside it)
  atkLat?: number;
  // the cars seen (gap spotting, ai/gapPick.ts)
  seen?: { fwd: number; lat: number; v: number; across: number; along: number }[];
  // the cars not racing ahead, stopped or crawling (ai/stopDodge.ts)
  stopped?: StoppedCar[];
  // why the lowest follow cap was set (the owner's 11-21 "why held" trace, tools/scratch/
  // _whyheld.mjs: read only)
  why?: string;
  // the car ahead the lowest follow cap is held behind (the lift first: ai/liftFirst.ts)
  hold?: import('./liftFirst.ts').FollowHold;
}
export interface CarsEnv {
  car: AiCar; path: Path<DrivePoint>; nearIdx: number; idx: (pos: number) => number;
  speed: number; prec: number; prof: SpeedProfile; lineOff: number;
  latT: number; startK: number; latLim: number; myLat: number; clear: number; gapF: number;
  along?: number;   // the car ahead's reach along my path, m (ai/dodge.ts)
  dec?: number;     // how fast the car ahead slows, m/s/s as I read it
}

// The circuit driver's state (createAIDriver). Fields without a ? are set when it is made.
export interface CircuitState extends DriveOutState {
  drift?: import('./driftControl.ts').DriftState;   // the slide controller's memory
  // the endless road (ai/driverOncoming.ts): cars read by the road; the cap on its lateral place,
  // m; the oncoming car it is judging and how far off its judgement is (share)
  roadRead?: boolean; roadHand?: number; keepMax?: number; oncomingCar?: AiCar | null;
  misjudge?: number;
  path: Path<DrivePoint>;
  i: number | null;   // null until the first step (and after a relocate) finds its place
  vT: number;
  vTPrev?: number;   // the last step's target speed (a falling plan - ai/driverPedals.ts)
  // the plan's fall, m/s2 (smoothed), and the brake pedal that holds it (the steady pedal)
  zoneDecel?: number; zoneFF?: number;
  lockCap?: number; lockT?: number;   // the brake pedal's cap after a locked wheel (ai/lockFeel.ts)
  // each other car's sight line as last tested (ai/sight.ts)
  sights?: WeakMap<object, { at: number; clear: boolean; since: number }>;
  onBrake?: boolean;   // the foot is on the brake (ai/onefoot.ts)
  followWhy?: string;   // why it is held (CarsAcc.why, or 'stopped'), '' when not
  capBinds?: boolean;   // the follow cap is the target speed this step (not above the plan)
  vPlan?: number;   // m/s the driver wants before any car holds it (the gap picker reads it; tools)
  // (ai/wallMoves.ts) s held walled behind traffic, a flash asked for, when last
  walledS?: number; flashWant?: boolean; flashAt?: number;
  // (read only, the tools): where I am past the lanes - the hard shoulder, a slip
  // road, the verge (ai/wallShoulder.ts)
  optionOn?: 'shoulder' | 'slip' | 'verge';
  optionPickT?: number;   // (the tools): the last s the gap picker chose an option
  // the last boxed moment (ai/boxedTrace.ts; only while a tool sets __AI_WHY)
  boxedNote?: import('./boxedTrace.ts').BoxedNote | null;
  lap: number;
  jokers: number;
  jPlan: number;
  jWant: boolean;
  jDecLap: number;
  jForget: boolean;
  mist: Mistake | null;
  mistCorner: number;
  // the push moment of the corner ahead: corner, speed gain, in it (ai/pushMoment.ts)
  pushCorner?: number; pushGain?: number; pushInside?: boolean;
  dodge: number;
  follow: boolean;
  cap: number;
  // the line the hands hold between thinks (the last think's path, place and target)
  steerHold?: { path: CircuitState['path']; nearIdx: number; latT: number; lineOff: number;
    crossMax: number } | null;
  lastDist: number;
  pushing: boolean;
  thrUntil: number;
  // the corner it is on and its line there (ai/cornerLine.ts)
  clCorner?: number; clB?: number;
  // the gate it heads for and its line to it (ai/gateBlind.ts)
  gate?: import("./gateBlind.ts").GateAim | null;
  ownShape?: import("./gateBlind.ts").GateShape | null;
  gapBase?: number | null;   // the line through the cars chosen last (ai/gapPick.ts)
  edgeReturn?: boolean;   // the edge return is steering me now (ai/edgeReturn.ts)
  offT?: number;   // s its centre has been past the track's edge, -1 on it (ai/rejoin.ts)
  laneLat?: number;   // the lane kept, m off the line (driverLane.ts laneStep)
  lookHeld?: boolean;   // held at the edge by the look before pulling on (driverDrive.ts lookFirst)
  seenV?: WeakMap<object, SpeedRead>;   // speeds read (ai/dodge.ts)
  footK?: number;   // the share of the throttle the driver's foot gives (ai/driverFoot.ts)
  feltGrip?: number;   // 0..1 the grip the driver feels under its tyres (ai/driverFelt.ts)
  atk: Attack | null;
  atkCorner: number;
  // the car ahead the follow cap holds me behind, when it alone set it (the lift first)
  hold?: import('./liftFirst.ts').FollowHold | null;
  hbCorner: number;
  hbUntil: number;
  cover: CoverMove | null;
  covCorner: number;
  leadCar: AiCar | null;
  behindT: number;
  goT?: number;   // drive: the time the car first moved off
  gridLat?: number;   // drive: set with goT, its offset from the line when it set off
  // ?firstcorner (ai/firstcorner.ts): the opening's care and what it reads
  // ?linkedbends (ai/clearLine.ts): the clear value, the blend toward the quick line, the opening
  qClear?: number; qw?: number; qDone?: boolean;
  qOpen?: { start: number; exit: number };
  // ?opencare (ai/openCare.ts): its window, the care, backing off, awareness, the touch reaction
  ocOpen?: { start: number; three: number };
  ocTouchT?: number; ocSide?: number;
  ocCare?: number; ocOn?: boolean; ocEnd?: boolean; ocBack?: number; ocAware?: number;
  fcGap?: boolean; fcEnd?: boolean; atkWait?: number;
  fcDone?: boolean; fcFirst?: number; fcWin?: { oneEnd: number; twoEnd: number };
  fcSawAccident?: boolean; fcPack?: number; fcBack?: number; fcAware?: number;
  wide?: number;   // drive: the width allowed while going round a car outside the usual edge
  wideUntil?: number;   // drive: set with wide
  // ai/stopDodge.ts: the stopped car in my way judged last, and how far off that judgement is
  stopCar?: AiCar | null; stopJudge?: number;
  // the stopped cars my body is clear of (ai/stopDodge.ts inLineOf)
  stopClear?: WeakSet<object>;
  heldT?: number;   // drive: the last think the start held it (driverTraffic.ts)
  // ai/driverSlide.ts: a mistake that spins - turning in until then, the corner's way (+1 / -1)
  spinUntil?: number; spinTurn?: number;
  obst?: number;   // drive: seconds spent dodging loose objects
  nearT?: number;   // drive: seconds with a car ahead
  nAtk?: number;   // drive: attacks made
  towT?: number;   // drive: the time of the last tow-pass check
  coolNext?: number;   // driverCool.ts: when it next weighs up cooling hot tyres
  coolUntil?: number;   // driverCool.ts: cooling until then
  coolLat?: number;   // driverCool.ts: the offset from the line onto cooling ground
  cools?: number;   // driverCool.ts: how many times it has cooled its tyres
  cc?: number;   // drive: the corner it is in or heading for
  driftT?: number;   // drive: seconds drifting
  lastDrift?: number;   // drive: the time it last drifted
  driftOn?: boolean;   // drive: set per corner
  driftBan?: number;   // drive: no drifting until this time
  driftCorner?: number;   // drive: the corner driftOn was decided for
  hbN?: number;   // drive: handbrake pulls made
  // drive: the handbrake turn in hand
  hp?: import("./hairpinTurn.ts").HairpinState;
}

// A traffic car is a real car (vehicle.ts makeCar) plus what traffic.ts puts on it.
export type TrafficVehicle = Car & DamageCar
  & Pick<AiCar, 'traffic' | '_trOff' | '_hwS' | '_hwf'> & {
  lightsOn?: boolean;   // game/sim.ts: the field's headlights
  indicator?: number;   // traffic.ts: -1 / 0 / 1
  hazard?: boolean;   // traffic.ts: a wreck's hazard lights
  brakeLight?: number;   // traffic.ts
  police?: boolean;   // a police car: its roof light bar (ai/trafficPolice.ts)
  blues?: boolean;   // its light bar going: it is chasing you (or passing, ai/roamCop.ts)
  sirenScale?: number;   // a passing police car's siren level, 0..1 (game/sirens.ts)
  angry?: boolean;   // an angry driver, its headlights flashing (render/cars.ts)
};

// One traffic slot: a live car, or (parked) a slot waiting for a free off-screen spot.
export interface TrafficCar {
  car: TrafficVehicle;
  lane: number;
  laneT: number;
  laneOff: number;
  bias: number;
  vWant: number;
  s: number;
  off: number;
  vAl: number;
  ind: number;
  indT: number;
  think: number;
  keepLeftT: number;
  wreck: boolean;
  deadT: number;
  stuckGoT?: number;   // s standing stuck, not on purpose and not queued
  // a rig (ai/trafficRig.ts): its car's trailer is stepped and drawn with it
  rig?: boolean;
  // a pickup, van or 4x4 towing a body on its ball (ai/trafficTow.ts): a rig that is not a lorry
  tow?: boolean;
  parked: boolean;
  kOff: number | null;
  kin: boolean;
  phys: boolean;
  // -1: it drives the other way (the other carriageway or lane); none / 1: our way
  dir?: number;
  // a faster driver: its cruise kept when it is handed a lane
  quick?: boolean;
  // a drifting or wobbling driver (ai/trafficQuirk.ts)
  quirk?: Quirk | null;
  // a speeder: the racing driver at its wheel (ai/trafficSpeeder.ts)
  racer?: TrafficRacer | null;
  // a car with an issue, pulling over or stopped (ai/trafficBreak.ts)
  broke?: TrafficBroke | null;
  // a police car (ai/trafficPolice.ts) - or an angry driver chasing as one
  police?: TrafficPolice | null;
  // s it still keeps moving over to let someone by, and m it has edged toward the
  // hard shoulder (ai/trafficYield.ts)
  yieldT?: number;
  edge?: number;
  // ?moveover: what it does for a gap on its left (1 speeds up, -1 eases off), s to its next choice
  wayMode?: number;
  wayT?: number;
  // when each driver flashed it - you, a racer (sim s, the last 20 s)
  flashBy?: Map<object, number[]>;
  // the station (its road s) it has passed or chosen (one roll a station)
  stationAt?: number;
  // a trip off or onto the road - leaving by a slip, for fuel, joining from an
  // on-ramp (ai/trafficTrips.ts) - and the slip road (its road s) it rolled for last
  trip?: TrafficTrip | null;
  slipAt?: number;
}

/** The racing driver at a speeder's wheel (ai/circuit.ts createAIDriver). */
export interface TrafficRacer {
  drive: (car: AiCar, dt?: number, ctx?: DriveCtx | (() => DriveCtx)) => DriveInput;
  relocate: () => void;
}

/**
 * A car with an issue: where it stops (m off the road's line), the speed it holds
 * now (m/s), the offset it steers for now, and whether it has stopped.
 */
export interface TrafficBroke { stopOff: number; v: number; off: number; stopped: boolean;
  // a stop for fuel (ai/trafficFuel.ts) - the pumps' road s, s left there,
  // pulling out
  at?: number; wait?: number; out?: boolean;
  // joining from the garage's slip road (ai/trafficGarageSlip.ts): m past the station it began,
  // m of road it takes
  joinAt?: number; joinM?: number }

// Everyone on the road in road coordinates (stepTraffic): along, sideways, speed along.
export interface TrafficEnt {
  car: AiCar;
  s: number;
  off: number;
  v: number;
  t?: TrafficCar;   // a traffic car
  you?: boolean;   // you or an AI: a real car
}
