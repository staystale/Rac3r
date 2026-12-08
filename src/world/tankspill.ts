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
import { groundAt } from './wear.ts';

/** A tanker trailer's liquid state (set where it is hitched: physics/trailer.ts). */
export interface TankBody {
  x: number; y: number; heading: number; spec: { id: string; mass: number; lr: number;
    len?: number; wid?: number; cargo?: string };
  litres?: number; leakLps?: number; dropS?: number; litresOut?: number; crossing?: number;
  // the split's place on the tank, m along (+ ahead of its middle) and across (+ right) in its own
  // frame, so it moves and turns with the tanker; the burst of spray an impact gives it, s left;
  // the drip's cell debt
  hole?: { along: number; across: number }; sprayS?: number; cellDebt?: number;
}

/** Where an impact came from, in the car's frame (damage.ts hit: -1..1 each, unit length). */
export interface HitFrom { fore: number; lateral: number }

// a hit of this damage (damage.ts) or more may open the tank, surely at TANK_SURE; the leak runs
// LEAK_L_PER_AMT litres a second for each unit of damage (a hard hit 0.5: 300 L/s, 80 s to
// empty), a roll ROLL_LEAK_LPS (all in a half minute); EST
const TANK_HIT = 0.25, TANK_SURE = 0.7, LEAK_L_PER_AMT = 600, ROLL_LEAK_LPS = 900;
// a tanker that is tipping (a wheel lifted) opens its tank at TIP_OPEN_PER_S a second at full
// lean (a hair-raising lean is likelier than a lift), a tanker rolling or lying on its roof at
// ROLL_LEAK_LPS, on its side SIDE_LEAK_LPS (it keeps running out while it lies there); EST
const TIP_OPEN_PER_S = 0.8, TIP_LEAK_LPS = 150, SIDE_LEAK_LPS = 500, FULL_LEAN_RAD = 0.3;
// a leak is a drip from its hole, one wear cell of liquid per CELL_L litres out (as a sump's
// drips, physics/engineheat.ts), laid where the hole is that moment (a moving tanker leaves a
// trail) and spreading from there: the pool's radius is REACH_PER_ROOT_L m per root litre out, to
// REACH_MAX_M, and its middle drifts downhill by the ground's slope (SLOPE_K); the first cell is at
// the hole. An impact gives a SPRAY_S burst of spray from the hole, then plain leaking; EST
const CELL_L = 25, REACH_PER_ROOT_L = 0.06, REACH_MAX_M = 9, SLOPE_K = 10, SPRAY_S = 0.4;
// the rear outlet valve, a share of the half length behind the middle
const VALVE_SHARE = 0.92;

/**
 * Whether a trailer is a tanker this feature handles.
 * @param body the car or trailer
 * @returns its liquid, or null
 */
function liquidOf(body: TankBody): 'fuel' | 'milk' | null {
  if (!FIX.cargospill) return null;
  return cargoOf(body.spec.cargo)?.liquid ?? null;
}

/** The tank's half length and half width, m. */
const halfOf = (body: TankBody) => ({ len: (body.spec.len || 2 * body.spec.lr) / 2,
  wid: (body.spec.wid || 2.5) / 2 });

/**
 * Gives the tank its hole once: where it is set stays (a split is one place).
 * @param body the tanker
 * @param spot the place, or none: the rear outlet valve
 */
function setHole(body: TankBody, spot?: { along: number; across: number }): void {
  if (body.hole) return;
  body.hole = spot || { along: -halfOf(body).len * VALVE_SHARE, across: 0 };
}

/**
 * The point on the tank's shell an impact came from: out from its middle along the way the hit
 * came, to the edge of its box.
 * @param body the tanker
 * @param from the impact's way, car frame
 * @returns the place
 */
function shellPoint(body: TankBody, from: HitFrom): { along: number; across: number } {
  const half = halfOf(body), reach = Math.max(Math.abs(from.fore) / half.len,
    Math.abs(from.lateral) / half.wid, 1e-6);
  return { along: from.fore / reach, across: from.lateral / reach };
}

/**
 * The hole's place in the world (on a bridge or in a tunnel, its own ground).
 * @param body the tanker
 * @returns world [x, y], or null with no hole
 */
export function holeWorld(body: TankBody): [number, number] | null {
  if (!body.hole) return null;
  const cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  return [body.x + deckShiftOf(body) + cosH * body.hole.along - sinH * body.hole.across,
    body.y + sinH * body.hole.along + cosH * body.hole.across];
}

/**
 * A hit on a car: a tanker's tank may open (and then the hit spills no engine oil).
 * @param body the car hit
 * @param amt the hit's damage
 * @param rnd the random source
 * @returns true when the body is a tanker (the caller skips the engine's oil)
 */
export function tankerHit(body: TankBody, amt: number, rnd: () => number, from?: HitFrom):
  boolean {
  const liquid = liquidOf(body);
  if (!liquid) return false;
  if (amt < TANK_HIT || !body.litres) return true;
  const chance = Math.min(1, 0.3 + 0.7 * (amt - TANK_HIT) / (TANK_SURE - TANK_HIT));
  if (rnd() >= chance) return true;
  body.leakLps = Math.max(body.leakLps || 0, amt * LEAK_L_PER_AMT);
  // (the hole where the hit struck the shell)
  setHole(body, from ? shellPoint(body, from) : undefined);
  body.sprayS = SPRAY_S;
  noteLiquid({ kind: 'tankgush', car: body as never, x: body.x, y: body.y });
  return true;
}

/**
 * The shell's lowest point where a rolling tanker lands: its side's edge, somewhere along it; on
 * its roof the manhole domes' line; on its wheels the rear valve.
 * @param body the tanker
 * @param kind what met the ground: side, roof or wheels
 * @param side the side it landed on, +1 right, -1 left (car frame)
 * @returns the place
 */
function landingPoint(body: TankBody, kind: string, side: number):
  { along: number; across: number } | undefined {
  const half = halfOf(body);
  if (kind === 'side') {
    return { along: (Math.random() - 0.5) * half.len * 1.4, across: (side || 1) * half.wid };
  }
  if (kind === 'roof') return { along: (Math.random() - 0.5) * half.len * 1.4, across: 0 };
  return undefined;
}

/**
 * A rollover impact on a car: a tanker's tank splits wide open, at the shell's lowest point as it
 * lands, with a burst of spray.
 * @param body the car
 * @param kind what met the ground: side, roof or wheels
 * @param side the side it landed on
 * @returns true when the body is a tanker
 */
export function tankerRoll(body: TankBody, kind = 'wheels', side = 1): boolean {
  const liquid = liquidOf(body);
  if (!liquid) return false;
  if (body.litres) {
    body.leakLps = Math.max(body.leakLps || 0, ROLL_LEAK_LPS);
    setHole(body, landingPoint(body, kind, side));
    body.sprayS = SPRAY_S;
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
    // (no impact opened it: the valve, or the lowest edge of a tank lying down)
    setHole(body, roll.phase === 'side' ? landingPoint(body, 'side', Math.sign(roll.phi || 1))
      : roll.phase === 'tipping' ? undefined : landingPoint(body, 'roof', 1));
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
  if (body.litres <= 0) body.leakLps = 0;
  if (body.sprayS) body.sprayS = Math.max(0, body.sprayS - dt);
  setHole(body);
  body.cellDebt = (body.cellDebt || 0) + out / CELL_L;
  while (body.cellDebt >= 1) {
    body.cellDebt--;
    dripCell(body, liquid);
  }
}

/**
 * One cell of the leak: at the hole while little has run out, then anywhere in the growing pool
 * round it, its middle drifting downhill.
 * @param body the tanker
 * @param liquid fuel or milk
 */
function dripCell(body: TankBody, liquid: 'fuel' | 'milk'): void {
  const [holeX, holeY] = holeWorld(body)!;
  const reach = Math.min(REACH_MAX_M, REACH_PER_ROOT_L * Math.sqrt(body.litresOut || 0));
  const heightAt = (atX: number, atY: number) => groundAt(atX, atY).h;
  const slopeX = (heightAt(holeX + 1, holeY) - heightAt(holeX - 1, holeY)) / 2;
  const slopeY = (heightAt(holeX, holeY + 1) - heightAt(holeX, holeY - 1)) / 2;
  const drift = reach * 0.6 * Math.min(1, Math.hypot(slopeX, slopeY) * SLOPE_K);
  const down = Math.hypot(slopeX, slopeY) || 1;
  for (let attempt = 0; attempt < DROP_TRIES; attempt++) {
    const angle = Math.random() * Math.PI * 2, radius = Math.sqrt(Math.random()) * reach;
    const spotX = holeX - (slopeX / down) * drift + Math.cos(angle) * radius;
    const spotY = holeY - (slopeY / down) * drift + Math.sin(angle) * radius;
    if (spillOil(spotX, spotY, SPILL_GEN, liquid)) break;
  }
}

/** A car as the spills read it (world/oil.ts). */
interface SpilledCar extends TankBody { vx: number; vy: number; crossing?: number }

/**
 * A towed trailer has no engine and no sump: it spills no engine oil (with ?cargospill; a rolled
 * trailer was leaving oil, black with a violet rim, that a car's engine would).
 * @param car the car or trailer
 * @returns true for a trailer
 */
const isTrailer = (car: TankBody): boolean =>
  FIX.cargospill && String(car.spec.id).split('#')[0] === 'scanyah-trailer';

/**
 * A hard hit's spill (damage.ts hit): a tanker's tank, else the engine's oil (world/oil.ts).
 * @param car the car hit
 * @param amt the hit's damage
 * @param rnd the random source
 * @param engineShare 0..1: how much of the hit landed at the engine's end of the car
 * @param from the hit's way, car frame
 */
export function crashSpill(car: SpilledCar, amt: number, rnd: () => number,
  engineShare: number, from?: HitFrom): void {
  if (!tankerHit(car, amt, rnd, from) && !isTrailer(car)) crashOil(car, amt, rnd, engineShare);
}

/**
 * A rollover impact's spill (damage.ts hitRoll): a tanker's tank, else a little oil.
 * @param car the car
 */
export function rollSpill(car: SpilledCar, kind = 'wheels', side = 1): void {
  if (!tankerRoll(car, kind, side) && !isTrailer(car)) rollOil(car);
}
