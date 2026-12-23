// game/moresounds.ts - THE GAME'S SIDE OF THE "MORE SOUNDS" (audiosfx.ts): what
// needs watching each frame rather than a call at one place - YOUR handbrake's pull and release,
// the indicator's ticks, the start lights' beeps and GO, the chequered flag and the crowd at the
// finish, the animals near you and the ones you hit, a hay bale hit, thunder in heavy rain, a train
// passing a rail bridge, an engine killed by damage (a lorry's air brake and reverse beeper:
// lorrysounds.ts). The one-off events (lights, ABS, TCS, the
// pit stop, the garage ...) call sfx() where they happen. Read only: nothing here changes the
// sim. Silent on the menu, at pause, behind the loading screen and a walkthrough, as the sirens
// are.
import { game, shared } from './state.ts';
import { FIX } from '../core/fixes.ts';
import { isSirenQuiet } from './sirens.ts';
import { LEVEL, PROPS } from '../world/state.ts';
import { WEATHER } from '../world/weather.ts';
import { trainAt } from '../world/trains.ts';
import { worldSeconds } from '../world/worldclock.ts';
import { carClassOf } from '../carclass.ts';
import { hazardsOn, indicatorBlinkOn } from '../render/cars.ts';
import { takeWorldHits } from '../crashqueue.ts';
import { sfx, sfxRandom, followSfx } from '../audiosfx.ts';
import { startLightning } from '../world/daylight.ts';
import { stepLorrySounds } from './lorrysounds.ts';
import { registerStartSounds } from './startsounds.ts';
import { stepCoDriver, quietCoDriver } from './codriver.ts';
import { stepDakarVoice, quietDakarVoice } from './dakarvoice.ts';
import { stepCoDriverReact, quietCoDriverReact } from './codriverreact.ts';
import { levelHasStands } from './crowdscene.ts';
import type { Loose } from '../cones/coneTypes.ts';
import type { Prop } from '../world/types.ts';
// SPORTY CARS pull the handbrake with the sharper recordings (J3 / J4), the rest the plain one
// (J1). Sporty is the car's class (carclass.ts): a rally, RX or drift family; a sports,
// lightweight, supercar, muscle or kit car, or a racing formula; or a hot band (" Sport": the hot
// hatches and saloons)
// saloons)
const SPORTY_FAMILIES = new Set(['rally', 'rx', 'drift']);
const SPORTY_TYPES = new Set(['Sports', 'Lightweight', 'Supercar', 'Muscle', 'Kit car', 'Group B',
  'Group C', '4WD turbo', 'Super 1600', 'RX Lites', 'GT3', 'BTCC', 'F1', 'F2', 'LMP1']);

/**
 * Whether a car is sporty (the handbrake's recording).
 * @param carId the roster id
 * @returns true for a sporty car
 */
export function isSportyCar(carId: string): boolean {
  const carClass = carClassOf(carId);
  if (!carClass) return false;
  return SPORTY_FAMILIES.has(carClass.family) || SPORTY_TYPES.has(carClass.type)
    || carClass.band.endsWith(' Sport');
}

/**
 * The handbrake recording of a car: 0 (J1) for a plain car, 1 or 2 (J3, J4) for a sporty one, fixed
 * by the car so a car always sounds the same and the cars differ across the field.
 * @param carId the roster id
 * @returns the variant
 */
export function handbrakeVariant(carId: string): number {
  if (!isSportyCar(carId)) return 0;
  let hash = 0;
  for (const char of carId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return 1 + (hash % 2);
}

let wasHandbrake = false;
/** Your handbrake: a ratchet as it is pulled, a click as it is let go. */
function stepHandbrake(): void {
  const isOn = !!game.car.handbrakeOn;
  if (isOn !== wasHandbrake) {
    const variant = handbrakeVariant(game.car.spec.id);
    sfx(isOn ? 'handbrake-pull' : 'handbrake-release', { variant });
  }
  wasHandbrake = isOn;
}

let wasLit: boolean | null = null;
/** Your indicators: a tick each time the blink turns on or off (the hazards too). */
function stepIndicator(): void {
  const car = game.car;
  if (!car.indicator && !hazardsOn(car)) {
    wasLit = null;
    return;
  }
  const isLit = indicatorBlinkOn();
  if (wasLit !== null && isLit !== wasLit) sfx('indicator');
  wasLit = isLit;
}

let litBefore = 0, wasGreen = true;
/** The start lights: a beep on each red, the held GO on the green. */
function stepCountdown(): void {
  const start = game.start;
  if (!start.on || !Number.isFinite(start.tGreen)) {
    litBefore = 0;
    wasGreen = true;
    return;
  }
  const lit = Math.min(3, Math.max(0, Math.floor(start.t - (start.tGreen - 4))));
  const isGreen = start.green || start.t >= start.tGreen - 0.12;
  if (lit > litBefore && !isGreen) sfx('countdown-beep');
  if (isGreen && !wasGreen) sfx('countdown-go');
  litBefore = lit;
  wasGreen = isGreen;
}

// dB added to the flag's table gain; the file is peaky (peak -6 dBFS, RMS -37 dB), so
// it reads quiet, and the master limiter catches the peaks
const FLAG_BOOST_DB = 6;
// dB added to the cheer table's gain for each of its files (cheer-1, -2, -4, -5) so
// all four play as loud as the stage crowd's cheer-5 at +8 dB (picked by ear: it builds slowly and
// sat far under the flag). Each is that level less the file's own: the RMS of its loudest 3 s
// (tools/scratch/_cheerlevel.mjs: -18.4, -18.8, -22.0, -19.9 dBFS), and the table's per-file trim
const CHEER_MATCH_DB = [7.3, 6.2, 8.8, 8];
let flagsSeen = 0, flagFlow: object | null = null;
/**
 * The finish: the chequered flag's whooshes and the crowd's cheer, once for each new flag the HUD
 * sweeps. The cheer by the venue: a rally stage -5, a stadium -4, a circuit -1 or -2 (never -3).
 */
function stepFinish(): void {
  const flow = game.flow;
  if (!flow) {
    flagFlow = null;
    return;
  }
  if (flow !== flagFlow) {
    flagFlow = flow;
    flagsSeen = flow.flags.length;
    return;
  }
  if (flow.flags.length <= flagsSeen) return;
  flagsSeen = flow.flags.length;
  sfx('flag', { gainDb: FLAG_BOOST_DB });
  // (the cheer's files in the table: cheer-1, cheer-2, cheer-4, cheer-5)
  const variant = LEVEL.stage ? 3 : levelHasStands() ? 2 : (sfxRandom() < 0.5 ? 0 : 1);
  sfx('cheer', { variant, gainDb: CHEER_MATCH_DB[variant] });
}

// the animals: how far each carries, m; a quiet bleat or moo now and then while you are near
// (each animal on its own timer, its own recording), its hits louder; the scan runs this often, s
const AMBIENT_REACH_M = { sheep: 40, cow: 55 };
const AMBIENT_GAP_S = { sheep: [7, 16], cow: [11, 22] } as const;
const SCAN_S = 0.25;
// dB under the hit's level the ambient baa and moo play at
const AMBIENT_DB = -12;
const NEXT_CALL = new WeakMap<object, number>();
let scanAt = 0;

/**
 * The recording of an animal: fixed by where it lives, so it always sounds the same.
 * @param obj the animal
 * @returns a number
 */
function animalSeed(obj: { hx?: number; hy?: number; x: number; y: number }): number {
  return Math.abs(Math.floor(Math.sin((obj.hx ?? obj.x) * 12.9898 + (obj.hy ?? obj.y) * 78.233)
    * 43758));
}

/**
 * Faint baas and moos from the animals near you, each on its own timer.
 * @param nowS wall seconds
 */
function stepAmbientAnimals(nowS: number): void {
  if (nowS < scanAt) return;
  scanAt = nowS + SCAN_S;
  const you = game.car;
  for (const obj of game.cones.list as Loose[]) {
    const kind = obj.kind;
    if (kind !== 'sheep' && kind !== 'cow') continue;
    const distM = Math.hypot(obj.x - you.x, obj.y - you.y);
    if (distM > AMBIENT_REACH_M[kind]) continue;
    const next = NEXT_CALL.get(obj);
    const gap = AMBIENT_GAP_S[kind];
    if (next === undefined) {
      NEXT_CALL.set(obj, nowS + 1 + sfxRandom() * (gap[1] - gap[0]));
    } else if (nowS >= next) {
      NEXT_CALL.set(obj, nowS + gap[0] + sfxRandom() * (gap[1] - gap[0]));
      // (it sounds where the animal is, read live)
      sfx(kind, { variant: animalSeed(obj), distM, gainDb: AMBIENT_DB, place: obj });
      return;
    }
  }
}

/**
 * The animals and bales hit this frame: the thud and the louder call, the sheep's poof, the bale.
 * @param hits the notes the cones made (crashqueue.ts)
 */
function playWorldHits(hits: ReturnType<typeof takeWorldHits>): void {
  const you = game.car;
  for (const hit of hits) {
    const distM = Math.hypot(hit.x - you.x, hit.y - you.y);
    // (each sounds at the point of the hit)
    const place = hit;
    if (hit.what === 'bale') sfx('bale-hit', { distM, place });
    else if (hit.what === 'sheep-pop') {
      sfx('sheep-poof', { distM, place });
      sfx('animal-hit', { distM, place });
    } else {
      sfx('animal-hit', { distM, place });
      // (?soundvariants: the call is picked at random each hit, not by the animal's own seed)
      sfx(hit.what, { variant: FIX.soundvariants ? undefined : hit.seed, distM, place });
    }
  }
}

// THUNDER: only in the heavy rain, a rare roll at a random moment, 40 to 120 s apart (no lightning;
// the sound alone), the first one 20 to 60 s into the heavy rain
const THUNDER_GAP_S = [40, 120], THUNDER_FIRST_S = [20, 60];
let thunderAt = 0, wasHeavy = false;
/**
 * Thunder in the heavy rain.
 * @param nowS wall seconds
 */
function stepThunder(nowS: number): void {
  const isHeavy = WEATHER.kind === 'heavy' && WEATHER.rain > 0.8;
  if (!isHeavy) {
    wasHeavy = false;
    return;
  }
  if (!wasHeavy) {
    wasHeavy = true;
    thunderAt = nowS + THUNDER_FIRST_S[0] + sfxRandom() * (THUNDER_FIRST_S[1] - THUNDER_FIRST_S[0]);
  }
  if (nowS < thunderAt) return;
  thunderAt = nowS + THUNDER_GAP_S[0] + sfxRandom() * (THUNDER_GAP_S[1] - THUNDER_GAP_S[0]);
  // (each roll a little different: -3 to 0 dB)
  sfx('thunder', { gainDb: -3 * sfxRandom() });
  // (its visual twin, the sky lifting in two steps)
  startLightning(performance.now());
}

// TRAINS: a rail bridge's train as it starts its run, played by the one distance law from the
// bridge (the train crosses its whole length in a few seconds); one recording per train
const lastCycle = new WeakMap<Prop, number>();
let railProps: Prop[] = [], seenProps: Prop[] | null = null;
/** A train passing a rail bridge near you. */
function stepTrains(): void {
  if (seenProps !== PROPS) {
    seenProps = PROPS;
    railProps = PROPS.filter((prop) => prop.kind === 'bridge' && prop.carries === 'rail');
  }
  const you = game.car;
  for (const bridge of railProps) {
    const train = trainAt(bridge, worldSeconds() + (bridge.phase || 0));
    if (!train) continue;
    if (lastCycle.get(bridge) === train.cycle) continue;
    lastCycle.set(bridge, train.cycle);
    const distM = Math.hypot(bridge.x - you.x, bridge.y - you.y);
    // (it sounds at its bridge, where its level is measured from)
    sfx('train', { variant: train.cycle + (bridge.seed || 0), distM, place: bridge });
  }
}

registerStartSounds();

// the cars whose engine death has sounded: the sound plays once, until a reset mends the engine
const DEATH_SOUNDED = new WeakSet<object>();

/**
 * One car's engine death (physics/enginedeath.ts): the pop and the wind-down once,
 * where the car is, by its distance from you.
 * @param car a racer's car
 */
function soundEngineDeath(car: { engDead?: boolean; x: number; y: number }): void {
  if (!car.engDead) {
    DEATH_SOUNDED.delete(car);
    return;
  }
  if (DEATH_SOUNDED.has(car)) return;
  DEATH_SOUNDED.add(car);
  const distM = Math.hypot(car.x - game.car.x, car.y - game.car.y);
  sfx('engine-death', { distM, place: car });
}

/** Your engine's death and every AI racer's. */
function stepEngineDeath(): void {
  soundEngineDeath(game.car);
  for (const entry of game.ai) soundEngineDeath(entry.car);
}

/** Forgets the edges (the sound was quiet: a menu, a pause, a loading screen). */
function resetEdges(): void {
  wasHandbrake = !!game.car.handbrakeOn;
  wasLit = null;
  litBefore = 0;
  wasGreen = true;
}

/**
 * The jingle for a finishing place: 1st, 2nd, 3rd, 4th to 10th (mid), 11th and below (low), and
 * LAST whatever the field's size (it takes precedence over the bands; a field of one is just 1st).
 * @param place the player's finishing place, 1 up
 * @param count how many cars finished or started the race
 * @returns the sfx event, or null with no place
 */
export function finishJingleOf(place: number | null | undefined, count: number): string | null {
  if (!place || place < 1) return null;
  if (count > 1 && place >= count) return 'finish-last';
  if (place <= 3) return ['finish-1st', 'finish-2nd', 'finish-3rd'][place - 1];
  return place <= 10 ? 'finish-mid' : 'finish-low';
}

/** One frame: everything the more sounds watch. */
export function stepMoreSounds(): void {
  const hits = takeWorldHits();
  if (isSirenQuiet() || shared.mode === 'menu') {
    resetEdges();
    quietCoDriver();
    quietDakarVoice();
    quietCoDriverReact();
    return;
  }
  // (?codriverfirst: the routine voices go before a reaction that is waiting)
  if (!FIX.codriverfirst) stepCoDriverReact();
  stepCoDriver();
  stepDakarVoice();
  if (FIX.codriverfirst) stepCoDriverReact();
  const nowS = performance.now() / 1000;
  followSfx(game.car.x, game.car.y);
  stepHandbrake();
  stepIndicator();
  stepCountdown();
  stepFinish();
  stepAmbientAnimals(nowS);
  playWorldHits(hits);
  stepThunder(nowS);
  stepTrains();
  stepEngineDeath();
  stepLorrySounds();
}
