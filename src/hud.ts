// hud.ts — HUD, touch overlay and the dev readout.
//
// THE FOUR CORNERS HAVE OWNERS (CLAUDE.md §4) and no two systems share a lane:
//   top-left      car selector chip (collapsed by default; expands DOWNWARD into five rows)
//   top-centre    RESET and CLEAR MARKS (the button row)
//   top-right     speed, gear, tacho + shift light   (the silent twin of the engine note)
//   bottom-left   thumb stick (touch) / key hints (pc)
//   bottom-right  throttle / brake / handbrake pedals (touch)
//   left edge     dev readout, ?dev=1 only, below the chip — nothing else may live there
//   under the top-left buttons   the MINIMAP (hud/minimap.ts), when on; it gives way to the car
//                 list and the tune panel, which open over the same place
//
// HUD LIST (?hudmenu=0 = off): the pause menu's HUD > turns each display piece on or off (the
// minimap, the progress bar, the lap timer, the speedo, the tyre / damage diagram). Controls are
// never in it: a hidden control would be a control the player cannot find.
//
// Buttons are DATA so hit-testing and drawing read the same geometry. Two copies of
// a rect is how a button ends up visually somewhere its tap is not.

import { drawPitLimiter } from './hud/overlays.ts';
import { layoutHud, hitHud, setHudMph, setHudTempF, setHudTyreHud, TYRE_HUD_KEY }
  from './hud/layout.ts';
import { hudKeepout } from './hud/keepclear.ts';
import { drawHudTrackTemp } from './hud/tracktemp.ts';
import { drawHudFuel } from './hud/fuelgauge.ts';
import {
  drawHudLights,
  drawHudNotice,
  drawHudCamera,
  drawHudFlag,
} from './hud/overlays.ts';
import {
  drawHudAids,
  drawHudIndicators,
  drawHudButtonRow,
  drawHudConeTally,
  drawHudSpeedo,
  drawHudTyreDiagram,
} from './hud/gauges.ts';
import { drawHudLapTimer, lapJokerRowShown } from './hud/laps.ts';
import { drawHudPedals, drawHudDevReadout, drawHudFps } from './hud/controls.ts';
import { drawHudMinimap, minimapBox } from './hud/minimap.ts';
import { FIX } from './core/fixes.ts';
import type { HudRects } from './hud/layout.ts';
import { drawHudBusted, drawHudHeat } from './hud/heat.ts';
import type { HudState, HudCar, ScreenPoint, HudGame } from './hud/hudtypes.ts';
import { drawLowLever } from './hud/lowlever.ts';
import { hasLowRange, type RangeCar } from './physics/lowrange.ts';

// the pieces hud.ts itself hides on the player's choice (the minimap and the progress bar live in
// hud/minimap.ts, the tyre diagram is state.tyreHud), and where each choice is remembered
const HIDEABLE = ['lapTimer', 'speedo'];
const pieceKey = (pieceId: string) => 'rac3r.hud.v2.' + pieceId;

/**
 * Loads the HUD's per-device choices (the tyre HUD, the speed units); storage can throw in private
 * windows, so every access is guarded.
 * @param state the HUD state (tyreHud, mph)
 */
function loadHudChoices(state: HudState) {
  try {
    // (on unless turned off - its own new key, hud/layout.ts TYRE_HUD_KEY)
    const stored = localStorage.getItem(TYRE_HUD_KEY);
    state.tyreHud = stored !== '0';
  } catch { state.tyreHud = true; }
  try {
    state.mph = localStorage.getItem('carsim.units') === 'mph';
  } catch { /* no storage: km/h */ }
  try {
    state.tempF = localStorage.getItem('carsim.tempUnits') === 'F';
  } catch { /* no storage: C */ }
  for (const pieceId of HIDEABLE) {
    try {
      if (localStorage.getItem(pieceKey(pieceId)) === '0') state.hidden.add(pieceId);
    } catch { /* no storage: shown */ }
  }
}

/**
 * Shows or hides a HUD piece (HIDEABLE) and remembers it on the device.
 * @param state the HUD state (hidden)
 * @param pieceId the piece
 * @param shown shown or not
 */
function setPieceShown(state: HudState, pieceId: string, shown: boolean) {
  if (shown) state.hidden.delete(pieceId);
  else state.hidden.add(pieceId);
  try {
    localStorage.setItem(pieceKey(pieceId), shown ? '1' : '0');
  } catch { /* no storage: this session only */ }
}

/**
/**
 * The HUD's state at start-up, before the device's choices are loaded.
 * @returns the state
 */
function newHudState(): HudState {
  return {
    hidden: new Set(),      // HIDEABLE pieces the player turned off (the pause menu's HUD list)
    shiftFlash: 0,
    gearFlash: 0,
    lastGear: 1,
    aidFlash: { abs: 0, tcs: 0 },
    // the replay / pause chip: '?' replays the guide; with menus on it is the PAUSE chip ('II'),
    // and How to play lives in there
    helpLabel: '?',   // a shift should be VISIBLE even on the automatic box (user)
    // OPTIONAL TYRE / DAMAGE HUD (requirement: hud should be optional, turn on and off). Off by
    // default — the car itself shows only realistic feedback (faint cold marks, marbles, smoke).
    // Remembered per device; storage can throw in private windows, so every access is guarded.
    // carDiagram: whether it is drawn this frame: the HUD list's TYRE / DAMAGE choice (owner:
    // "No, OFF means off" - a damaged car shows its damage on itself)
    tyreHud: false,
    carDiagram: false,
    lapJokerRow: false,
    // SPEED UNITS (requirement: tapping the speed / kph should change it to mph), remembered on the
    // device
    mph: false,
    // TEMPERATURE UNITS (the HUD list): the tyre numbers and the track gauge in °F
    tempF: false,
    flagSeen: 0, flagAt: 0, flagTxt: '',
    lowLever: false,
    drawLightsLater: null,
  };
}

/**
 * Builds the HUD.
 * @returns draw, hit, layout and the HUD's choices
 */
// px: the PIT LIMITER light's clearance from the HUD stacks either side (?pitfit)
const LIMITER_CLEAR = 6;

/**
 * ?pitfit: the span the PIT LIMITER light may use - right of the minimap, left of the right
 * column (the speedo, lap panel, track temperature and FPS strips); none without the switch.
 * @param rects the layout rectangles
 * @returns the span, px, or undefined
 */
function limiterRoom(rects: HudRects): { left: number; right: number } | undefined {
  if (!FIX.pitfit) return undefined;
  const map = minimapBox(rects);
  const columns = [rects.speed, rects.lap, rects.fps, rects.trackTemp]
    .filter((rect) => rect && rect.h > 0).map((rect) => rect!.x);
  return { left: (map ? map.x + map.w : 0) + LIMITER_CLEAR,
    right: Math.min(...columns) - LIMITER_CLEAR };
}

export function createHud() {
  const state = newHudState();
  loadHudChoices(state);
  const setTyreHud = (enabled: boolean) => setHudTyreHud(state, enabled);
  const layout = (width: number, height: number) => layoutHud(state, width, height);
  const hit = (point: ScreenPoint, width: number, height: number, car: HudCar) => {
    state.lowLever = hasLowRange(car);
    return hitHud(state, point, width, height, car);
  };

  function draw(ctx: CanvasRenderingContext2D, game: HudGame, width: number, height: number,
    wallDt: number) {
    state.carDiagram = state.tyreHud;
    state.lapJokerRow = lapJokerRowShown(game);
    state.lowLever = hasLowRange(game.car);
    try {
      state.drawLightsLater = () => {
        drawHudLights(ctx, game, width, height);
        // (?pitstops: the stop's GO - the start lights' - and the pit limiter's light)
        if (game.pitGo) drawHudLights(ctx, { ...game, start: game.pitGo }, width, height);
        if (game.pitLimiter) drawPitLimiter(ctx, width, height, !!game.pitGo, limiterRoom(rects));
        drawHudNotice(ctx, game, width, height);
        drawHudCamera(ctx, game, width, height);
        // (portrait: under the top-right column, its FPS strip the lowest)
        drawHudBusted(ctx, game, width, height, rects.fps.y + rects.fps.h);
        drawHudFlag(state, ctx, game, width, height);
      };
    } catch {}
    const rects = layout(width, height);
    const car = game.car;
    const spec = car.spec;

    drawHudAids(ctx, state, rects, car, spec, wallDt);
    drawHudIndicators(ctx, rects, car);
    drawHudHeat(ctx, game, rects.heat);
    drawHudButtonRow(ctx, state, game, rects);
    drawHudConeTally(ctx, state, game, rects);
    if (!state.hidden.has('speedo')) drawHudSpeedo(ctx, state, rects, car, spec, wallDt);
    // (the lever, a control - never hidden)
    if (state.lowLever) drawLowLever(ctx, rects.lowLever, !!(car as RangeCar).lowRange,
      performance.now() - ((car as RangeCar).rangeRefusedAt ?? -Infinity));
    drawHudTyreDiagram(ctx, state, rects, car, spec);
    if (!state.hidden.has('lapTimer')) drawHudLapTimer(ctx, game, rects);
    drawHudTrackTemp(ctx, state, rects);
    drawHudMinimap(ctx, state, rects, game, wallDt);
    drawHudPedals(ctx, game, width, height);
    drawHudDevReadout(ctx, state, game, car, height);
    drawHudFps(ctx, game, rects);
    // (?fuel: the gauge, where the race needs refuelling)
    drawHudFuel(ctx, game, rects, width);
    if (state.drawLightsLater) {
      state.drawLightsLater();
      state.drawLightsLater = null;
    }
  }

  return {
    draw, hit, layout,
    // the pieces drawn now, for the camera (hud/keepclear.ts)
    keepout: (game: HudGame, width: number, height: number) => {
      state.lapJokerRow = lapJokerRowShown(game);
      return hudKeepout(state, game, width, height);
    },
    get tyreHud() { return state.tyreHud; }, setTyreHud,
    get mph() { return state.mph; }, setMph: (mph: boolean) => setHudMph(state, mph),
    get tempF() { return state.tempF; }, setTempF: (fahrenheit: boolean) => setHudTempF(state,
      fahrenheit),
    pieceShown: (pieceId: string) => !state.hidden.has(pieceId),
    setPieceShown: (pieceId: string, shown: boolean) => setPieceShown(state, pieceId, shown),
    setHelpLabel(labelText: string) { state.helpLabel = labelText; },
    close() { /* nothing opens over the HUD now (the car list and TUNE are gone) */ },
  };
}
