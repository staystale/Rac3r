// audio.ts — procedural Web Audio API engine synthesis, tyre screech, and surface textures.
// Runs purely client-side; safely no-ops in Node or headless test runners (CLAUDE.md §5).

import { buildSirens, countSounding, updateSirenVoices } from './audiosiren.ts';
import type { SirenSpot, SirenVoice } from './audiosiren.ts';
import { FIX } from './core/fixes.ts';
import { updateNewSound, newSoundDebug, sirenLoopOf } from './audionew.ts';
import { roadDebug, slipDemandOf, updateRainSound,
  updateRoadSounds } from './audioroad.ts';
import { WEATHER } from './world/weather.ts';
import { buildGroups, loadGroupSettings, setGroupVolume, toggleGroupMute,
  registerSoundApi } from './audiogroups.ts';
import type { GroupId, GroupNodes, GroupSettings } from './audiogroups.ts';

// remembered between sessions (the pause menu's SOUND slider / MUTE)
/** The engine voice: oscillators -> shaper -> filter -> formant -> gain. */
interface EngineVoice {
  gain: GainNode; filter: BiquadFilterNode; formant: BiquadFilterNode; shaper: WaveShaperNode;
  oscCore: OscillatorNode; oscSub: OscillatorNode; oscHarmonic: OscillatorNode;
}
/** A noise voice: looping noise -> filter -> gain. */
interface NoiseVoice {
  noiseSource: AudioBufferSourceNode; filter: BiquadFilterNode; gain: GainNode;
}
/** The audio state. The voices' nodes are built by initAudio before any update reads them. */
interface AudioState {
  ctx: AudioContext | null; masterGain: GainNode | null;
  // the group gains under the master (null until the context exists) and their settings
  groups: GroupNodes | null; groupSets: GroupSettings;
  volume: number; muted: boolean;   // remembered between sessions
  engine: EngineVoice; tyre: NoiseVoice; surface: NoiseVoice;
  bump: { filter: BiquadFilterNode; gain: GainNode };
  // the police sirens (?siren=1: audiosiren.ts), built on the first chase heard
  sirens: SirenVoice[] | null;
}
/** The audio state once its context and master gain exist. */
type LiveAudio = AudioState & { ctx: AudioContext; masterGain: GainNode };
/** What the audio reads of the car. */
interface AudioCar {
  vx: number; vy: number; rpm: number; gear: number;
  brakeLight?: number;   // the reverse throttle while backing up (gear < 0)
  groundVF?: number; groundVR?: number;   // the axles' vertical speed over bumps, m/s
  yawRate?: number;
  in?: { throttle: number };
  throttleUsed?: number; boost?: number; backfires?: number;   // ?newsound (audionew.ts)
  levels?: { engine?: number } | null;
  spec: { id: string; redline: number; idleRpm: number; cyl?: number };
  surface?: { id: string; under?: string };
  t?: { satF?: number; satR?: number; slipSpeedF?: number; slipSpeedR?: number; lockedF?: boolean;
    lockedR?: boolean; vLong?: number; vLat?: number; ax?: number };
}

/**
 * Reads a stored setting.
 * @param key localStorage key
 * @param fallback value when nothing is stored or storage is blocked
 * @returns the stored or fallback value
 */
function load(key: string, fallback: string | number) {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : stored;
  } catch { return fallback; }
}

/**
 * Stores the volume and mute settings.
 * @param state the audio state
 * @returns {void}
 */
function save(state: AudioState) {
  try {
    localStorage.setItem('rac3r.vol', String(state.volume));
    localStorage.setItem('rac3r.mute', state.muted ? '1' : '0');
  } catch { /* private mode */ }
}

// Sigmoid soft-clipping saturation curve for warm combustion rumble (eliminates harsh buzz)
/**
 * Builds the wave-shaper curve.
 * @param amount sharpness
 * @returns the curve
 */
function makeSaturationCurve(amount: number = 8) {
  const sharpness = amount;
  const samples = 1024;
  const curve = new Float32Array(samples);
  for (let i = 0; i < samples; ++i) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((1 + sharpness) * x) / (1 + sharpness * Math.abs(x));
  }
  return curve;
}

/**
 * Where a voice of a group plays into: its group gain, else the master (before the context exists).
 * @param state the audio state
 * @param group the voice's group
 * @returns the node to connect to
 */
export function outOf(state: LiveAudio, group: GroupId): AudioNode {
  return state.groups ? state.groups[group] : state.masterGain;
}

/**
 * Builds the engine voice (oscillators -> shaper -> filter -> formant -> gain -> master).
 * @param state the audio state
 * @returns {void}
 */
function buildEngineVoice(state: LiveAudio) {
  const { ctx, engine } = state;
  const masterGain = outOf(state, 'car');
  // --- 1. ENGINE SYNTHESIS (Warm, wave-shaped combustion rumble + dual formants) ---
  engine.gain = ctx.createGain();
  engine.gain.gain.setValueAtTime(0.0, ctx.currentTime);

  engine.shaper = ctx.createWaveShaper();
  engine.shaper.curve = makeSaturationCurve(10);
  engine.shaper.oversample = '2x';

  engine.filter = ctx.createBiquadFilter();
  engine.filter.type = 'lowpass';
  engine.filter.frequency.setValueAtTime(320, ctx.currentTime);
  engine.filter.Q.setValueAtTime(1.8, ctx.currentTime);

  engine.formant = ctx.createBiquadFilter();
  engine.formant.type = 'peaking';
  engine.formant.frequency.setValueAtTime(360, ctx.currentTime);
  engine.formant.Q.setValueAtTime(1.4, ctx.currentTime);
  engine.formant.gain.setValueAtTime(4.0, ctx.currentTime);

  engine.oscCore = ctx.createOscillator();
  engine.oscCore.type = 'triangle';
  engine.oscCore.frequency.setValueAtTime(50, ctx.currentTime);

  engine.oscHarmonic = ctx.createOscillator();
  engine.oscHarmonic.type = 'sine';
  engine.oscHarmonic.frequency.setValueAtTime(100, ctx.currentTime);

  engine.oscSub = ctx.createOscillator();
  engine.oscSub.type = 'sine';
  engine.oscSub.frequency.setValueAtTime(25, ctx.currentTime);

  engine.oscCore.connect(engine.shaper);
  engine.oscHarmonic.connect(engine.shaper);
  engine.oscSub.connect(engine.filter);

  engine.shaper.connect(engine.filter);
  engine.filter.connect(engine.formant);
  engine.formant.connect(engine.gain);
  engine.gain.connect(masterGain);

  engine.oscCore.start();
  engine.oscHarmonic.start();
  engine.oscSub.start();
}

/**
 * Builds the shared 2 s looping white-noise buffer.
 * @param state the audio state
 * @returns the noise buffer
 */
function buildNoiseBuffer(state: LiveAudio) {
  const { ctx } = state;
  // --- 2. NOISE BUFFER (Used for tyre screech, surface textures, and bumps) ---
  const bufSize = ctx.sampleRate * 2; // 2s looping white noise
  const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const output = noiseBuf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

/**
 * Builds the tyre screech and braking scrub voice.
 * @param state the audio state
 * @param noiseBuf the noise buffer
 * @returns {void}
 */
function buildTyreNoise(state: LiveAudio, noiseBuf: AudioBuffer) {
  const { ctx, tyre } = state;
  const masterGain = outOf(state, 'car');
  // --- 2A. TYRE SCREECH & BRAKING SCRUB ---
  tyre.noiseSource = ctx.createBufferSource();
  tyre.noiseSource.buffer = noiseBuf;
  tyre.noiseSource.loop = true;

  tyre.filter = ctx.createBiquadFilter();
  tyre.filter.type = 'bandpass';
  tyre.filter.frequency.setValueAtTime(950, ctx.currentTime);
  tyre.filter.Q.setValueAtTime(3.2, ctx.currentTime);

  tyre.gain = ctx.createGain();
  tyre.gain.gain.setValueAtTime(0.0, ctx.currentTime);

  tyre.noiseSource.connect(tyre.filter);
  tyre.filter.connect(tyre.gain);
  tyre.gain.connect(masterGain);

  tyre.noiseSource.start();
}

/**
 * Builds the continuous surface rolling texture voice.
 * @param state the audio state
 * @param noiseBuf the noise buffer
 * @returns {void}
 */
function buildSurfaceNoise(state: LiveAudio, noiseBuf: AudioBuffer) {
  const { ctx, surface } = state;
  const masterGain = outOf(state, 'car');
  // --- 2B. CONTINUOUS SURFACE ROLLING TEXTURE (Gravel crunch / dirt roar / grass swish) ---
  surface.noiseSource = ctx.createBufferSource();
  surface.noiseSource.buffer = noiseBuf;
  surface.noiseSource.loop = true;

  surface.filter = ctx.createBiquadFilter();
  surface.filter.type = 'bandpass';
  surface.filter.frequency.setValueAtTime(600, ctx.currentTime);
  surface.filter.Q.setValueAtTime(1.5, ctx.currentTime);

  surface.gain = ctx.createGain();
  surface.gain.gain.setValueAtTime(0.0, ctx.currentTime);

  surface.noiseSource.connect(surface.filter);
  surface.filter.connect(surface.gain);
  surface.gain.connect(masterGain);

  surface.noiseSource.start();
}

/**
 * Builds the surface bump and kerb chatter voice.
 * @param state the audio state
 * @param noiseBuf the noise buffer
 * @returns {void}
 */
function buildBumpVoice(state: LiveAudio, noiseBuf: AudioBuffer) {
  const { ctx, bump } = state;
  const masterGain = outOf(state, 'car');
  // --- 2C. SURFACE BUMPS & KERB CHATTER ---
  const bumpNoiseSource = ctx.createBufferSource();
  bumpNoiseSource.buffer = noiseBuf;
  bumpNoiseSource.loop = true;

  bump.filter = ctx.createBiquadFilter();
  bump.filter.type = 'lowpass';
  bump.filter.frequency.setValueAtTime(260, ctx.currentTime);

  bump.gain = ctx.createGain();
  bump.gain.gain.setValueAtTime(0.0, ctx.currentTime);

  bumpNoiseSource.connect(bump.filter);
  bump.filter.connect(bump.gain);
  bump.gain.connect(masterGain);

  bumpNoiseSource.start();
}

/**
 * Creates the context on first call (later calls just resume it) and builds every voice.
 * @param state the audio state
 * @param AudioCtx the AudioContext constructor
 * @returns {void}
 */
function initAudio(state: AudioState, AudioCtx: typeof AudioContext) {
  if (state.ctx) {
    if (state.ctx.state === 'suspended') state.ctx.resume().catch(() => {});
    return;
  }

  try {
    const ctx = state.ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // Master output gain
    const masterGain = state.masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(state.muted ? 0 : state.volume, ctx.currentTime);
    masterGain.connect(ctx.destination);
    state.groups = buildGroups(ctx, masterGain, state.groupSets);

    // Auto-unlock on any user gesture across the document
    if (typeof window !== 'undefined') {
      const unlock = () => {
        if (state.ctx && state.ctx.state === 'suspended') state.ctx.resume().catch(() => {});
      };
      for (const evName of ['click', 'touchstart', 'touchend', 'pointerdown', 'keydown']) {
        window.addEventListener(evName, unlock, { passive: true });
      }
    }

    const live = state as LiveAudio;   // ctx and masterGain set just above
    buildEngineVoice(live);
    const noiseBuf = buildNoiseBuffer(live);
    buildTyreNoise(live, noiseBuf);
    buildSurfaceNoise(live, noiseBuf);
    buildBumpVoice(live, noiseBuf);
  } catch {
    // AudioContext policy blocked or unsupported
  }
}

/**
 * Engine voice per frame: pitch glide, intake filter and gain from rpm and throttle.
 * @param state the audio state
 * @param car the car being heard
 * @param now audio clock time
 * @returns {void}
 */
function updateEngineVoice(state: LiveAudio, car: AudioCar, now: number) {
  const { engine } = state;
  const spec = car.spec;
  const rpm = Math.max(spec.idleRpm * 0.9, car.rpm || spec.idleRpm);

  // Firing frequency from cylinders
  const cyl = spec.cyl
    || (spec.id === 'muscle-rwd' ? 8
      : spec.id === 'tractor' ? 6 : spec.id === 'track-rwd' ? 6 : 4);
  const baseFreq = (rpm / 60) * (cyl / 2);

  // Smooth engine pitch glide
  engine.oscCore.frequency.setTargetAtTime(baseFreq, now, 0.04);
  engine.oscHarmonic.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.04);
  engine.oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.05);

  // Throttle load opens acoustic intake filter
  const throttle = Math.max(0, Math.min(1,
    car.gear < 0 ? (car.brakeLight || 0) : (car.in ? car.in.throttle : 0)));
  const filterTarget = 240 + (rpm / spec.redline) * 1100 + throttle * 1200;
  engine.filter.frequency.setTargetAtTime(filterTarget, now, 0.06);

  const targetGain = 0.22 + (rpm / spec.redline) * 0.18 + throttle * 0.24;
  engine.gain.gain.setTargetAtTime(targetGain, now, 0.04);
}

/**
 * Whether a surface is loose (gravel, dirt, grass, snow ...) for tyre noise.
 * @param surfId surface id under the car
 * @returns true on a loose surface
 */
function isLooseSurface(surfId: string) {
  return surfId === 'gravel' || surfId === 'rally' || surfId === 'dirt'
    || surfId === 'mud' || surfId === 'grass' || surfId === 'grassShort'
    || surfId === 'grassLong' || surfId === 'snow' || surfId === 'sand'
    || surfId === 'thickMud' || surfId === 'bush';
}

/**
 * Tyre screech per frame: level and pitch from slip demand and surface looseness.
 * @param state the audio state
 * @param car the car being heard
 * @param now audio clock time
 * @param speed car speed
 * @param surfId surface id under the car
 * @returns {void}
 */
function updateTyreNoise(state: LiveAudio, car: AudioCar, now: number, speed: number,
  surfId: string) {
  const { tyre } = state;
  // --- 2. RESPONSIVE TYRE SCREECH (From Turning, Braking, and Burnouts) ---
  // Reads telemetry `car.t` (rule 10: live physical state)
  const telem: NonNullable<AudioCar['t']> = car.t || {};
  // Demand: 1.0 = full friction limit reached (turning scrub, wheelspin / braking slip, locked
  // wheels; audioroad.ts, which ?roadsfx shares)
  const slipDemand = slipDemandOf(telem);

  const isLoose = isLooseSurface(surfId);

  // Screech activates when cornering hard (>0.62) or braking (>0.50)
  const squealThresh = isLoose ? 0.70 : 0.62;
  let targetSqueal = 0;
  if (speed > 1.8 && slipDemand > squealThresh) {
    targetSqueal = Math.min(0.42, (slipDemand - squealThresh) * 0.48 * Math.min(1, speed / 5.5));
  }
  tyre.gain.gain.setTargetAtTime(targetSqueal, now, 0.04);

  // Screech pitch: high asphalt whine on tarmac, lower gritty churn on loose dirt/gravel
  if (isLoose) {
    tyre.filter.frequency.setTargetAtTime(450 + Math.min(300, speed * 10), now, 0.05);
    tyre.filter.Q.setTargetAtTime(1.8, now, 0.05);
  } else {
    tyre.filter.frequency.setTargetAtTime(950 + Math.min(650, speed * 22), now, 0.05);
    tyre.filter.Q.setTargetAtTime(3.2, now, 0.05);
  }
}

/**
 * Continuous surface rolling texture per frame: level and pitch from surface and speed.
 * @param state the audio state
 * @param now audio clock time
 * @param speed car speed
 * @param surfId surface id under the car
 * @returns {void}
 */
function updateSurfaceNoise(state: LiveAudio, now: number, speed: number, surfId: string) {
  const { surface } = state;
  // --- 3. CONTINUOUS SURFACE ROLLING TEXTURES ---
  if (surface.gain && surface.filter) {
    let surfTarget = 0;
    let surfFreq = 600;

    if (speed > 1.0) {
      if (surfId === 'gravel' || surfId === 'rally') {
        surfTarget = Math.min(0.28, speed * 0.014);
        surfFreq = 580;
      } else if (surfId === 'dirt' || surfId === 'mud') {
        surfTarget = Math.min(0.24, speed * 0.012);
        surfFreq = 420;
      } else if (surfId === 'grass' || surfId === 'grassShort' || surfId === 'grassLong'
        || surfId === 'bush') {
        surfTarget = Math.min(0.18, speed * 0.009);
        surfFreq = 750;
      } else if (surfId === 'kerb') {
        surfTarget = Math.min(0.32, speed * 0.016);
        surfFreq = 320;
      } else {
        // Subtle high-speed road hiss on tarmac
        surfTarget = Math.min(0.08, speed * 0.003);
        surfFreq = 1200;
      }
    }
    surface.gain.gain.setTargetAtTime(surfTarget, now, 0.05);
    surface.filter.frequency.setTargetAtTime(surfFreq, now, 0.05);
  }
}

/**
 * Bump and kerb vertical impacts per frame.
 * @param state the audio state
 * @param car the car being heard
 * @param now audio clock time
 * @param speed car speed
 * @param surfId surface id under the car
 * @returns {void}
 */
function updateBumpVoice(state: LiveAudio, car: AudioCar, now: number, speed: number,
  surfId: string) {
  const { bump } = state;
  // --- 4. BUMP & KERB VERTICAL IMPACTS ---
  const vertSpeed = Math.abs(car.groundVF || 0) + Math.abs(car.groundVR || 0);
  const onKerb = surfId === 'kerb';
  let targetBump = 0;
  if (speed > 2.0 && (vertSpeed > 0.35 || onKerb)) {
    targetBump = Math.min(0.24, (vertSpeed * 0.10) + (onKerb ? 0.14 : 0));
  }
  bump.gain.gain.setTargetAtTime(targetBump, now, 0.03);
}

/**
 * Per-frame audio update: resumes the context and drives every voice from the car.
 * @param state the audio state
 * @param car the car being heard
 * @returns {void}
 */
function updateAudio(state: AudioState, car: AudioCar) {
  const { ctx } = state;
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (ctx.state !== 'running' || state.muted || state.volume <= 0.001) return;

  const now = ctx.currentTime;
  const speed = Math.hypot(car.vx, car.vy);
  const live = state as LiveAudio;   // initAudio made the context and the master gain together
  // ?newsound: the baked engine plays this car, the live oscillators go quiet
  if (FIX.newsound && updateNewSound(live.ctx, outOf(live, 'car'), car, now)) {
    live.engine.gain.gain.setTargetAtTime(0, now, 0.04);
  } else updateEngineVoice(live, car, now);
  const surfId = car.surface ? car.surface.id : 'tarmac';
  // ?roadsfx: the recordings (audioroad.ts: squeal, surface loops, the tarmac roll, thumps) in
  // place of the three noise voices, and the rain into the WORLD group. Until the files are
  // loaded the old voices play.
  if (FIX.roadsfx && updateRoadSounds(live.ctx, outOf(live, 'car'), car, now)) {
    live.tyre.gain.gain.setTargetAtTime(0, now, 0.04);
    live.bump.gain.gain.setTargetAtTime(0, now, 0.03);
    updateSurfaceNoise(live, now, 0, 'tarmac');
    updateRainSound(live.ctx, outOf(live, 'world'), WEATHER.rain, now);
    return;
  }
  updateTyreNoise(live, car, now, speed, surfId);
  updateSurfaceNoise(live, now, speed, surfId);
  updateBumpVoice(live, car, now, speed, surfId);
}

/**
 * The police sirens per frame (?siren=1: game/sirens.ts): built on the first frame a chase is
 * heard, into the master gain (so the volume and MUTE hold); each voice follows its car.
 * @param state the audio state
 * @param spots each voice's car this frame
 * @returns {void}
 */
function updateSirens(state: AudioState, spots: SirenSpot[]) {
  const { ctx, masterGain } = state;
  if (!ctx || !masterGain) return;
  if (!state.sirens) {
    let isAnyOn = false;
    for (const spot of spots) isAnyOn ||= spot.isOn;
    if (!isAnyOn) return;
    // ?newsound: the baked recording's loop (a moment of silence while it loads)
    const loop = FIX.newsound ? sirenLoopOf(ctx) : null;
    if (FIX.newsound && !loop) return;
    state.sirens = buildSirens(ctx, state.groups ? state.groups.world : masterGain, undefined,
      loop === 'failed' ? null : loop);
  }
  updateSirenVoices(state.sirens, spots, ctx.currentTime);
}

/**
 * Sets and stores the master volume.
 * @param state the audio state
 * @param level 0..1
 * @returns the clamped volume
 */
function setVolume(state: AudioState, level: number) {
  state.volume = Math.max(0, Math.min(1, level));
  save(state);
  if (state.masterGain && state.ctx) {
    state.masterGain.gain.setTargetAtTime(state.muted ? 0.0 : state.volume,
      state.ctx.currentTime, 0.02);
  }
  return state.volume;
}

/**
 * Toggles and stores the mute flag.
 * @param state the audio state
 * @returns the new muted flag
 */
function toggleMute(state: AudioState) {
  state.muted = !state.muted;
  save(state);
  if (state.masterGain && state.ctx) {
    state.masterGain.gain.setTargetAtTime(state.muted ? 0.0 : state.volume,
      state.ctx.currentTime, 0.03);
  }
  return state.muted;
}

/**
 * The old noise voices' gains now (the tools).
 * @param state the audio state
 * @returns the tyre, surface and bump gains (-1: not built)
 */
function oldVoiceGains(state: AudioState) {
  const gainOf = (voice: { gain: GainNode } | null) => voice?.gain ? voice.gain.gain.value : -1;
  return { tyre: gainOf(state.tyre), surface: gainOf(state.surface), bump: gainOf(state.bump) };
}

/**
 * Creates the audio engine.
 * @param enabled false (?noaudio=1, a judder test): never start Web Audio at all
 * @returns the engine: init, update, volume and mute
 */
export function createAudio(enabled: boolean = true) {
  const AudioCtx = typeof window !== 'undefined'
    ? (window.AudioContext
      || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
    : null;
  if (!AudioCtx || !enabled) {
    return {
      init: () => {},
      update: () => {},
      sirens: () => {},
      get sirensOn() { return 0; },
      toggleMute: () => false,
      setVolume: () => {},
      get volume() { return 0; },
      get muted() { return true; },
      get state() { return 'disabled'; },
      setGroupVolume: () => 0,
      toggleGroupMute: () => true,
      groupVolume: () => 0,
      groupMuted: () => true,
    };
  }

  const state = {
    ctx: null,
    masterGain: null,
    groups: null,
    groupSets: loadGroupSettings(),
    // remembered between sessions (the pause menu's SOUND slider / MUTE)
    volume: Math.max(0, Math.min(1, +load('rac3r.vol', 0.5) || 0)),
    muted: load('rac3r.mute', '0') === '1',
    // Engine audio nodes
    engine: { gain: null, filter: null, formant: null, shaper: null, oscCore: null,
      oscSub: null, oscHarmonic: null },
    // Tyre screech & scrub nodes
    tyre: { noiseSource: null, filter: null, gain: null },
    // Continuous surface rolling texture nodes (gravel / dirt / grass / tarmac)
    surface: { noiseSource: null, filter: null, gain: null },
    // Surface bump & kerb chatter nodes
    bump: { filter: null, gain: null },
    sirens: null,
  } as unknown as AudioState;   // the voices are built by initAudio

  const api = {
    init: () => initAudio(state, AudioCtx),
    update: (car: AudioCar) => updateAudio(state, car),
    sirens: (spots: SirenSpot[]) => updateSirens(state, spots),
    // the siren voices sounding now (tools)
    get sirensOn() { return state.sirens ? countSounding(state.sirens) : 0; },
    setVolume: (level: number) => setVolume(state, level),
    toggleMute: () => toggleMute(state),
    get volume() { return state.volume; },
    get muted() { return state.muted; },
    get state() { return state.ctx ? state.ctx.state : 'uninitialized'; },
    get ctx() { return state.ctx; },
    // the CAR / WORLD / MENU groups' volume and MUTE (menu/settingssound.ts)
    setGroupVolume: (group: GroupId, level: number) =>
      setGroupVolume(state.groupSets, state.groups, state.ctx, group, level),
    toggleGroupMute: (group: GroupId) =>
      toggleGroupMute(state.groupSets, state.groups, state.ctx, group),
    groupVolume: (group: GroupId) => state.groupSets[group].volume,
    groupMuted: (group: GroupId) => state.groupSets[group].muted,
    // (tools) the old noise voices' gains; ?roadsfx: the road voices' levels and thump counts
    get oldVoices() { return oldVoiceGains(state); },
    get roadLevels() { return roadDebug(); },
    // ?newsound: the baked voice's family, sources and playback rates (tools)
    get newSound() { return newSoundDebug(); },
    // the group gains (tools)
    get groupGains() {
      const gains: Record<string, number> = {};
      if (state.groups) for (const [group, node] of Object.entries(state.groups)) {
        gains[group] = node.gain.value;
      }
      return gains;
    },
    get masterGainNow() { return state.masterGain ? state.masterGain.gain.value : -1; },
  };
  registerSoundApi(api);
  return api;
}
