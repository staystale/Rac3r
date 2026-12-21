// controls.ts — HUD and key controls, and the level and car selectors.
import { makeCar } from '../vehicle.ts';
import { createCones } from '../cones.ts';
import { setLevel } from "../world/load.ts";
import { LEVEL } from "../world/state.ts";
import { clearWear } from "../world/wear.ts";
import { spawnAI } from './grid.ts';
import { armStart } from './order.ts';
import { doReset, saveRecords, doRestart, saveTyreWear, loadTyreWear } from './session.ts';
import { openPause } from './menuflow.ts';
import { loadingNow } from './loading.ts';
import { shared, game } from './state.ts';
import type { GameCar } from './state.ts';
import type { HudAction } from '../hud/hudtypes.ts';
import { requestRange, type RangeCar } from '../physics/lowrange.ts';
import { sfx } from '../audiosfx.ts';

/** Switches the headlights (a click on, a click off). */
function toggleLights(): void {
  game.car.lightsOn = !game.car.lightsOn;
  sfx(game.car.lightsOn ? 'lights-on' : 'lights-off');
}

/** Switches the ABS (a click). */
function toggleAbs(): void {
  game.car.absOn = !game.car.absOn;
  sfx('abs-toggle');
}

/** Switches the traction control (a click). */
function toggleTcs(): void {
  game.car.tcsOn = !game.car.tcsOn;
  sfx('tcs-toggle');
}

/**
 * Steps the master volume round: 100% -> 50% -> 20% -> muted -> 100%.
 */
export function cycleVolume() {
  if (shared.audio.muted) {
    shared.audio.toggleMute();
    shared.audio.setVolume(1.0);
  } else if (shared.audio.volume > 0.65) {
    shared.audio.setVolume(0.50);
  } else if (shared.audio.volume > 0.30) {
    shared.audio.setVolume(0.20);
  } else {
    shared.audio.toggleMute();
  }
}

/**
 * Toggles the player's indicator on one side (-1 left, 1 right), or switches it off.
 * @param side the side to indicate
 */
export function toggleIndicator(side: number) {
  game.car.indicator = game.car.indicator === side ? 0 : side;
  game.car.indT = 0;
  game.car.indTurned = false;
  game.car.indRad = 0;
  game.car.indHead = undefined;
}

/**
 * Applies the toggles of a HUD action (aids, lights, indicator).
 * @param action the HUD action
 */
export function hudToggles(action: HudAction) {
  if (action.toggleAbs) toggleAbs();
  if (action.toggleTcs) toggleTcs();
  if (action.toggleLights) toggleLights();
  if (action.indicate) toggleIndicator(action.indicate);
  // (the lever - refused above 10 km/h, which the lever shows)
  if (action.lowRange) {
    const wasLow = !!(game.car as RangeCar).lowRange;
    if (!requestRange(game.car, action.lowRange === 'lo')) {
      (game.car as RangeCar).rangeRefusedAt = performance.now();
    } else if (wasLow !== !!(game.car as RangeCar).lowRange) sfx('lowrange');
  }
}

/**
 * Applies a HUD action to the game.
 * @param action the action from hud.hit
 */
export function applyHudAction(action: HudAction) {
  // (the HUD's tap buttons make the menu family's sounds; the pedals are held controls: silent;
  // the lights, ABS, TCS and low range have their own click)
  if (action.restart || action.reset) sfx('menu-reset');
  if (action.volumeCycle || action.indicate) sfx('menu-tap');
  if (action.consumed) sfx('speedo-tap');
  if (action.restart) doRestart();
  if (action.reset) doReset();
  if (action.help) {
    shared.hud.close();
    if (shared.MENU) openPause(); else shared.guide.open();
  }
  if (action.volumeCycle) cycleVolume();
  hudToggles(action);
}

/**
 * Handles a touch / click on the HUD (asked before the stick or the pedals claim the pointer).
 * @param tapX the x of the tap
 * @param tapY the y of the tap
 * @returns true if the HUD consumed the touch
 */
export function hudDown(tapX: number, tapY: number) {
  if (!shared.started || shared.mode === 'menu') return false;
  // the guide, while open, owns every tap — before the HUD, the stick or the pedals
  if (shared.guide.hit({ x: tapX, y: tapY })) return true;
  const action = shared.hud.hit({ x: tapX, y: tapY }, shared.renderer.W, shared.renderer.H,
    game.car);
  if (!action) return false;
  applyHudAction(action);
  return true;
}

/**
 * Keys that toggle a car aid, light or indicator; one key at most is handled.
 * @param key the key
 */
export function carToggleKey(key: string) {
  // driver aids, on cars that have them
  if (key === 't' && game.car.spec.aids
    && game.car.spec.aids.tcs) toggleTcs();
  // headliGhts
  if (key === 'g') toggleLights();
  if (key === 'q' || key === 'e') toggleIndicator(key === 'q' ? -1 : 1);
  if (key === 'b' && game.car.spec.aids
    && game.car.spec.aids.abs) toggleAbs();
}

/**
 * Handles a key press that reaches the game (not the guide's, not the pause's).
 * @param key the key
 */
export function gameKey(key: string) {
  if (key === 'r') doReset();
  if (key === 'R' || key === 'Backspace') doRestart();
  if (key === 'm') shared.audio.toggleMute();
  carToggleKey(key);
  // (no clearing the marks, no changing the track or the car in a session: owner 11-04)
}

/**
 * Handles a key press: the guide, help, pause, then the game keys.
 * @param key the key
 */
export function onKey(key: string) {
  // (the loading screen up: no key reaches the game - no restart, reset or pause behind it)
  if (loadingNow()) return;
  if (shared.guide.active) {
    shared.guide.key(key);
    return;
  }
  if (key === 'h' && shared.started) {
    shared.hud.close();
    shared.guide.open();
    return;
  }
  if (shared.MENU && shared.mode === 'session' && (key === 'p' || key === 'escape')
    && !shared.paused) {
    openPause();
    return;
  }
  gameKey(key);
}

// LEVELS (requirement: make it so you can switch levels between the lab and the surface sandbox). A
// level owns its surfaces, its bumps and its cones, so switching means rebuilding the cone field
// and clearing the marks layer — a rut ploughed through the sandbox's mud has no
// business appearing on the lab floor at the same coordinates.
export function selectLevel(levelId: string) {
  if (levelId === LEVEL.id) return;
  enterLevel(levelId);
  settleLevel();
}

/**
 * A level switch's first half: the records saved, the level built and made current (the long
 * part of a new level's load: the loading screen runs it as a stage of its own).
 * @param levelId the level
 */
export function enterLevel(levelId: string) {
  saveRecords();
  setLevel(levelId);
}

/**
 * A level switch's second half: the race flag, the cones, the marks and wear, the restart.
 * @param withRestart false when the caller runs the restart itself next (a launch's session)
 */
export function settleLevel(withRestart = true) {
  // MEASURED BUG (requirement: joker lap HUD warning showing on tracks it shouldn't): the RX race
  // flag survived the in-game level switch, so after an RX race on Knobhill every track showed
  // LAP n/5 + JOKER TO DO. A level without a joker has no RX race.
  if (!LEVEL.joker) shared.race.on = false;
  game.cones = createCones();     // cones are per-level, so the field is rebuilt from the new list
  game.marks.clear();
  clearWear();
  if (withRestart) doRestart();
}
// Switching car RESETS the car but KEEPS THE MARKS (PLAN.md): driving the same corner in two cars
// and comparing the two signatures side by side is the whole point of the selector. The roster is
// swapped, never rebuilt, so it is instant.
export function selectCar(carId: string) {
  if (!carId || carId === game.car.spec.id) return;
  saveTyreWear();   // the old car's set is kept; the new car takes its own
  game.car = makeCar(carId) as GameCar;   // doReset (repair) fills in its damage
  if (shared.mode === 'session') loadTyreWear(game.car);
  doReset();
  spawnAI();              // the AI drive the same car as the player (user)
  armStart();
}
