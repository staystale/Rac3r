// engineheat.ts - RADIATOR + ENGINE TEMPERATURE (car systems C3; owner: a thermostat holds the
// engine at its temperature, airflow / air temperature / rain / splashes cool it, a front hit
// cracks the radiator and the water drips out, it overheats only when the water is nearly gone,
// power fades when hot, and it SEIZES - RESET mends it; an oil leak -> pressure light -> seize).
// A lumped engine: heat comes in by the power used (throttle x revs), goes out through the
// radiator (thermostat opening, the water left, the airflow over it, engine minus air) and a
// little through the block. With a full radiator it holds ~88-90 C on any day, a crawl at 40 C
// included; with the water gone only the block sheds heat, so driving on rises ~0.5-1 C a second
// and coasting cools it. damage.ts owns the cracks (a hit) and folds the power share into
// car.wreck; RESET / RESTART / an AI's reset mend it with the rest of the damage.
// THE LEAK IS WATER (owner: the same liquid as the rain, behaving the same): what leaks out
// lands as the tyres' water in the wear cells (world/puddles.ts rules - the field's look and the
// puddle grip, tyres clear it, it dries in a dry spell, freezes to black ice, churns dirt to
// mud), a cell's worth for every 1 / WATER_CELLS of the radiator lost: the worse the leak, the
// closer together the wet cells; a car standing still pools under its nose.
import { WEATHER } from '../world/weather.ts';
import { SPRAY_WET } from '../world/surfaces.ts';
import { getCell, wearDirty, WEAR_CELL } from '../world/wear.ts';
import { spillOil, DRIP_GEN, DROP_TRIES } from '../world/oil.ts';
import { noteLiquid } from '../liquidqueue.ts';
import { deckShiftOf } from '../world/deckwear.ts';
import { radiatorAt, sumpAt } from './leakplaces.ts';

/** The engine state on a car. */
export interface EngineState {
  engT: number;          // engine temperature, C
  engWater: number;      // radiator water, 1 full .. 0 empty
  engLeak: number;       // water lost a second (0 = sound)
  engOil: number;        // oil, 1 full .. 0 empty
  oilLeak: number;       // oil lost a second (0 = sound)
  seizeT: number;        // s of seizing (130 C+ or no oil); SEIZE_S seizes it
  engSeized: boolean;    // seized: no power until a reset
  engDead: boolean;      // seized by SEVERE damage (physics/enginedeath.ts), not by heat
  engDeathRule: string;  // which rule killed it ('a' pair crushed, 'b' car too broken; '' none)
  engPowerK: number;     // the power share heat leaves, 1 .. 0 (damage.ts derive reads it)
  leakCells: number;     // wet cells owed by the water lost (one lands each time it passes 1)
  oilCells: number;      // oil cells owed by the oil lost (world/oil.ts)
  faultPowerS: number;   // s left of a QUALITY fault's power loss (physics/faults.ts)
  faultPowerK: number;   // the share of its power the engine keeps through it (0: cut out)
}
/** A car as this file reads it. */
export interface EngineCar extends Partial<EngineState> {
  x: number; y: number; vx: number; vy: number; heading: number; rpm: number;
  crossing?: number;   // the bridge / tunnel it is on (world/crossings.ts)
  spec: { redline: number; len: number; wid?: number; id?: string };
  throttleUsed?: number;
  wheelSurf?: ({ spray?: unknown } | null)[] | null;
}

// C: the thermostat starts to open at THERMO_C and is fully open THERMO_SPAN later (holds ~88-90)
const THERMO_C = 87, THERMO_SPAN = 5;
// C a second of heat in: HEAT_FULL at full throttle at the redline, HEAT_IDLE_SHARE of it idling
const HEAT_FULL = 1.6, HEAT_IDLE_SHARE = 0.08;
// the radiator: C a second per C over the air per unit of airflow, fully open with full water;
// it loses its grip on the heat only below RAD_LOW_WATER water (owner: overheats nearly empty).
// RAD_K 0.1 holds a full-throttle crawl at 40 C air under 92 C.
const RAD_K = 0.1, RAD_LOW_WATER = 0.25;
// airflow: the fan at a standstill, + up to 1 by FULL_AIR_MPS, rain and wheel splashes on top
const FAN_AIR = 0.35, FULL_AIR_MPS = 30, RAIN_AIR = 0.3, SPLASH_AIR = 0.6;
// what the block sheds with no radiator, C a second per C over the air, up to 1 + BLOCK_AIR
// times that in the full airflow (coasting at 70 km/h with the water gone cools ~0.1 C a second)
const BLOCK_K = 0.0015, BLOCK_AIR = 1;
// power fades from FADE_FROM_C to FADE_LOW at SEIZE_C; SEIZE_S s at SEIZE_C (or with no oil)
// seizes it
const FADE_FROM_C = 115, FADE_LOW = 0.5, SEIZE_C = 130, SEIZE_S = 10;
// a front hit adding CRACK_HIT+ to a front corner cracks the radiator: empty in SLOW_LEAK_S, down
// to FAST_LEAK_S for a hit of CRACK_HIT + CRACK_SPAN
const CRACK_HIT = 0.15, CRACK_SPAN = 0.45, SLOW_LEAK_S = 240, FAST_LEAK_S = 40;
// a front hit adding SUMP_HIT+ cracks the sump SUMP_P of the time, a rollover impact ROLL_SUMP_P;
// the light comes on under OIL_LOW
const SUMP_HIT = 0.35, SUMP_P = 0.3, ROLL_SUMP_P = 0.1;
// (owner: "worse damage leaks faster"): the sump's crack by the hit's size, as the
// radiator's - drained in OIL_SLOW_S from a SUMP_HIT hit down to OIL_FAST_S from SUMP_HIT +
// SUMP_SPAN; a roll's impact as ROLL_SUMP_SIZE; a later crack WIDENS a leaking one by its own
// size's rate (each leak at most MAX_LEAK a second: emptied in 30 s)
const OIL_SLOW_S = 120, OIL_FAST_S = 60, SUMP_SPAN = 0.45, ROLL_SUMP_SIZE = 0.5;
const MAX_LEAK = 1 / 30;
export const OIL_LOW = 0.2;
// a full radiator's water, in wear cells of water on the ground (1.5 m squares; it leaves the car
// under its radiator: physics/leakplaces.ts)
const WATER_CELLS = 60;
// ?crashspill (owner 12-05): a cracked radiator's burst: up to WATER_BURST_MAX wear cells of its
// own water at once (by the crack's size, never more than is left), landing within
// WATER_BURST_REACH_M x sqrt(cells / 4) m of the radiator (m)
const WATER_BURST_MAX = 8, WATER_BURST_REACH_M = 1.5;
// a full sump's oil, in wear cells of oil on the ground, dripped under the engine
const OIL_CELLS = 20;
// the power share moves car.wreck in steps this big (derive is not run every step)
const POWER_STEP = 0.01;


/**
 * Makes the engine state new: warm, full of water and oil, nothing leaking.
 * @param car the car
 */
export function engineInit(car: EngineCar): void {
  car.engT = THERMO_C + 1;
  car.engWater = 1;
  car.engLeak = 0;
  car.engOil = 1;
  car.oilLeak = 0;
  car.seizeT = 0;
  car.engSeized = false;
  car.engDead = false;
  car.engDeathRule = '';
  car.engPowerK = 1;
  car.leakCells = 0;
  car.oilCells = 0;
  car.faultPowerS = 0;
  car.faultPowerK = 1;
}

/**
 * The share of the wheels throwing water (a puddle or a wet road), 0..1.
 * @param car the car
 * @returns 0..1
 */
function splashShare(car: EngineCar): number {
  const under = car.wheelSurf;
  if (!under) return 0;
  let wet = 0;
  for (const ground of under) if (ground && ground.spray === SPRAY_WET) wet++;
  return wet / 4;
}

/**
 * C a second the radiator and the block take out at the car's temperature.
 * @param car the car
 * @param state the engine state
 * @returns C a second
 */
function coolingRate(car: EngineCar, state: EngineState): number {
  const speed = Math.hypot(car.vx, car.vy);
  const overAir = state.engT - WEATHER.tempC;
  const open = Math.max(0, Math.min(1, (state.engT - THERMO_C) / THERMO_SPAN));
  const water = Math.min(1, state.engWater / RAD_LOW_WATER);
  const speedShare = Math.min(1, speed / FULL_AIR_MPS);
  const airflow = FAN_AIR + speedShare + RAIN_AIR * WEATHER.rain
    + SPLASH_AIR * splashShare(car) * Math.min(1, speed / 5);
  return RAD_K * open * water * airflow * overAir
    + BLOCK_K * (1 + BLOCK_AIR * speedShare) * overAir;
}

/**
 * The power share the heat leaves: 1 under FADE_FROM_C, FADE_LOW at SEIZE_C, 0 seized.
 * @param state the engine state
 * @returns 0..1
 */
function heatPower(state: EngineState): number {
  if (state.engSeized) return 0;
  const over = Math.max(0, Math.min(1, (state.engT - FADE_FROM_C) / (SEIZE_C - FADE_FROM_C)));
  const fault = state.faultPowerS > 0 ? state.faultPowerK : 1;
  return (1 - (1 - FADE_LOW) * over) * fault;
}

/**
 * Water lands on the ground under the radiator: bare ground in that wear cell becomes the tyres'
 * water (as meltwater does, world/puddles.ts); a cell already covered takes it in. (A crash-cushion
 * barrel's water lands the same way: cones/coneCushion.ts.)
 * @param x world x, m
 * @param y world y, m
 */
export function wetCellAt(x: number, y: number): boolean {
  const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true);
  if (!cell || cell.fixed) return false;
  if (cell.cover) return cell.cover === 'wet';
  cell.cover = 'wet';
  cell.standing = true;
  cell.dry = 0;
  cell.scrub = 0;
  cell.passes = 0;
  cell.current = 'wet';
  wearDirty.push(cell);
  return true;
}

/**
 * Lets the water and oil out; the water lands on the ground as water, the oil as oil.
 * @param car the car
 * @param state the engine state
 * @param dt the step, s
 */
/**
 * Where a leak lands: a point of the car (on a bridge or in a tunnel, its own ground).
 * @param car the car
 * @param along share of its length ahead of the middle
 * @param across share of its width to the right
 * @returns world [x, y]
 */
function leakPoint(car: EngineCar, along: number, across: number): [number, number] {
  const ahead = car.spec.len * along, out = (car.spec.wid ?? 1.8) * across;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  return [car.x + deckShiftOf(car) + cosH * ahead - sinH * out, car.y + sinH * ahead + cosH * out];
}

function stepLeaks(car: EngineCar, state: EngineState, dt: number) {
  if (state.engLeak > 0 && state.engWater > 0) {
    const lost = Math.min(state.engWater, state.engLeak * dt);
    state.engWater -= lost;
    state.leakCells += lost * WATER_CELLS;
    if (state.leakCells >= 1) {
      state.leakCells -= 1;
      // (under the radiator where it really is - physics/leakplaces.ts)
      const [along, across] = radiatorAt(car.spec.id || '', state.leakCells > 0.5 ? 1 : -1);
      const [x, y] = leakPoint(car, along, across);
      wetCellAt(x, y);
    }
  }
  if (state.oilLeak > 0 && state.engOil > 0) {
    const lost = Math.min(state.engOil, state.oilLeak * dt);
    state.engOil -= lost;
    state.oilCells += lost * OIL_CELLS;
    if (state.oilCells >= 1) {
      state.oilCells -= 1;
      // (under the sump, below its engine)
      const [x, y] = leakPoint(car, sumpAt(car.spec.id || ''), 0);
      spillOil(x, y, DRIP_GEN);
    }
  }
}

/**
 * One physics step of the engine: heat in and out, the leaks, the seizing.
 * @param car the car (engineInit has run)
 * @param dt the step, s
 * @returns true when the power share moved (damage.ts derives car.wreck again)
 */
export function stepEngine(car: EngineCar, dt: number): boolean {
  if (car.engT === undefined) return false;
  const state = car as EngineCar & EngineState;
  stepLeaks(car, state, dt);
  if (state.faultPowerS > 0) state.faultPowerS = Math.max(0, state.faultPowerS - dt);
  const revs = Math.max(0, Math.min(1, car.rpm / car.spec.redline));
  const load = (car.throttleUsed || 0) * revs;
  const heatIn = state.engSeized ? 0
    : HEAT_FULL * (HEAT_IDLE_SHARE + (1 - HEAT_IDLE_SHARE) * load) * state.engPowerK;
  state.engT += (heatIn - coolingRate(car, state)) * dt;
  const seizing = !state.engSeized && (state.engT >= SEIZE_C || state.engOil <= 0);
  state.seizeT = seizing ? state.seizeT + dt : Math.max(0, state.seizeT - dt * 0.5);
  const wasSeized = state.engSeized;
  if (state.seizeT >= SEIZE_S) state.engSeized = true;
  const power = heatPower(state);
  if (state.engSeized !== wasSeized || Math.abs(power - state.engPowerK) >= POWER_STEP
      || (power === 1 && state.engPowerK !== 1)) {
    state.engPowerK = power;
    return true;
  }
  return false;
}

/**
 * A hard hit's share on the front: cracks the radiator, and maybe the sump.
 * @param car the car (engineInit has run)
 * @param frontAdd the damage the hit added to the harder-hit front corner (?leakends: to the
 *   radiator's end)
 * @param rnd the random source
 * @param sumpAdd the damage at the sump's end (?leakends); as frontAdd when not given
 */
export function crackOnHit(car: EngineCar, frontAdd: number, rnd: () => number,
  sumpAdd = frontAdd): void {
  if (car.engT === undefined || (frontAdd < CRACK_HIT && sumpAdd < SUMP_HIT)) return;
  const state = car as EngineCar & EngineState;
  if (frontAdd >= CRACK_HIT) {
    const size = Math.min(1, (frontAdd - CRACK_HIT) / CRACK_SPAN);
    const rate = 1 / SLOW_LEAK_S + size * (1 / FAST_LEAK_S - 1 / SLOW_LEAK_S);
    // (a later crack widens a leaking one by its own rate)
    state.engLeak = Math.min(MAX_LEAK, state.engLeak + rate);
    waterBurst(state as EngineCar & EngineState, size, rnd);
  }
  if (sumpAdd >= SUMP_HIT && rnd() < SUMP_P)
    crackSump(state, Math.min(1, (sumpAdd - SUMP_HIT) / SUMP_SPAN));
}

/**
 * A cracked radiator bursts: some of its water at once on the ground round the radiator.
 * @param car the car
 * @param size the crack's size 0..1
 * @param rnd the random source
 */
function waterBurst(car: EngineCar & EngineState, size: number, rnd: () => number): void {
  const want = Math.max(1, Math.ceil(WATER_BURST_MAX * size * (0.5 + 0.5 * rnd())));
  const count = Math.min(want, Math.floor(car.engWater * WATER_CELLS));
  const reach = WATER_BURST_REACH_M * Math.sqrt(count / 4);
  let landed = 0;
  for (let i = 0; i < count; i++) {
    const [along, across] = radiatorAt(car.spec.id || '', i % 2 ? 1 : -1);
    const [x, y] = leakPoint(car, along, across);
    for (let attempt = 0; attempt < DROP_TRIES; attempt++) {
      const angle = rnd() * Math.PI * 2, out = rnd() * reach;
      if (wetCellAt(x + Math.cos(angle) * out, y + Math.sin(angle) * out)) {
        landed++;
        break;
      }
    }
  }
  // (only the water that showed leaves the radiator now; the slow leak carries on)
  car.engWater -= landed / WATER_CELLS;
  // (for the sound, only when water showed: audioliquid.ts)
  if (landed > 0) noteLiquid({ kind: 'burst', car, x: car.x, y: car.y });
}

/**
 * A rollover impact (roll.ts via damage.ts hitRoll) may crack the sump.
 * @param car the car (engineInit has run)
 * @param rnd the random source
 */
export function crackOnRoll(car: EngineCar, rnd: () => number): void {
  if (car.engT === undefined) return;
  if (rnd() < ROLL_SUMP_P) crackSump(car as EngineCar & EngineState, ROLL_SUMP_SIZE);
}

/**
 * A QUALITY fault (physics/faults.ts): the engine loses power for a while, misfiring - it pops and
 * smokes (render/enginesmoke.ts) - then runs clean again. A RESET mends it (engineInit).
 * @param car the car (engineInit has run)
 * @param seconds how long, s
 * @param kept the share of its power the engine keeps meanwhile (0: it cuts out)
 */
export function startPowerLoss(car: EngineCar, seconds: number, kept: number): void {
  if (car.engT === undefined) return;
  const state = car as EngineCar & EngineState;
  // (a second loss while one runs: the longer, and the worse)
  state.faultPowerK = state.faultPowerS > 0 ? Math.min(state.faultPowerK, kept) : kept;
  state.faultPowerS = Math.max(state.faultPowerS || 0, seconds);
}

/**
 * A QUALITY fault (physics/faults.ts): a slow leak with no hit behind it - the radiator's water
 * (empty in SLOW_LEAK_S) or the sump's oil (OIL_SLOW_S), as the slowest crack a hit makes.
 * @param car the car (engineInit has run)
 * @param oil the sump's oil, else the radiator's water
 */
export function startFaultLeak(car: EngineCar, oil: boolean): void {
  if (car.engT === undefined) return;
  const state = car as EngineCar & EngineState;
  if (oil) crackSump(state, 0);
  else state.engLeak = Math.min(MAX_LEAK, state.engLeak + 1 / SLOW_LEAK_S);
}

/**
 * The oil starts to drain by the hit's size; a later crack widens it.
 * @param state the engine state
 * @param size the hit's size, 0..1
 */
function crackSump(state: EngineState, size: number) {
  const rate = 1 / OIL_SLOW_S + size * (1 / OIL_FAST_S - 1 / OIL_SLOW_S);
  state.oilLeak = Math.min(MAX_LEAK, state.oilLeak + rate);
}

/**
 * SEVERE damage kills the engine: the same seized state a heat seize reaches (no power until a
 * reset, the needle down, the engine light), marked dead for the sound and the smoke.
 * @param car the car (engineInit has run)
 * @param rule which rule killed it (physics/enginedeath.ts)
 */
export function killEngine(car: EngineCar, rule: string): void {
  if (car.engT === undefined) return;
  const state = car as EngineCar & EngineState;
  if (state.engSeized) return;
  state.engSeized = true;
  state.engDead = true;
  state.engDeathRule = rule;
  state.seizeT = SEIZE_S;
  state.engPowerK = 0;
}

/**
 * The speedo lights' states: 0 dim, 1 amber, 2 flashing red.
 * @param car the car
 * @returns the temperature light and the oil light, or null before the engine state is made
 */
export function engineLights(car: EngineCar): { temp: number; oil: number } | null {
  if (car.engT === undefined) return null;
  const temp = car.engSeized || car.engT >= FADE_FROM_C ? 2 : car.engT >= 105 ? 1 : 0;
  const leaking = (car.oilLeak ?? 0) > 0;
  const oil = car.engSeized || (car.engOil ?? 1) < OIL_LOW ? 2 : leaking ? 1 : 0;
  return { temp, oil };
}
