// audiowood.ts - THE WOODEN DECK'S ROAD SOUND (the Carstle's bridges, ?carstle): over the 'wood'
// surface the tyres knock on planks, a soft low knock whose rate follows the car's speed (a loop of
// knocks baked at 50 km/h, tools/lib/woodroadfx.mjs, played faster or slower with the speed). Two
// variants (assets/sound/woodroad/, the manifest's "woodroad"), one picked at random each time a
// car comes onto wood. The tarmac roll and the squeal play as on any hard ground (audioroad.ts);
// this is the knock on top. The owner has heard the variants (1 and 3, 12-28); it plays on wood.
import { audioRandom } from './audiorandom.ts';
import { fetchManifest, grabSound } from './audiosamples.ts';
import { onAudioReset } from './audioreset.ts';
import { loadWithRetry } from './audioretry.ts';
import { DECODE_PRIORITY } from './audiodecode.ts';
import { SOUND_BASE } from './audionew.ts';

// the knock plays (the owner passed variants 1 and 3 by ear); tools turn it on for a render with
// forceWoodRumble whatever this says
const WOOD_RUMBLE = true;
// the knock's level: the tarmac roll's ramp (0.0045 a m/s) capped, at twice its gain: heard over
// the roll (measured: tools/scratch/_woodsound.mjs), well under the engine
const KNOCK_K = 0.0045, KNOCK_CAP = 0.08, KNOCK_GAIN = 7;
// each variant's level at 50 and at 100 km/h, a multiplier on the knock (the owner's pick: both as
// loud as the louder, matched by the knock alone: tools/scratch/_woodsound.mjs), between by speed
const VARIANT_GAIN = [[1.65, 1.57], [1.26, 1.26]];
const GAIN_FROM_MPS = 13.9, GAIN_TO_MPS = 27.8;
// the playback rate range, and the time constant of the level, s
const RATE_FROM = 0.3, RATE_TO = 2.4, GLIDE_S = 0.05;

/** One looping voice. */
interface Voice { source: AudioBufferSourceNode; gain: GainNode }
/** The knock voices of a context and the one in use. */
interface Wood { ctx: AudioContext; voices: Voice[]; refMps: number; pick: number; wasOn: boolean }

let wood: Wood | null = null;
let files: { buffers: AudioBuffer[]; refMps: number } | null = null;
let state: 'idle' | 'loading' | 'ready' = 'idle';
let isForced = false, forcedPick = -1;

/**
 * Turns the knock on for a tool (the demo renders), whatever WOOD_RUMBLE says.
 * @param isOn true for on
 * @param pick the variant to play (0..2), -1 for a random one each time
 */
export function forceWoodRumble(isOn: boolean, pick = -1): void {
  isForced = isOn;
  forcedPick = pick;
}

/**
 * Loads the three loops (once).
 * @param ctx the context
 */
function loadWood(ctx: AudioContext): void {
  state = 'loading';
  loadWithRetry(() => fetchManifest(SOUND_BASE).then(async (man) => {
    const set = (man as { woodroad?: { refMps: number; loops: string[] } }).woodroad;
    if (!set) return;
    const buffers = await Promise.all(set.loops.map((rel) => grabSound(ctx, SOUND_BASE, rel,
      DECODE_PRIORITY.rest)));
    files = { buffers, refMps: set.refMps };
    state = 'ready';
  })).catch(() => { state = 'idle'; });
}

/**
 * The knock for a frame: on wood, one variant's loop at a level and rate that follow the speed.
 * @param ctx the audio context
 * @param out the node to play into (the CAR group)
 * @param surfaceId the surface id the sounds go by (audioroad.ts soundSurfaceId)
 * @param speed m/s
 * @param now audio clock time, s
 */
export function updateWoodRumble(ctx: AudioContext, out: AudioNode, surfaceId: string,
  speed: number, now: number): void {
  if (!WOOD_RUMBLE && !isForced) return;
  if (state === 'idle') loadWood(ctx);
  if (state !== 'ready' || !files) return;
  if (!wood || wood.ctx !== ctx) {
    const voices = files.buffers.map((buffer): Voice => {
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = 0;
      source.connect(gain);
      gain.connect(out);
      source.start(0, audioRandom() * buffer.duration);
      return { source, gain };
    });
    wood = { ctx, voices, refMps: files.refMps, pick: 0, wasOn: false };
  }
  const here = wood, isOn = surfaceId === 'wood' && speed > 1;
  if (isOn && !here.wasOn) {
    here.pick = forcedPick >= 0 ? forcedPick : Math.floor(audioRandom() * here.voices.length);
  }
  here.wasOn = isOn;
  const share = Math.max(0, Math.min(1, (speed - GAIN_FROM_MPS) / (GAIN_TO_MPS - GAIN_FROM_MPS)));
  const [near, far] = VARIANT_GAIN[here.pick] ?? [1, 1];
  const level = isOn ? Math.min(KNOCK_CAP, speed * KNOCK_K) * KNOCK_GAIN
    * (near + (far - near) * share) : 0;
  const rate = Math.max(RATE_FROM, Math.min(RATE_TO, speed / here.refMps));
  here.voices.forEach((voice, index) => {
    voice.gain.gain.setTargetAtTime(index === here.pick ? level : 0, now, GLIDE_S);
    if (index === here.pick) voice.source.playbackRate.setTargetAtTime(rate, now, GLIDE_S);
  });
}

onAudioReset(() => {
  wood = null;
  files = null;
  state = 'idle';
});
