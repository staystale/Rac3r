// game/pitstop.ts - PIT STOPS, your car (?pitstops step 1; owner 11-15 / 11-22, TODO 16). On the
// pit lane (world/pitlane.ts) the LIMITER holds you to 60 km/h (a light, no penalty). You stop
// in YOUR box yourself (your grid slot's) - with 30 %+ of the car in it and the car still, the PIT
// STOP menu opens (menu/pitmenu.ts) while the race runs on: tyres, repair (refuelling comes with
// fuel).
// CONFIRM & GO holds the car for the work - the jobs overlap, the longest counts; worse damage
// takes longer - + 0.5 s, then the race start's GO lets you go; CANCEL leaves with nothing done.
// The COMPULSORY STOP (owner 11-22: "one stop for fresh tyres"; F1 races, whatever the
// weather): not made, +30 s at the finish (raceflow.ts addPenalty: car._pitPen).
import { REFUEL_L_PER_S, addFuel, fillForRace, fuelView, needsRefuel, refuelLitres }
  from './fuel.ts';
import type { RefuelPick } from './fuel.ts';
import { LEVEL } from '../world/state.ts';
import { querySubtrack } from '../world/tyrewall.ts';
import { PIT_LIMIT_V, boxArrow, fitFreshTyreTemps, onPitLane, pitWorkTime }
  from '../world/pitlane.ts';
import type { PitBox, PitLevel } from '../world/pitlane.ts';
import { boxFitShare, pickBox, shareInBox } from '../world/pitpick.ts';
import { FIX } from '../core/fixes.ts';
import { noteStoryDamage } from '../story/storyrun.ts';
import type { BoxCar } from '../world/pitpick.ts';
import { applyTyre, ROSTER, TYRES, tyreFits } from '../cars.ts';
import { repair } from '../damage.ts';
import { PHYSICS_STEP_SECONDS } from '../vehicle.ts';
import { game, shared } from './state.ts';
import { sfx, sfxRandom, startFuelSfx } from '../audiosfx.ts';
import type { GameCar } from './state.ts';
import type { CarInput } from '../vehicle.ts';

// m/s over the pit lane's limit (world/pitlane.ts PIT_LIMIT_V) the limiter brakes from
const LIMIT_BRAKE_V = 2;
// the share of the car's footprint in the box that opens the menu, and the speed it must be under
const IN_BOX_SHARE = 0.3, STILL_V = 0.5;
// ?pitsall: the samples of the stop rule for a car the box cannot hold whole (as the AI's
// stop reads it, ai/driverPitPick.ts: a finer grid, the share the box can hold)
const BIG_ALONG = 9, BIG_ACROSS = 5;

/**
 * Whether your car stands in its box enough to open the menu: 30 % of its footprint; a car the box
 * cannot hold whole (a bus, a monster truck: ?pitsall) 30 % of what the box can hold.
 * @param car your car
 * @param box its box
 * @returns in the box
 */
function inYourBox(car: BoxCar, box: PitBox): boolean {
  const fits = boxFitShare(car, box);
  if (!FIX.pitsall || fits >= 1) return shareInBox(car, box) >= IN_BOX_SHARE;
  return shareInBox(car, box, BIG_ALONG, BIG_ACROSS) >= IN_BOX_SHARE * fits;
}
// s the GO is shown
const GO_S = 1.2;
// s added at the finish when a compulsory stop was not made
const MISSED_STOP_S = 30;

/** What the menu chose: a tyre to fit (its id) or none, and a repair or not. */
export interface PitChoice { tyre: string | null; repair: boolean; fuel?: RefuelPick }

// your stop: where it is at (out, menu open, held for the work, GO shown), the sim s the work ends,
// the GO's clock, whether you left the box since the last stop, whether fresh tyres went on
const pit = { phase: 'out' as 'out' | 'menu' | 'work' | 'go', until: 0, clock: 0,
  left: true, tyresDone: false };
// when fresh tyres went on, wall clock (performance.now): the lap panel's PIT TAKEN flash, as the
// joker's (a wall-clock flash, CLAUDE.md §3)
let tyresAt = 0;
// the box the arrows were built for (rebuilt when your box changes)
let arrowsBox: PitBox | null = null;
// a fresh set went on this stop: its temperatures set as the car leaves the box, at the GO
// (?pittyretemp - set at CONFIRM they cooled ~4 C in the box before the car moved)
let freshOnGo = false;

/**
 * Whether pit stops run in this session: the switch, the setup's PIT STOPS, a pit lane.
 * @returns on
 */
export const pitsOn = () => !!shared.pitsOn && !!(LEVEL as PitLevel).pits
  && !LEVEL.endless;

/**
 * Whether this race has the compulsory stop: an F1 race (a single-seater, with laps),
 * whatever the weather.
 * @returns compulsory
 */
export const pitRule = () => pitsOn() && rowOf(game.car)?.cls === 'single'
  && (shared.raceLaps || 0) > 0;

/**
 * A car's roster row.
 * @param car the car
 * @returns the row
 */
const rowOf = (car: GameCar) => ROSTER.find((one) => one.id === String(car.spec.id).split('#')[0]);

/** A session (re)starts: no stop made, out of the pit lane. */
export function resetPitStop(): void {
  // (your car filled for the race - game/fuel.ts)
  fillForRace(game.car);
  pit.phase = 'out';
  pit.left = true;
  pit.tyresDone = false;
  freshOnGo = false;
  pit.clock = 0;
  game.pitGo = null;
  game.pitLimiter = false;
  game.pitCue = null;
  game.pitArrows = null;
  game.pitBox = null;
  game.pitParked = false;
  tyresAt = 0;
  Object.assign(later, { tyre: null, repair: false, fuelLeft: 0, fuelFrom: 0, lift: 0 });
  game.pitWheels = null;
  // (the stop's sounds still to come go too, the fuel flow among them)
  SOUNDS.length = 0;
  endFuelSound();
  (game.car as GameCar).pitLift = 0;
  (game.car as GameCar & { _pitPen?: number })._pitPen = 0;
  // (no box held)
  (game.car as GameCar & BoxCar)._pitPick = -1;
  arrowsBox = null;
}

/**
 * Shows where to stop, as a joker lap is shown: your box marked (always, pit stops on); while the
 * compulsory stop is to do, the joker's arrows into the pit lane and to your box, and the lap
 * panel's joker line as PIT (hud/laps.ts).
 * @param inLane you are on the pit lane
 */
function showPitCues(inLane: boolean): void {
  const pits = (LEVEL as PitLevel).pits!, box = myBox();
  game.pitBox = box;
  game.pitParked = pit.phase === 'menu' || pit.phase === 'work';
  if (!pitRule()) {
    game.pitCue = null;
    game.pitArrows = null;
    return;
  }
  // (your box is given on entering the lane - its arrow built for it then)
  if (box !== arrowsBox) {
    game.pitArrows = null;
    arrowsBox = box;
  }
  const cue = game.pitCue || { done: false, inLane: false, at: 0, turnD: pits.entryD };
  cue.done = pit.tyresDone;
  cue.inLane = inLane;
  cue.at = tyresAt;
  game.pitCue = cue;
  game.pitArrows = pit.tyresDone ? null : game.pitArrows || (box ? [...pits.arrows,
    boxArrow(box, pits.width)] : pits.arrows);
}

/**
 * Your box: the one you were given on entering the lane, none before.
 * @returns the box
 */
export function myBox(): PitBox | null {
  const boxes = (LEVEL as PitLevel).pits?.boxes || [];
  const held = (game.car as GameCar & BoxCar)._pitPick ?? -1;
  return held >= 0 ? boxes[held] || null : null;
}

/**
 * The menu's numbers and choices for your car: tyre wear and damage (0..1), the tyres it may fit.
 * @returns the menu's view
 */
export function pitView() {
  const car = game.car, row = rowOf(car);
  const wear = (car.tyreWear || [0, 0, 0, 0]).reduce((all, one) => all + one, 0) / 4;
  const damage = (car.dmg || [0, 0, 0, 0]).reduce((all, one) => all + one, 0) / 4;
  const fits = row ? TYRES.filter((tyre) => tyreFits(tyre, row)) : [];
  const current = (car.spec.tyre as { id?: string } | null)?.id || 'pre-spun';
  // (the REFUEL row only where this race needs refuelling)
  const fuel = needsRefuel(car) ? fuelView(car).share : null;
  return { wear, damage, current, tyres: fits.map((tyre) => ({ id: tyre.id, name: tyre.name })),
    fuel };
}

/**
 * The stop's work in s: the jobs overlap (the longest counts), a repair longer the worse the
 * damage; + STOP_S.
 * @param choice the menu's choice
 * @param damage the car's damage, 0..1
 * @returns s
 */
export const workTime = (choice: PitChoice, damage: number): number =>
  pitWorkTime(!!choice.tyre, choice.repair, damage,
    choice.fuel ? refuelLitres(game.car, choice.fuel) / REFUEL_L_PER_S : 0);

/**
 * CONFIRM & GO: the choice done on the car, held for the work, then GO. CANCEL (null): away now.
 * @param choice the choice, or null
 */
export function pitChosen(choice: PitChoice | null): void {
  if (pit.phase !== 'menu') return;
  if (!choice || (!choice.tyre && !choice.repair && (choice.fuel || 'none') === 'none')) {
    pit.phase = 'out';
    return;
  }
  const car = game.car, work = workTime(choice, pitView().damage);
  if (choice.tyre) {
    // (the tyres go on at the last wheel-gun shot, not at the confirm)
    later.tyre = choice.tyre;
    freshOnGo = true;
    pit.tyresDone = true;
    tyresAt = performance.now();
  }
  // (the repair at the repair sound, the fuel as it flows)
  if (choice.repair) later.repair = true;
  const litres = choice.fuel ? refuelLitres(car, choice.fuel) : 0;
  if (choice.fuel) later.fuelLeft = litres;
  pit.phase = 'work';
  planStopSounds(choice, litres);
  pit.until = pit.clock + work;
}

// THE STOP'S SOUNDS : a timeline of what plays when, in the stop's own clock (sim s,
// so a pause holds it): the jack as the work starts, the repair, the wheel gun once or twice at
// random moments of the tyre job (it may overlap itself slightly), the fuel flowing for as long as
// the litres take
const WHEELGUN_FROM_S = 0.8, WHEELGUN_WINDOW_S = 2.7, REPAIR_AT_S = 0.3;
// s after the work starts that the fuel starts to flow (the stop's hold, world/pitlane.ts STOP_S)
const STOP_START_S = 0.5;
const SOUNDS: { at: number; run: () => void }[] = [];
let stopFuel: (() => void) | null = null;

/**
 * Lays out the sounds of a stop that has just begun.
 * @param choice what the menu chose
 * @param litres the fuel added, L
 */
function planStopSounds(choice: PitChoice, litres: number): void {
  const start = pit.clock;
  SOUNDS.length = 0;
  SOUNDS.push({ at: start, run: () => sfx('jack') });
  if (choice.repair) {
    SOUNDS.push({ at: start + REPAIR_AT_S, run: () => { sfx('repair'); doLaterRepair(); } });
  }
  if (choice.tyre) {
    const shots = sfxRandom() < 0.5 ? 1 : 2, times: number[] = [];
    for (let shot = 0; shot < shots; shot++) {
      times.push(start + WHEELGUN_FROM_S + sfxRandom() * WHEELGUN_WINDOW_S);
    }
    // (the shots in the order they sound: the first one the front wheels)
    times.sort((first, second) => first - second);
    times.forEach((when, shot) => SOUNDS.push({ at: when,
      run: () => { sfx('wheelgun'); wheelGunShot(shot, times.length); } }));
  }
  if (litres > 0) {
    later.fuelFrom = start + STOP_START_S;
    SOUNDS.push({ at: start + STOP_START_S, run: () => { stopFuel = startFuelSfx(); } });
    SOUNDS.push({ at: start + STOP_START_S + litres / REFUEL_L_PER_S, run: endFuelSound });
  }
}

/** Stops the fuel flow (the litres are in, or the stop ended). */
function endFuelSound(): void {
  if (stopFuel) stopFuel();
  stopFuel = null;
}

/** Plays the sounds that are due now. */
function stepStopSounds(): void {
  for (let i = SOUNDS.length - 1; i >= 0; i--) {
    if (pit.clock >= SOUNDS[i].at) SOUNDS.splice(i, 1)[0].run();
  }
}

// ?soundtwins: THE STOP'S RESULTS ON ITS SOUNDS' CLOCK. What the stop does to the car waits for the
// sound that goes with it (the total time is unchanged: pit.until): the repair at the repair sound,
// the tyres at the last wheel-gun shot (each shot flashes its wheels on the HUD's tyre diagram:
// the first shot the front pair, the second the rear; a single one all four), the fuel as it flows,
// and the car lifts (its shadow slides) while it is on the jack. Whatever has not come by the GO is
// done then.
const later = { tyre: null as string | null, repair: false, fuelLeft: 0, fuelFrom: 0, lift: 0 };
// how fast the car rises onto the jack and drops off it, 1/s
const LIFT_RATE = 8;

/**
 * Fits the chosen tyre now: the set, and wear back to nothing.
 * @param tyreId the tyre
 */
function fitChosenTyre(tyreId: string): void {
  applyTyre(game.car.spec, tyreId);
  game.car.tyreWear = [0, 0, 0, 0];
}

/** The repair, when its sound plays (?soundtwins). */
function doLaterRepair(): void {
  if (!later.repair) return;
  later.repair = false;
  // (a Story event's bill takes what is hurt before the pit mends it, as RESET does)
  noteStoryDamage(game.car);
  repair(game.car);
}

/**
 * One shot of the wheel gun: the wheels it works flash on the tyre diagram; the last shot fits the
 * tyres.
 * @param shot which shot, 0 first
 * @param shots how many there are
 */
function wheelGunShot(shot: number, shots: number): void {
  const front = shots === 1 || shot === 0, rear = shots === 1 || shot === 1;
  game.pitWheels = { at: performance.now(), wheels: [front, front, rear, rear] };
  if (shot === shots - 1 && later.tyre) {
    fitChosenTyre(later.tyre);
    later.tyre = null;
  }
}

/** Each step of the stop: the fuel flowing in, the car's lift easing on or off the jack. */
function stepStopTwins(): void {
  if (later.fuelLeft > 0 && pit.clock >= later.fuelFrom) {
    const litres = Math.min(later.fuelLeft, REFUEL_L_PER_S * PHYSICS_STEP_SECONDS);
    addFuel(game.car, litres);
    later.fuelLeft -= litres;
  }
  const aim = pit.phase === 'work' ? 1 : 0;
  later.lift += (aim - later.lift) * Math.min(1, LIFT_RATE * PHYSICS_STEP_SECONDS);
  game.car.pitLift = later.lift;
}

/** The work is over: whatever the sounds have not done yet is done. */
function finishStopResults(): void {
  if (later.tyre) fitChosenTyre(later.tyre);
  later.tyre = null;
  doLaterRepair();
  if (later.fuelLeft > 0) addFuel(game.car, later.fuelLeft);
  later.fuelLeft = 0;
}

/** The menu opens (game/menuflow.ts: the menu's own screen), the race running on. */
function openMenu(): void {
  pit.phase = 'menu';
  pit.left = false;
  if (shared.menu) shared.menu.pitStop(pitView(), (choice) => pitChosen(choice));
  else pitChosen(null);
}

/** The stop's clock: the missed stop's penalty kept, the work's end the GO, the GO's time. */
function stepPitClock(): void {
  pit.clock += PHYSICS_STEP_SECONDS;
  const car = game.car as GameCar & { _pitPen?: number };
  car._pitPen = pitRule() && !pit.tyresDone ? MISSED_STOP_S : 0;
  stepStopSounds();
  stepStopTwins();
  if (pit.phase === 'work' && pit.clock >= pit.until) {
    finishStopResults();
    endFuelSound();
    if (freshOnGo) fitFreshTyreTemps(game.car);
    freshOnGo = false;
    pit.phase = 'go';
    game.pitGo = { on: true, t: 0, tGreen: 0, green: true };
  }
  if (game.pitGo) {
    game.pitGo.t += PHYSICS_STEP_SECONDS;
    if (game.pitGo.t > GO_S) game.pitGo = null;
  }
}

/**
 * Your box - the free one furthest along the lane (world/pitpick.ts), given as you enter
 * the lane and held until you leave it.
 * @param car your car
 * @param inLane you are on the pit lane
 */
function holdYourBox(car: GameCar & BoxCar, inLane: boolean): void {
  if (!inLane) {
    car._pitPick = -1;
    return;
  }
  if ((car._pitPick ?? -1) >= 0) return;
  const pits = (LEVEL as PitLevel).pits!;
  car._pitPick = pickBox(pits, car, game.ai.map((entry) => entry.car as GameCar & BoxCar));
}

/**
 * One sim step of your stop: the limiter on the pit lane, the menu as you stop in your box, the
 * hold for the work, the GO; the controls as the stop lets them be.
 * @param inp this step's controls
 * @returns the controls
 */
export function pitInput(inp: CarInput): CarInput {
  if (!pitsOn()) return inp;
  stepPitClock();
  const car = game.car as GameCar & { _pitPen?: number };
  if (pit.phase === 'menu' || pit.phase === 'work') {
    showPitCues(true);
    return { ...inp, throttle: 0, brake: 1, handbrake: 1 };
  }
  if (pit.phase === 'go') pit.phase = 'out';
  const inLane = onPitLane(LEVEL as PitLevel, car.x, car.y);
  const speed = Math.hypot(car.vx, car.vy);
  game.pitLimiter = inLane;
  holdYourBox(car as GameCar & BoxCar, inLane);
  showPitCues(inLane);
  if (!inLane) {
    pit.left = true;
    return inp;
  }
  const box = myBox();
  if (box && pit.left && speed < STILL_V && inYourBox(car, box)) {
    openMenu();
    return { ...inp, throttle: 0, brake: 1 };
  }
  if (speed <= PIT_LIMIT_V) return inp;
  const over = speed > PIT_LIMIT_V + LIMIT_BRAKE_V;
  return { ...inp, throttle: 0, brake: over ? Math.max(inp.brake, 0.5) : inp.brake };
}

/**
 * A reset on the pit lane: back on the track at the pit lane's entrance (owner 11-22), as a track
 * spot (track m, m across: on the pit lane's side).
 * @param back m the reset goes back from a spot (RESET_BACK)
 * @returns the spot, or null when not on the pit lane
 */
export function pitResetSpot(back: number): { dist: number; off: number } | null {
  const level = LEVEL as PitLevel;
  if (!pitsOn() || !onPitLane(level, game.car.x, game.car.y)) return null;
  const sub = level.subtrack!, total = sub.totalDist, pits = level.pits!;
  return { dist: (pits.entryD + back) % total, off: 1 };
}

// m: how far before the pit lane's entrance an AI put back from the pit lane goes:
// clear of the cars turning in after it (MEASURED, Sillystone National: put back at the entrance,
// the next AI into the lane hit it - its stop missed too)
const AI_PIT_BACK_M = 40;

/**
 * Where an AI put back from the pit lane goes - on the track AI_PIT_BACK_M before the
 * lane's entrance, on the side away from the lane (the cars turning in keep to its side), as a
 * put-back record (track m, m across: + the left).
 * @param car the AI car
 * @param car.x m
 * @param car.y m
 * @returns the record, or null when not on the pit lane
 */
export function aiPitPutBack(car: { x: number; y: number }): { dist: number; off: number } | null {
  const level = LEVEL as PitLevel;
  if (!pitsOn() || !onPitLane(level, car.x, car.y)) return null;
  const sub = level.subtrack!, pits = level.pits!, total = sub.totalDist;
  const laneSide = querySubtrack(sub, pits.pts[0][0], pits.pts[0][1]).side === 'left' ? 1 : -1;
  return { dist: ((pits.entryD - AI_PIT_BACK_M) % total + total) % total,
    off: -laneSide * (sub.width / 2 - 0.5) };
}
