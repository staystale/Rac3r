// audiocrowdwind.ts - THE CROWD AND THE WIND (?crowdwind, owner 12-06). Two real loops (tools/lib/
// crowdwindfx.mjs's bake, assets/sound/crowdwind/, the manifest's "crowdwind"; both scaled to one
// RMS, -24 dBFS), loaded once on first use with audiosamples.ts's fetchManifest / grabSound.
//  - THE CROWD (WORLD group; Gregor Quendel's cheering): only (1) at the START of a race at a venue
//    with grandstands - from the level fly-in (the zoom in) through the countdown to the green,
//    then faded out over STADIUM_FADE_S - at STADIUM_GAIN; and (2) QUIETER, RALLY_GAIN, near a
//    crowd of spectators beside the road (the stages' corners and jumps, the rallycross venues'),
//    by distance: full within RALLY_NEAR_M, none past RALLY_FAR_M. Both levels come from the
//    game's state (game/crowdscene.ts), the loop is one voice at the louder of the two.
//  - THE WIND (CAR group; Stilgar's "Wind"): your car only, silent below WIND_FROM_MS (161 km/h =
//    100 mph), rising smoothly to WIND_GAIN by WIND_FULL_MS (250 km/h), its pitch up a little with
//    speed.
import { fetchManifest, grabSound } from './audiosamples.ts';
import { SOUND_BASE } from './audionew.ts';

// ---- the owner's numbers and the levels (gain on the baked -24 dBFS loops) ----
/** s: how long the stadium crowd takes to go once the race has started (the green). */
export const STADIUM_FADE_S = 2;
/** The crowd's level at a stadium start, and beside a rally crowd (quieter: owner "a bit loud"). */
export const STADIUM_GAIN = 0.8, RALLY_GAIN = 0.3;
/** m from a crowd: full inside NEAR (a stage's crowds stand ~18 m off the road's middle), none
 * beyond FAR. */
export const RALLY_NEAR_M = 20, RALLY_FAR_M = 40;
/** m/s: the wind starts at 100 mph (161 km/h) and is full at 250 km/h. */
export const WIND_FROM_MS = 161 / 3.6, WIND_FULL_MS = 250 / 3.6;
/** The wind's level at full, and its pitch (playbackRate) at its start / at WIND_RATE_MS. */
export const WIND_GAIN = 0.7, WIND_RATE_LOW = 0.95, WIND_RATE_HIGH = 1.1;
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
export interface CrowdWindDebug { crowd: number; stadium: number; rally: number; wind: number;
  rate: number; loaded: boolean }

let scene: CrowdScene = { stadium: 0, crowdM: Infinity };
const debug: CrowdWindDebug = { crowd: 0, stadium: 0, rally: 0, wind: 0, rate: WIND_RATE_LOW,
  loaded: false };

/**
 * The game's word of this frame.
 * @param next the crowd scene
 */
export function setCrowdScene(next: CrowdScene): void { scene = next; }

/**
 * The crowd's level beside a spectator crowd.
 * @param distM m from the nearest crowd
 * @returns the gain: RALLY_GAIN near, 0 from RALLY_FAR_M
 */
export function rallyCrowdLevel(distM: number): number {
  const unit = Math.max(0, Math.min(1, (RALLY_FAR_M - distM) / (RALLY_FAR_M - RALLY_NEAR_M)));
  return RALLY_GAIN * unit * unit * (3 - 2 * unit);
}

/**
 * The wind's level.
 * @param speed m/s
 * @returns the gain: 0 up to WIND_FROM_MS, smoothly up to WIND_GAIN at WIND_FULL_MS
 */
export function windLevel(speed: number): number {
  const unit = Math.max(0, Math.min(1, (speed - WIND_FROM_MS) / (WIND_FULL_MS - WIND_FROM_MS)));
  return WIND_GAIN * unit * unit * (3 - 2 * unit);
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
  const stadium = STADIUM_GAIN * scene.stadium, rally = rallyCrowdLevel(scene.crowdM);
  const wind = windLevel(speed), rate = windRate(speed);
  Object.assign(debug, { crowd: Math.max(stadium, rally), stadium, rally, wind, rate });
  voices.crowd.gain.gain.setTargetAtTime(debug.crowd, now, GLIDE_S);
  voices.wind.gain.gain.setTargetAtTime(wind, now, GLIDE_S);
  voices.wind.source.playbackRate.setTargetAtTime(rate, now, GLIDE_S);
}

/**
 * What the voices are doing (the tools read it).
 * @returns the levels last set
 */
export function crowdWindDebug(): CrowdWindDebug { return debug; }
