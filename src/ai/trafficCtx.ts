// ai/trafficCtx.ts: the constants and the one context object the highway traffic (traffic.ts
// createTraffic) shares with its step functions (trafficSpawn.ts, trafficStep.ts,
// trafficDrive.ts, trafficKin.ts).
import type { HighwayLevel, TrafficCar, TrafficVehicle } from "./types.ts";
import type { PoliceOrders } from "./trafficPolice.ts";
import type { TrafficStyle } from "./trafficStyle.ts";
import { CLOCK, calendarAt } from '../world/clock.ts';
import { BATCH5_TRAFFIC, batch5Share } from '../newcars6.ts';
import { BATCH6_TRAFFIC, batch6Share } from '../newcars7.ts';
import { BATCH6B_TRAFFIC, batch6bShare } from '../newcars8.ts';
import { BATCH7_TRAFFIC, batch7Share } from '../newcars9.ts';
import { BATCH9_TRAFFIC, batch9Share } from '../newcars10.ts';
import { BATCH8_TRAFFIC, batch8VanShare } from '../newcars12.ts';
import { BATCH10_TRAFFIC, batch10Share } from '../newcars13.ts';
import { BATCH11_TRAFFIC, batch11Share } from '../newcars14.ts';
import { BATCH12_TRAFFIC, batch12Share } from '../newcars17.ts';
import { BATCH13_TRAFFIC, batch13Share } from '../newcars18.ts';
import { BATCH13_PAIR_TRAFFIC, batch13PairShare } from '../newcars19.ts';
import { BATCH14_TRAFFIC, batch14Share } from '../newcars20.ts';
import { BATCH14_PAIR_TRAFFIC, batch14PairShare } from '../newcars21.ts';
import { BATCH16_PAIR_TRAFFIC, batch16PairShare } from '../newcars23.ts';
import { BATCH17_TRAFFIC, batch17Share } from '../newcars24.ts';
import { BATCH17_PAIR_TRAFFIC, batch17PairShare } from '../newcars25.ts';

// what is on the road (weights) — road cars only; vans / lorries come with the traffic
// vehicles (TODO 4). A car not in the roster is left out (trafficSpawn.ts): a new car behind its
// switch (newcars.ts). The Transfit stands for all vans: 2.4 is 17 % of the picks, the
// vans' share of Great Britain's road traffic (DfT road traffic estimates 2023; cars 76 %).
// The Defunder stands for the Land Rovers: 0.4 is ~3.4 % of the cars (1.1 M of Great Britain's
// ~34 M licensed cars; DfT / DVLA licensing statistics), ~2.8 % of the picks. The Focust stands
// for the Focus: 0.37 is ~3 % of the cars (1.05 M of ~35 M; SMMT Motorparc 2023).
// The vans' 2.4 split between the three Transfits by these parts of 100 (EST: no registration
// split found; the MWB the commonest of the big Transits): the L2 MWB 40, the L3 LWB 30, the Mk7
// SWB 30.
// The Routemonster stands for the buses: 0.07 is ~0.5 % of the picks, the buses' and coaches'
// share of Great Britain's road traffic (DfT road traffic estimates).
// The Land Rovers' 0.4 split between the Defunder and the Strange Rover: 0.15 / 0.25 (owner; EST,
// Range Rovers outnumber Defenders).
const DEFUNDERS = 0.15, STRANGE_ROVERS = 0.25;
// The rare ones at their real share of the cars (DVLA licensing data via howrareismycar.co.uk,
// against ~34 M cars and the cars' ~12.3 of the weights): every Saxo, 2,306 licensed (2025) -
// 0.0068 %, 0.00083 - about 1 car in 15,000; the Clio Renaultsport Cup, 210 (2025) - 0.00062 %,
// 0.000076 - about 1 car in 160,000.
const RARE: [string, number][] = [['saxo-vtr', 0.00083], ['cleo-rs200', 0.000076]];
// The Model 3 at its share the same way: ~133,000 licensed (2025 Q4, DVLA via
// howmanyleft.co.uk) - 0.39 %, 0.048 - about 1 car in 260.
const TESLAS = 0.048;
// The Ibiza the same way (every Ibiza): ~204,700 licensed (2025 Q4, DVLA via
// stillontheroad.co.uk) - 0.60 %, 0.074 - about 1 car in 170.
const IBIZAS = 0.074;
// The A4 the same way (every A4): ~226,700 licensed (2025 Q4, DVLA via stillontheroad.co.uk) -
// 0.67 %, 0.082 - about 1 car in 150.
const AUDI_A4S = 0.082;
// the Fiester stands for every Fiesta, 1,270,805 licensed (2025 Q4, DVLA via
// stillontheroad.co.uk, as the Ibiza's) - 3.7 %, 0.46 - about 1 car in 27; its weight comes off the
// generic hatch (owner 11-22: the road keeps its real proportions, the real model taking its
// share).
const FIESTERS = 0.46;
// the Coarsa: every Corsa, 910,371 licensed (2025 Q4, the same source) - 2.7 %, 0.33 - about 1 car
// in 37; off the generic hatch as the Fiester's.
const COARSAS = 0.33;
// the Pollo: every Polo, 664,288 licensed (2025 Q4, the same) - 2.0 %, 0.24 - about 1 car in 51;
// off the generic hatch.
const POLLOS = 0.24;
// the Ashtray: every Astra, 542,470 licensed (2025 Q4, the same) - 1.6 %, 0.20 - about 1 car in 62;
// off the generic hatch.
const ASHTRAYS = 0.2;
// the Cashcow: every Qashqai, 676,625 licensed (2025 Q4, the same) - 2.0 %, 0.24 - about 1 car in
// 51; off the generic estate (the SUVs' and estates' stand-in).
const CASHCOWS = 0.24;
// the Yawris: every Yaris, 570,802 licensed (2025 Q4, the same) - 1.7 %, 0.21 - about 1 car in 59;
// off the generic hatch.
const YAWRISES = 0.21;
// the Pugoat 106: every 106, 3,393 licensed (2025 Q4, the same; 13,681 more SORN) - 0.010 %, 0.0012
// - about 1 car in 10,000, rarer than the Saxo; off the generic hatch.
const PUGOATS = 0.0012;
// the Sportsage: every Sportage, 403,137 licensed (2025 Q4, the same) - 1.2 %, 0.15 - about 1 car
// in 82; off the generic estate.
const SPORTSAGES = 0.15;
// the Octayevia: every Octavia, 213,179 licensed (2025 Q4, the same) - 0.63 %, 0.077 - about 1 car
// in 160; off the generic estate.
const OCTAYEVIAS = 0.077;
// the Sprintah: every Sprinter, ~267,000 licensed LGVs in GB (2022, DfT VEH0120 via Statista; the
// site's van tables too thin to use) of ~4.5 M (DfT 2022) - 5.9 % of the vans' VANS, 0.14; off
// VANS, so the Transits keep their parts of the rest.
const SPRINTAHS = 0.14;
// the MX-Fiver: every MX-5 (all generations: the NA not split out), 78,018 licensed (2025 Q4, DVLA
// via stillontheroad.co.uk; 35,150 more SORN) - 0.23 % of cars, 0.028; off the generic rear-drive
// hatch (the sports cars' stand-in).
const MXFIVERS = 0.028;
// the Em3: every M3 (all generations: the E46 not split out), 26,986 licensed (2025 Q4, the same;
// 9,551 more SORN) - 0.08 % of cars, 0.0098; off the generic saloon (the 3 Serious, an E46 330i).
const EM3S = 0.0098;
// the Lanced: every Lancer (the Evos not split out), 6,093 licensed (2025 Q4, the same; 4,053 more
// SORN) - 0.018 % of cars, 0.0022; off the generic saloon.
const LANCEDS = 0.0022;
// the Civvic Type Arr: every Civic Type R (all generations: the FK8 not split out), 16,490 licensed
// (2025 Q4, the same; 7,814 more SORN) - 0.05 % of cars, 0.0060; off the generic hatch.
const CIVVICRS = 0.006;
// the Truenoh: the register has no AE86 split (every Corolla 149,907); its Japanese name "Sprinter"
// has 10 licensed (2025 Q4, the same) - 0.0000036, about 1 vehicle in 4 million: at its real
// share it all but never shows (the owner: rare classics at their real share); off the rear-drive
// hatch.
const TRUENOHS = 0.0000036;
// the Novice: every Nova, 572 licensed (2025 Q4, the same; 4,896 more SORN) - 0.0017 % of cars,
// 0.0002, about 1 vehicle in 70,000; off the generic hatch.
const NOVICES = 0.0002;
// the Gulf Mk2: the register's "GOLF GTI" first registered 1984-92 (the Mk2's years), 1,192
// licensed (2025 Q4; howmanyleft.co.uk) - 0.0035 % of cars, 0.00043, ~1 vehicle in 34,000; off the
// generic hatch (the Mk7 Gulf GTEye).
const GULFMK2S = 0.00043;
// the Escourt: every RS 2000 (all marks: the Mk2 not split out), 548 licensed (2025 Q4, the
// register) - 0.0016 % of cars, 0.0002, ~1 vehicle in 75,000; off the generic saloon.
const ESCOURTS = 0.0002;
// the Silica: the register's "CELICA GT-FOUR", 31 licensed (2026 Q2; howmanyleft.co.uk; 103 more
// SORN) - 0.000011, about 1 vehicle in 1.3 million: at its real share it all but never shows;
// off the rear-drive hatch.
const SILICAS = 0.000011;
// the Sierrah: every Sierra RS Cosworth (the three-door not split out), 704 licensed (2026 Q2;
// howmanyleft.co.uk; ~2,200 more SORN) - 0.00025, ~1 vehicle in 59,000; off the rear-drive hatch.
const SIERRAHS = 0.00025;
// the Pugoat 205: every 205 GTI (the 1.6 and 1.9 not split), ~1,200 licensed (2026 Q2; howmanyleft;
// ~5,500 more SORN) - 0.00043, ~1 vehicle in 34,000; off the generic hatch.
const PUGOAT205S = 0.00043;
// the Cinq: every R5 GT Turbo, 281 licensed (2026 Q2; howmanyleft; ~1,300 more SORN) - 0.0001, ~1
// vehicle in 150,000; off the generic hatch.
const CINQS = 0.0001;
// Batch 1's "1 car in N" above is among CARS (the cars' weights sum to 12.3); with the vans, the
// buses and the rest on top the whole traffic weighs ~14.8, so among ALL VEHICLES (MEASURED,
// tools/scratch/_trafficmix.mjs, 200,000 draws, all ten on): the Fiester 1 in 32, Coarsa 47,
// Cashcow and Pollo 61-62, Yawris 69, Ashtray 75, Sportsage 101, Sprintah 110, Octayevia 190, the
// 106 ~11,800.
// The school bus: rare (an American bus on British roads - owner: "rare"), 0.02 (EST: ~1 in 700
// of the traffic), and only on the school runs (SCHOOL_RUNS, the game's clock: world/clock.ts).
const SCHOOL_BUSES = 0.02;
// hours of the school runs, morning and afternoon (EST, UK school hours); the days of the clock's
// 7-day week that are the weekend (no school run: its last two)
const SCHOOL_RUNS: [number, number][] = [[7.5, 9], [14.75, 16.5]], WEEKEND_DAYS = [5, 6];
// vehicles that keep their own paint in the traffic (a school bus is yellow; the Routemonster
// always London red - owner)
export const OWN_PAINT = new Set(['skool-bus', 'routemonster', 'adl-enviro400']);

/**
 * Whether a vehicle may be picked for the traffic now: the school bus only on the school runs of
 * a weekday by the game's clock (never without the clock); every other always.
 * @param vehId the vehicle
 * @returns in service
 */
export function inService(vehId: string): boolean {
  if (vehId !== 'skool-bus') return true;
  if (!CLOCK.isOn) return false;
  const { hour, dayInSeason } = calendarAt(CLOCK.eventS);
  if (WEEKEND_DAYS.includes(dayInSeason)) return false;
  return SCHOOL_RUNS.some(([from, until]) => hour >= from && hour < until);
}
const VANS = 2.4;
// The vans' parts of 100, four ways: the Transfit Custom 40 (SMMT: the UK's best-selling van,
// 2013-23), the L2 MWB 25, the Mk7 SWB 20, the L3 LWB 15 (EST: no registration split by
// wheelbase found).
const VAN_PART = { custom: 40, mwb: 25, lwb: 15, swb: 20 };
/** One Transit's weight: its part (of 100) of the vans' VANS less the Sprintah's and batch 8's. */
const vanWeight = (part: number) => (VANS - SPRINTAHS - batch8VanShare()) * part / 100;
export const VEH: [string, number][] = [
  ['hatch-fwd', 3 - FIESTERS - COARSAS - POLLOS - ASHTRAYS - YAWRISES - PUGOATS - CIVVICRS
    - NOVICES - GULFMK2S - PUGOAT205S - CINQS - batch5Share('hatch-fwd')
    - batch10Share('hatch-fwd') - batch13Share('hatch-fwd')
    - batch13PairShare('hatch-fwd') - batch14Share('hatch-fwd')
    - batch14PairShare('hatch-fwd') - batch17PairShare('hatch-fwd')
    - batch12Share('hatch-fwd')],
  ['saloon-rwd', 3 - EM3S - LANCEDS - ESCOURTS - batch6Share('saloon-rwd')
    - batch6bShare('saloon-rwd') - batch7Share('saloon-rwd')
    - batch9Share('saloon-rwd') - batch13Share('saloon-rwd')
    - batch16PairShare('saloon-rwd')],
  ['estate-4x4', 2.5 - CASHCOWS - SPORTSAGES - OCTAYEVIAS - batch5Share('estate-4x4')
    - batch6Share('estate-4x4') - batch6bShare('estate-4x4') - batch7Share('estate-4x4')
    - batch11Share('estate-4x4') - batch14Share('estate-4x4')],
  ['mini-fwd', 1.5],
  ['hatch-rwd', 1 - MXFIVERS - TRUENOHS - SILICAS - SIERRAHS - batch5Share('hatch-rwd')
    - batch6Share('hatch-rwd') - batch6bShare('hatch-rwd') - batch7Share('hatch-rwd')
    - batch9Share('hatch-rwd') - batch13Share('hatch-rwd')
    - batch14PairShare('hatch-rwd') - batch16PairShare('hatch-rwd')
    - batch17Share('hatch-rwd')
    - batch12Share('hatch-rwd')],
  ['muscle-rwd', 0.4 - batch6Share('muscle-rwd') - batch6bShare('muscle-rwd')],
  ['lambo-awd', 0.12 - batch6Share('lambo-awd') - batch6bShare('lambo-awd')
    - batch13Share('lambo-awd')],
  ['transfit-van', vanWeight(VAN_PART.mwb)],
  ['defunder-110', DEFUNDERS], ['focust-st', 0.37],
  ['routemonster', 0.07 - batch6Share('routemonster')],
  ['transfit-lwb', vanWeight(VAN_PART.lwb)], ['transfit-swb', vanWeight(VAN_PART.swb)],
  ['transfit-custom', vanWeight(VAN_PART.custom)],
  ['strange-l322', STRANGE_ROVERS],
  ...RARE, ['tesla-m3', TESLAS], ['seat-ibiza', IBIZAS], ['ordi-a4', AUDI_A4S],
  ['fiester-mk7', FIESTERS] as [string, number],
  ['coarsa-c', COARSAS] as [string, number],
  ['pollo-6r', POLLOS] as [string, number],
  ['ashtray-j', ASHTRAYS] as [string, number],
  ['cashcow-j11', CASHCOWS] as [string, number],
  ['yawris-xp90', YAWRISES] as [string, number],
  ['pugoat-106', PUGOATS] as [string, number],
  ['sportsage-ql', SPORTSAGES] as [string, number],
  ['octayevia-mk3', OCTAYEVIAS] as [string, number],
  ['sprintah-w906', SPRINTAHS] as [string, number],
  ['mxfiver-na', MXFIVERS] as [string, number],
  ['em3-e46', EM3S] as [string, number],
  ['lanced-evo6', LANCEDS] as [string, number],
  ['civvic-fk8', CIVVICRS] as [string, number],
  ['truenoh-ae86', TRUENOHS] as [string, number],
  ['novice-gte', NOVICES] as [string, number],
  ['gulf-mk2', GULFMK2S] as [string, number],
  ['escourt-rs2000', ESCOURTS] as [string, number],
  ['silica-st205', SILICAS] as [string, number],
  ['sierrah-cossie', SIERRAHS] as [string, number],
  ['pugoat-205', PUGOAT205S] as [string, number],
  ['cinq-gtturbo', CINQS] as [string, number],
  ['skool-bus', SCHOOL_BUSES],
  // car batch 5's, each at its real share while its switch is on (newcars6.ts)
  ...BATCH5_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 6's, each at its share (newcars7.ts)
  ...BATCH6_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 6 part B, each at its share (newcars8.ts)
  ...BATCH6B_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 7, each at its share (newcars9.ts)
  ...BATCH7_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 9, each at its share (newcars10.ts)
  ...BATCH9_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 11, each at its share (newcars14.ts)
  ...BATCH11_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 13, each at its share (newcars18.ts)
  ...BATCH13_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 14, each at its share (newcars20.ts, newcars21.ts)
  ...BATCH14_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  ...BATCH14_PAIR_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  ...BATCH16_PAIR_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  ...BATCH17_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  ...BATCH17_PAIR_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 13's pairs (road cars), each at its share (newcars19.ts)
  ...BATCH13_PAIR_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 12's two road cars, each at its share, (newcars17.ts)
  ...BATCH12_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 10, each at its share (newcars13.ts)
  ...BATCH10_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
  // car batch 8 part A's vans, each at its share (newcars12.ts)
  ...BATCH8_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),
];
// real-road colours: mostly silver / white / black / grey (each its own sprite, cached by
// id + paint)
export const PAINTS: [string, string, number][] = [
  ['#b9bdc4', '#6f747c', 4], ['#e6e8ea', '#9aa0a8', 3], ['#22252b', '#0e1013', 3],
  ['#5b626d', '#353a42', 3], ['#1f3a6e', '#10223f', 1.5],
  ['#9c2a2a', '#5a1515', 1.5], ['#2f5d3a', '#1a3622', 0.8], ['#7a6340', '#453720', 0.6],
  ['#3c6fa8', '#22426a', 1], ['#c7b98f', '#7d7255', 0.6],
];
export const PER_LANE = 6;          // cars per lane at 100 % density (motorway: 18)
export const MAX_CARS = 24;
export const CROSS_T = 6;           // s a lane change takes, indicating included, + a margin
// m along the road from you / an AI inside which traffic is a real physics car
// (LOD; 0.75 s at a 220 km/h closing speed)
export const PHYS_NEAR = 45;
// a speeder out of sight (carried, the traffic's own lane logic): its lane changes
// SPEEDER_LAT x as quick, signalled SPEEDER_IND s; it follows at SPEEDER_HEADWAY s (tailgates) and
// looks SPEEDER_LOOK_M ahead for a slower car to go round, either side (MEASURED, a probe: carried
// with the traffic's own, a speeder sat at 100-104 km/h behind a cruising car for 20 s and more)
export const SPEEDER_LAT = 2.5, SPEEDER_IND = 0.3, SPEEDER_HEADWAY = 0.5, SPEEDER_LOOK_M = 90;

/**
 * How fast a car moves across, m/s (the style's latV, 3.65 m in ~4 s by default): a speeder's
 * SPEEDER_LAT x quicker.
 * @param ctx the traffic
 * @param slot the car
 * @param slot.racer a speeder's driver
 * @returns m/s
 */
export const latOf = (ctx: TrafficCtx, slot: { racer?: unknown }) => {
  const latV = ctx.style.driving.latV;
  return slot.racer ? latV * SPEEDER_LAT : latV;
};
// m along the road from you (+ out of view)
export const RECYCLE_BEHIND = 70, RECYCLE_AHEAD = 520, HARD_BEHIND = 320;
export const SPAWN_AHEAD = [300, 470], SPAWN_BEHIND = [150, 240];
// m behind you a chaser is sent from (ai/trafficPolice.ts): out of sight on screen, inside its
// sight of you (ai/policeHeat.ts SIGHT_M)
export const CHASE_BEHIND = [110, 170];

/** The traffic's state: its slots, the live cars, the counters and the random source. */
export interface TrafficCtx {
  rnd: () => number;
  // the mix and the driving (ai/trafficStyle.ts): today's unless a Story run hands another;
  // baseStyle is the run's own, style what it is now (shifted by the clock: ai/trafficLife.ts)
  style: TrafficStyle;
  baseStyle: TrafficStyle;
  lifeMinute?: number;
  list: TrafficCar[];
  level: HighwayLevel | null;
  want: number;
  placed: number;
  recycled: number;
  // cars deleted (stopped or wrecked out of view)
  gone?: number;
  // cars removed for standing stuck, and of them those on screen (tools measure it)
  stuckOut?: number; stuckSeen?: number;
  // rigs put on the road, and those a spot's room refused (ai/trafficRig.ts)
  rigsMade?: number; rigsRefused?: number;
  // the rigs: the ask the dealing aims at, and the on-screen vehicle-seconds and rig-seconds it
  // is steered by (ai/trafficRig.ts steerRigAsk)
  rigAsk?: number; rigScreenS?: number; rigSeenS?: number;
  visHits: number;
  // the LIVE cars (drawn + collided); a parked slot (waiting for a free off-screen spot)
  // is not in it
  cars: TrafficVehicle[];
  // those of them the racers read: not the far side of a central reservation's barrier
  // (MEASURED, hwracecheck: reading the other way's cars 7.6 m across on the dual
  // carriageway, the racers ran 9-12 km/h slower)
  ourSide: TrafficVehicle[];
  // what the heat tells the police (ai/trafficPolice.ts ordersOf)
  police?: PoliceOrders;
  // the driverless cars a transporter dropped where no spare slot took them (ai/trafficDrop.ts)
  wrecks?: TrafficVehicle[];
  // the real cars standing in a level's bays (ai/trafficParked.ts) and its look-out clock, s
  parked?: import("./trafficParked.ts").ParkedCar[];
  parkedClock?: number;
  // the yard cars in view that are not bodies: only drawn (ai/trafficParked.ts)
  standing?: TrafficVehicle[];
  // the roaming learner traffic (ai/trafficRoam.ts)
  roam?: import("./roamCar.ts").RoamWorld;
}

/** Is (x, y) at road distance dist on screen right now? */
export type VisFn = (x: number, y: number, dist: number) => boolean;

/** The road geometry (! : only called once resetTraffic has set the level). */
export const geo = (ctx: TrafficCtx) => ctx.level!._hw.geo;

/**
 * The road's hand: +1, -1 on a right-hand road (highway/road.ts HwState.hand) - a car's indicator
 * is its own lamp side; the traffic's, set in the road's terms, is turned by it.
 * @param ctx the traffic
 * @returns +1 or -1
 */
export const handOf = (ctx: TrafficCtx): number => ctx.level?._hw?.hand ?? 1;
