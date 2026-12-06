// audiocrowdwind.ts - THE CROWD AND THE WIND (?crowdwind, owner 12-06). Two real loops (tools/lib/
// crowdwindfx.mjs's bake, assets/sound/crowdwind/, the manifest's "crowdwind"; both scaled to one
// RMS, -24 dBFS), loaded once on first use with audiosamples.ts's fetchManifest / grabSound.
//  - THE CROWD (WORLD group; Gregor Quendel's cheering): one voice, the louder of two levels, both
//    from the game's state (game/crowdscene.ts): (1) the START of a race at a venue with
//    grandstands - from the level fly-in (the zoom in) through the countdown to the green, then
//    faded out over STADIUM_FADE_S - at STADIUM_GAIN; (2) the PASS-BY (owner 12-06: "fade in n out
//    with distance from a crowd"): through the race, near any crowd source (a rally crowd, a
//    grandstand's nearest edge), at PASS_GAIN, full within PASS_NEAR_M, none past PASS_FAR_M.
//  - THE WIND (CAR group; Stilgar's "Wind"): your car only, silent below WIND_FROM_MS (161 km/h =
//    100 mph), rising smoothly to WIND_GAIN by WIND_FULL_MS (250 km/h), its pitch up a little with
//    speed.
import { fetchManifest, grabSound } from './audiosamples.ts';
import { SOUND_BASE } from './audionew.ts';
import { FIX } from './core/fixes.ts';
import { CROWD_DB, CROWD_NEAR_M, gainAt } from './audiodistance.ts';

// ---- the owner's numbers and the levels (gain on the baked -24 dBFS loops) ----
/** s: how long the stadium crowd takes to go once the race has started (the green). */
export const STADIUM_FADE_S = 2;
/** The crowd's level at a stadium start (passed: owner "U ok"). */
export const STADIUM_GAIN = 0.8;
/** THE PASS-BY CROWD'S LEVEL, the one number the owner picks by ear (12-06, "V is too quiet"): the
 * options offered were 0.45 (V1), 0.6 (V2, picked), 0.8 (V3, the stadium start's); it was 0.3. */
export const PASS_GAIN = 0.6;
/** m from a crowd source: full inside NEAR (a stage's crowds stand ~18 m off the road's middle),
 * none beyond FAR. */
export const PASS_NEAR_M = 20, PASS_FAR_M = 40;
/** m/s: the wind starts at 100 mph (161 km/h) and is full at 250 km/h. */
export const WIND_FROM_MS = 161 / 3.6, WIND_FULL_MS = 250 / 3.6;
/** THE WIND'S LEVEL AT FULL, the one number the owner picks by ear (12-06, "W is too quiet"): the
 * options offered were 1.0 (W1), 1.3 (W2), 1.6 (W3, picked); it was 0.7. */
export const WIND_GAIN = 1.6;
/** The wind's pitch (playbackRate) at its start / at WIND_RATE_MS. */
export const WIND_RATE_LOW = 0.95, WIND_RATE_HIGH = 1.1;
/** m/s (280 km/h): where the pitch has risen to its high. */
export const WIND_RATE_MS = 280 / 3.6;
// s: the time constant of every level
const GLIDE_S = 0.15;

/** What the game says of the crowd this frame (game/crowdscene.ts). */
export interface CrowdScene {
  stadium: number;   // 0..1: the stadium start's share (1 until the green, then down to 0)
  crowdM: number;    // m from the nearest spectator crowd (Infinity: none)
}
/** What the voices are doing (the tools read it). */
export interface CrowdWindDebug { crowd: number; stadium: number; pass: number; wind: number;
  rate: number; loaded: boolean }

let scene: CrowdScene = { stadium: 0, crowdM: Infinity };
const debug: CrowdWindDebug = { crowd: 0, stadium: 0, pass: 0, wind: 0, rate: WIND_RATE_LOW,
  loaded: false };

// the levels in use (the tools try the owner's options: tuneGains)
let passGain = PASS_GAIN, windGain = WIND_GAIN;

/**
 * TOOLS ONLY (tools/scratch/_cwdemo.mjs): plays the pass-by crowd and the wind at other levels, to
 * render the options for the owner's ear. The game never calls it.
 * @param gains the levels (the ones left out stay)
 */
export function tuneGains(gains: { pass?: number; wind?: number }): void {
  passGain = gains.pass ?? passGain;
  windGain = gains.wind ?? windGain;
}

/**
 * The game's word of this frame.
 * @param next the crowd scene
 */
export function setCrowdScene(next: CrowdScene): void { scene = next; }

/**
 * The pass-by crowd's level near a crowd source.
 * @param distM m from the nearest crowd source
 * @param gain the full level (PASS_GAIN)
 * @returns the gain: full within PASS_NEAR_M, smoothly 0 from PASS_FAR_M
 */
export function crowdPassLevel(distM: number, gain: number = PASS_GAIN): number {
  const unit = Math.max(0, Math.min(1, (PASS_FAR_M - distM) / (PASS_FAR_M - PASS_NEAR_M)));
  return gain * unit * unit * (3 - 2 * unit);
}

/**
 * The wind's level.
 * @param speed m/s
 * @param gain the full level (WIND_GAIN)
 * @returns the gain: 0 up to WIND_FROM_MS, smoothly up to the full level at WIND_FULL_MS
 */
export function windLevel(speed: number, gain: number = WIND_GAIN): number {
  const unit = Math.max(0, Math.min(1, (speed - WIND_FROM_MS) / (WIND_FULL_MS - WIND_FROM_MS)));
  return gain * unit * unit * (3 - 2 * unit);
}

/**
 * The wind's pitch.
 * @param speed m/s
 * @returns the playbackRate: WIND_RATE_LOW from WIND_FROM_MS, up to WIND_RATE_HIGH at WIND_RATE_MS
 */
export function windRate(speed: number): number {
  const unit = Math.max(0, Math.min(1, (speed - WIND_FROM_MS) / (WIND_RATE_MS - WIND_FROM_MS)));
  return WIND_RATE_LOW + (WIND_RATE_HIGH - WIND_RATE_LOW) * unit;
}

/** One looping voice. */
interface LoopVoice { source: AudioBufferSourceNode; gain: GainNode }
interface Voices { ctx: BaseAudioContext; crowd: LoopVoice; wind: LoopVoice }

let bank: { crowd: AudioBuffer; wind: AudioBuffer } | null = null;
let loadState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
let voices: Voices | null = null;

/**
 * Loads the two files once.
 * @param ctx the context
 */
function load(ctx: BaseAudioContext): void {
  loadState = 'loading';
  fetchManifest(SOUND_BASE).then(async (man) => {
    const files = man.crowdwind;
    if (!files) throw new Error('no crowdwind in the manifest');
    const [crowd, wind] = await Promise.all([grabSound(ctx, SOUND_BASE, files.crowd),
      grabSound(ctx, SOUND_BASE, files.wind)]);
    bank = { crowd, wind };
    loadState = 'ready';
  }).catch(() => { loadState = 'failed'; });
}

/**
 * A looping voice, silent.
 * @param ctx the context
 * @param out where it plays
 * @param buffer the loop
 * @returns the voice
 */
function startLoop(ctx: BaseAudioContext, out: AudioNode, buffer: AudioBuffer): LoopVoice {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  source.connect(gain);
  gain.connect(out);
  source.start(0);
  return { source, gain };
}

/**
 * One frame of the crowd and the wind.
 * @param ctx the audio context
 * @param carOut the CAR group (the wind)
 * @param worldOut the WORLD group (the crowd)
 * @param car the player's car
 * @param now audio clock time, s
 */
export function updateCrowdWind(ctx: BaseAudioContext, carOut: AudioNode, worldOut: AudioNode,
  car: { vx: number; vy: number }, now: number): void {
  if (loadState === 'idle') load(ctx);
  if (loadState !== 'ready' || !bank) return;
  if (!voices || voices.ctx !== ctx) {
    voices = { ctx, crowd: startLoop(ctx, worldOut, bank.crowd),
      wind: startLoop(ctx, carOut, bank.wind) };
    debug.loaded = true;
  }
  const speed = Math.hypot(car.vx, car.vy);
  const stadium = STADIUM_GAIN * scene.stadium;
  // (?sounddist: the shared law at CROWD_DB, full to CROWD_NEAR_M; off: crowdPassLevel)
  const pass = FIX.sounddist ? passGain * gainAt(scene.crowdM, CROWD_DB, CROWD_NEAR_M).gain
    : crowdPassLevel(scene.crowdM, passGain);
  const wind = windLevel(speed, windGain), rate = windRate(speed);
  Object.assign(debug, { crowd: Math.max(stadium, pass), stadium, pass, wind, rate });
  voices.crowd.gain.gain.setTargetAtTime(debug.crowd, now, GLIDE_S);
  voices.wind.gain.gain.setTargetAtTime(wind, now, GLIDE_S);
  voices.wind.source.playbackRate.setTargetAtTime(rate, now, GLIDE_S);
}

/**
 * What the voices are doing (the tools read it).
 * @returns the levels last set
 */
export function crowdWindDebug(): CrowdWindDebug { return debug; }
