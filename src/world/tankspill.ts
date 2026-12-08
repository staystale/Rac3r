// world/tankspill.ts - A TANKER'S SPILL (docs/specs/cargo.md, owner 12-07: "any fluid should work
// with our existing fluid systems"; ?cargospill with ?cargo): a hard hit on a fuel or milk
// tanker's side, a roll, opens a leak at its rear; the litres run out as ground cover - the same
// oil cells (world/ oil.ts, kinds 'fuel' and 'milk': their own grip and look, wet.ts) laid under
// the hole every DROP_S while it runs - and the trailer's mass falls as it empties. No fire
// (owner 12-07: "no fire for now"). A tank that is not leaking, or any other trailer or car,
// takes the usual oil path.
import { FIX } from '../core/fixes.ts';
import { cargoOf } from '../physics/cargo.ts';
import { crashOil, rollOil, spillOil, SPILL_GEN, DROP_TRIES } from './oil.ts';
import { noteLiquid } from '../liquidqueue.ts';
import { deckShiftOf } from './deckwear.ts';

/** A tanker trailer's liquid state (set where it is hitched: physics/trailer.ts). */
export interface TankBody {
  x: number; y: number; heading: number; spec: { id: string; mass: number; lr: number;
    len?: number; wid?: number; cargo?: string };
  litres?: number; leakLps?: number; dropS?: number; litresOut?: number; crossing?: number;
}

// a hit of this damage (damage.ts) or more may open the tank, surely at TANK_SURE; the leak runs
// LEAK_L_PER_AMT litres a second for each unit of damage (a hard hit 0.5: 300 L/s, 80 s to
// empty), a roll ROLL_LEAK_LPS (all in a half minute); EST
const TANK_HIT = 0.25, TANK_SURE = 0.7, LEAK_L_PER_AMT = 600, ROLL_LEAK_LPS = 900;
// a tanker that is tipping (a wheel lifted) opens its tank at TIP_OPEN_PER_S a second at full
// lean (a hair-raising lean is likelier than a lift), a tanker rolling or lying on its roof at
// ROLL_LEAK_LPS, on its side SIDE_LEAK_LPS (it keeps running out while it lies there); EST
const TIP_OPEN_PER_S = 0.8, TIP_LEAK_LPS = 150, SIDE_LEAK_LPS = 500, FULL_LEAN_RAD = 0.3;
// a leak lays its drops every DROP_S, 3 cells a tick and one more per 40 L a tick (to 10), over a
// disc round the hole at the tank's back end: REACH_M m at first, growing with the litres out
// (REACH_PER_ROOT_L m per root litre, to REACH_MAX_M): the pool runs out from under the lying
// trailer, behind and round it, not as a 3 m patch beneath it (which was all there was); EST
const DROP_S = 0.2, REACH_M = 1.5, REACH_PER_ROOT_L = 0.06, REACH_MAX_M = 9;
const ALONGSIDE_SHARE = 0.5, ALONGSIDE_REACH = 0.5;
const DROP_BASE = 3, DROP_MAX = 10, DROP_L_PER_CELL = 40;

/**
 * Whether a trailer is a tanker this feature handles.
 * @param body the car or trailer
 * @returns its liquid, or null
 */
function liquidOf(body: TankBody): 'fuel' | 'milk' | null {
  if (!FIX.cargospill) return null;
  return cargoOf(body.spec.cargo)?.liquid ?? null;
}

/**
 * A hit on a car: a tanker's tank may open (and then the hit spills no engine oil).
 * @param body the car hit
 * @param amt the hit's damage
 * @param rnd the random source
 * @returns true when the body is a tanker (the caller skips the engine's oil)
 */
export function tankerHit(body: TankBody, amt: number, rnd: () => number): boolean {
  const liquid = liquidOf(body);
  if (!liquid) return false;
  if (amt < TANK_HIT || !body.litres) return true;
  const chance = Math.min(1, 0.3 + 0.7 * (amt - TANK_HIT) / (TANK_SURE - TANK_HIT));
  if (rnd() >= chance) return true;
  body.leakLps = Math.max(body.leakLps || 0, amt * LEAK_L_PER_AMT);
  noteLiquid({ kind: 'tankgush', car: body as never, x: body.x, y: body.y });
  return true;
}

/**
 * A rollover impact on a car: a tanker's tank splits wide open.
 * @param body the car
 * @returns true when the body is a tanker
 */
export function tankerRoll(body: TankBody): boolean {
  const liquid = liquidOf(body);
  if (!liquid) return false;
  if (body.litres) {
    body.leakLps = Math.max(body.leakLps || 0, ROLL_LEAK_LPS);
    noteLiquid({ kind: 'tankgush', car: body as never, x: body.x, y: body.y });
  }
  return true;
}

/**
 * A tanker's own state opens its tank: rolling over, or lying on its side or roof, always; tipping
 * onto two wheels by the lean and the time (the rig rolling together has no impact calls on the
 * trailer, so the state is what is read).
 * @param body the trailer
 * @param dt the step, s
 */
function openByState(body: TankBody, dt: number): void {
  const roll = (body as TankBody & { roll?: { phase?: string; phi?: number } | null }).roll;
  if (!roll || !roll.phase || !body.litres) return;
  const wasLeaking = !!body.leakLps;
  if (roll.phase === 'tipping') {
    const lean = Math.min(1, Math.abs(roll.phi || 0) / FULL_LEAN_RAD);
    if (Math.random() < TIP_OPEN_PER_S * lean * dt) {
      body.leakLps = Math.max(body.leakLps || 0, TIP_LEAK_LPS);
    }
  } else {
    const rate = roll.phase === 'side' ? SIDE_LEAK_LPS : ROLL_LEAK_LPS;
    body.leakLps = Math.max(body.leakLps || 0, rate);
  }
  if (!wasLeaking && body.leakLps) {
    noteLiquid({ kind: 'tankgush', car: body as never, x: body.x, y: body.y });
  }
}

/**
 * One physics step of a leaking tanker: the litres go, the cells under the hole take the liquid,
 * the trailer weighs less.
 * @param body the trailer
 * @param dt the step, s
 */
export function stepTankerLeak(body: TankBody, dt: number): void {
  const liquid = liquidOf(body);
  if (!liquid) return;
  openByState(body, dt);
  if (!body.leakLps || !body.litres) return;
  const cargo = cargoOf(body.spec.cargo)!;
  const out = Math.min(body.litres, body.leakLps * dt);
  body.litres -= out;
  body.litresOut = (body.litresOut || 0) + out;
  body.spec.mass = cargo.emptyKg + body.litres * cargo.loadKg / cargo.litres!;
  body.dropS = (body.dropS || 0) - dt;
  if (body.litres <= 0) body.leakLps = 0;
  if (body.dropS > 0) return;
  body.dropS = DROP_S;
  // the hole: the tank's back end (on a bridge or in a tunnel, its own ground)
  const half = body.spec.len ? body.spec.len / 2 : body.spec.lr;
  const holeX = body.x - Math.cos(body.heading) * half + deckShiftOf(body);
  const holeY = body.y - Math.sin(body.heading) * half;
  const reachM = Math.min(REACH_MAX_M, REACH_M + REACH_PER_ROOT_L * Math.sqrt(body.litresOut));
  const cells = DROP_BASE + Math.min(DROP_MAX - DROP_BASE,
    Math.floor(body.leakLps * DROP_S / DROP_L_PER_CELL));
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  const shift = deckShiftOf(body), wide = body.spec.wid || 2.5;
  for (let drop = 0; drop < cells; drop++) {
    for (let attempt = 0; attempt < DROP_TRIES; attempt++) {
      // (half the drops at the hole's end; half run out along the tank's length, beside it - the
      // side it lies on - where a camera on the cab sees them)
      let spotX = holeX, spotY = holeY;
      if (Math.random() < ALONGSIDE_SHARE) {
        const along = (Math.random() - 0.5) * half * 2 * 0.9;
        const lateral = (Math.random() < 0.5 ? 1 : -1)
          * (wide / 2 + Math.sqrt(Math.random()) * reachM * ALONGSIDE_REACH);
        spotX = body.x + shift + cosH * along - sinH * lateral;
        spotY = body.y + sinH * along + cosH * lateral;
      } else {
        const angle = Math.random() * Math.PI * 2, reach = Math.sqrt(Math.random()) * reachM;
        spotX += Math.cos(angle) * reach;
        spotY += Math.sin(angle) * reach;
      }
      if (spillOil(spotX, spotY, SPILL_GEN, liquid)) break;
    }
  }
}

/** A car as the spills read it (world/oil.ts). */
interface SpilledCar extends TankBody { vx: number; vy: number; crossing?: number }

/**
 * A hard hit's spill (damage.ts hit): a tanker's tank, else the engine's oil (world/oil.ts).
 * @param car the car hit
 * @param amt the hit's damage
 * @param rnd the random source
 * @param engineShare 0..1: how much of the hit landed at the engine's end of the car
 */
export function crashSpill(car: SpilledCar, amt: number, rnd: () => number,
  engineShare: number): void {
  if (!tankerHit(car, amt, rnd)) crashOil(car, amt, rnd, engineShare);
}

/**
 * A rollover impact's spill (damage.ts hitRoll): a tanker's tank, else a little oil.
 * @param car the car
 */
export function rollSpill(car: SpilledCar): void {
  if (!tankerRoll(car)) rollOil(car);
}
