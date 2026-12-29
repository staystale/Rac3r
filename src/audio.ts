// audio.ts — the sound engine: the baked engine voice (audionew.ts) and the road voices
// (audioroad.ts: squeal, surfaces, thumps, rain), the sirens and the group volumes.
// Runs purely client-side; safely no-ops in Node or headless test runners (CLAUDE.md §5).

import { createSfxPlayer, registerSfx } from './audiosfx.ts';
import { resetAudioModules } from './audioreset.ts';
import { crashNearness, playCrashes, reportEvent, updateScrapes, flushCrashVoices, CRASH_LOG,
  SCRAPE_LOG }
  from './audiocrash.ts';
import type { CrashEvent, ScrapeEvent } from './audiocrash.ts';
import { playLiquid, updateLeaks, flushLiquids, LIQUID_LOG, LEAK_LEVELS }
  from './audioliquid.ts';
import type { LeakEvent, LiquidEvent } from './audioliquid.ts';
import { noteReportSound } from './reportsound.ts';
import { homeSoundDebug, homeTapLevel, tapHomeSounds, updateHomeSounds } from './audiohomes.ts';
import type { HomeSoundFrame } from './audiohomes.ts';
import { buildSirens, countSounding, silenceSirens, updateSirenVoices }
  from './audiosiren.ts';
import type { SirenSpot, SirenVoice } from './audiosiren.ts';
import { updateAiEngines, silenceAiEngines, flushAiEngines, aiEngineDebug }
  from './audioaiengines.ts';
import type { EngineFrame } from './audioaiengines.ts';
import { aiSquealDebug, silenceAiSqueals, updateAiSqueals }
  from './audioaisqueal.ts';
import { updateNewSound, newSoundDebug, sirenLoopOf } from './audionew.ts';
import { updateRimSounds, rimDebug } from './audiorim.ts';
import { preloadRoad, roadDebug, updateRainSound, updateRoadSounds } from './audioroad.ts';
import { updateCrowdWind } from './audiocrowdwind.ts';
import { WEATHER } from './world/weather.ts';
import { buildMixPath, duckBeds, MENU_RACE_LEVEL, loadGroupSettings,
  setGroupVolume, toggleGroupMute, registerSoundApi } from './audiogroups.ts';
import type { AudioFacts, DuckNodes, GroupId, GroupNodes, GroupSettings } from './audiogroups.ts';

// the race bus glides to its new level in about this many seconds (x2.3 to 90%)
const RACE_GLIDE_S = 0.15, PAUSE_GLIDE_S = 0.03;
/** The audio state. The voices' nodes are built by initAudio before any update reads them. */
interface AudioState {
  ctx: AudioContext | null; masterGain: GainNode | null;
  // the group gains under the master (null until the context exists) and their settings
  groups: GroupNodes | null; groupSets: GroupSettings;
  // the race bus under the master (CAR and WORLD play into it) and whether the menu race plays
  raceBus: GainNode | null; menuRace: boolean; isPaused: boolean;
  // a loading screen is up: the game is as silent as in the pause menu
  isLoading: boolean;
  volume: number; muted: boolean;   // remembered between sessions
  // the police sirens (audiosiren.ts), built on the first chase heard
  sirens: SirenVoice[] | null;
  // the duck under the crash impacts (null until the context exists)
  duck: DuckNodes | null;
  // a tap or key has been seen (a context may be resumed only after one), the context that would
  // not resume (to be replaced in the next tap), how many were replaced, the last wake's time (ms)
  hasGesture: boolean; needsRebuild: boolean; rebuilds: number; lastWakeMs: number;
  askedCtx: AudioContext | null;   // the context playback was last asked for in a tap
  // the AudioContext constructor
  AudioCtx: typeof AudioContext;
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
  throttleUsed?: number; boost?: number; backfires?: number;   // the baked voice (audionew.ts)
  levels?: { engine?: number } | null;
  spec: { id: string; redline: number; idleRpm: number; cyl?: number; wheelR?: number };
  onRim?: boolean[]; wheelOff?: boolean[];   // the metal on the ground (audiorim.ts)
  surface?: { id: string; under?: string };
  t?: { satF?: number; satR?: number; slipSpeedF?: number; slipSpeedR?: number; lockedF?: boolean;
    lockedR?: boolean; vLong?: number; vLat?: number; ax?: number; absWorking?: boolean };
  absPulses?: number;   // the ABS valve's release count (the squeal's bursts, audioroad.ts)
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

/**
 * Where a voice of a group plays into: its group gain, else the master (before the context exists).
 * @param state the audio state
 * @param group the voice's group
 * @param isImpact true for a crash or a tyre burst: it is not ducked by the crash it is
 * @returns the node to connect to
 */
export function outOf(state: LiveAudio, group: GroupId, isImpact = false): AudioNode {
  // (a bed plays through the duck, when there is one; an impact never does)
  if (!isImpact && state.duck && group !== 'menu') return state.duck[group];
  return state.groups ? state.groups[group] : state.masterGain;
}

/**
 * Wakes the context when it is not running: 'suspended' (autoplay, a browser's own pause) or
 * iOS Safari's 'interrupted' (the page was left, a call, the lock screen), which never comes
 * back on its own and which resume() only lifts from a user gesture or once visible again.
 * @param state the audio state
 */
function wakeAudio(state: AudioState, isGesture = false): void {
  const ctx = state.ctx;
  if (!ctx || ctx.state === 'closed') return;
  // (once for each context, also one made in this very tap, which may run at once; and in every
  // tap that finds it stopped: a return, an interruption)
  if (isGesture && (ctx.state !== 'running' || state.askedCtx !== ctx)) {
    state.askedCtx = ctx;
    renewPlayback();
  }
  if (ctx.state === 'running') return;
  // (a page that is hidden stays silent: coming back wakes it; before any tap a context cannot
  // be resumed: the frames do not keep asking)
  if (typeof document !== 'undefined' && document.hidden) return;
  if (!state.hasGesture) return;
  const nowMs = performance.now();
  if (!isGesture && nowMs - state.lastWakeMs < WAKE_EVERY_MS) return;
  state.lastWakeMs = nowMs;
  ctx.resume().catch(() => {});
  if (isGesture) watchWake(state, ctx);
  // (older iOS Safari only unlocks a context that STARTS a sound inside the gesture: a one-frame
  // silent buffer does it and costs nothing elsewhere)
  try {
    const blip = ctx.createBufferSource();
    blip.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    blip.connect(ctx.destination);
    blip.start(0);
  } catch {
    // a context that refuses even this is woken by the next gesture
  }
}

// ms between the frames' own tries to wake the context; ms a context has after a tap to run
// before it is given up on (iOS: resume() after leaving the page can stay 'interrupted')
const WAKE_EVERY_MS = 250, WAKE_GRACE_MS = 300;

/**
 * After a tap's resume(): if the context is still not running a moment later, it is marked to be
 * replaced by a fresh one in the next tap (the known iOS workaround: close it, build again).
 * @param state the audio state
 * @param ctx the context that was asked to run
 */
function watchWake(state: AudioState, ctx: AudioContext): void {
  setTimeout(() => {
    const isStuck = state.ctx === ctx && ctx.state !== 'running' && ctx.state !== 'closed';
    if (isStuck && !(typeof document !== 'undefined' && document.hidden)) state.needsRebuild = true;
  }, WAKE_GRACE_MS);
}

/**
 * The page's audio session (iOS Safari only).
 * @returns the session, or undefined where there is none
 */
function audioSession(): { type: string } | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
}

/**
 * The groups' and the race bus's gains now (tools).
 * @param state the audio state
 * @returns each gain by its group's name
 */
function groupGains(state: AudioState): Record<string, number> {
  const gains: Record<string, number> = {};
  if (state.groups) for (const [group, node] of Object.entries(state.groups)) {
    gains[group] = node.gain.value;
  }
  if (state.raceBus) gains.raceBus = state.raceBus.gain.value;
  return gains;
}

/**
 * The audio's state for the phone report.
 * @param state the audio state
 * @returns the facts (audiogroups.ts AudioFacts)
 */
function phoneFacts(state: AudioState): AudioFacts {
  const ctx = state.ctx, round = (value: number) => Math.round(value * 10) / 10;
  return { state: ctx ? ctx.state : 'none', clockS: ctx ? round(ctx.currentTime) : 0,
    atS: round(performance.now() / 1000), rebuilds: state.rebuilds,
    sessionType: audioSession()?.type ?? null };
}

/**
 * Asks iOS Safari (17+) to treat the game's sound as playback, so the phone's silent switch does
 * not mute it, as a game's sound is not a ringtone. Ignored where the page cannot ask.
 * @param type what to ask for
 */
function askForPlayback(type: 'playback' | 'ambient' = 'playback'): void {
  try {
    const session = audioSession();
    if (session) session.type = type;
  } catch {
    // older browsers: nothing to ask
  }
}

/**
 * Asks for playback again, so that it counts: iOS can lose what was asked while the page was left
 * (its sound process is restarted), and asking for the type already set does nothing. So another
 * type is asked for first, then playback a moment later (WebKit bug 323104). Only for a context
 * that is not running, or was made a moment ago: nobody hears the change.
 */
function renewPlayback(): void {
  askForPlayback('ambient');
  setTimeout(() => askForPlayback(), 0);
}

/**
 * Silences the game when its page is left (another tab or app): the context is suspended, so no
 * voice plays in the background. Nothing else is paused.
 * @param state the audio state
 */
function sleepAudio(state: AudioState): void {
  const ctx = state.ctx;
  if (!ctx || ctx.state === 'closed' || ctx.state === 'suspended') return;
  ctx.suspend().catch(() => {});
}

// the gestures and returns that wake a context that is not running
const WAKE_EVENTS = ['click', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'keydown',
  'pageshow', 'focus'];

/**
 * Wakes the context on any gesture across the document, and on coming back to the page (left for
 * another app or tab, the context is suspended or interrupted). Called before the mix is built,
 * so a step after it that throws cannot leave a context that nothing wakes.
 * @param state the audio state
 */
function armWake(state: AudioState): void {
  if (typeof window === 'undefined') return;
  // a tap or key (the context may be resumed from now on; one that would not run is replaced here,
  // inside the gesture), and a return to the page (only a context that has been allowed before)
  const onGesture = () => {
    state.hasGesture = true;
    if (state.needsRebuild && state.ctx && state.ctx.state !== 'running') rebuildAudio(state);
    wakeAudio(state, true);
  };
  // coming back to the page: a context that is not running (we suspended it when the page was
  // left, or iOS 'interrupted' it) is replaced AT ONCE by a fresh suspended one, built from the
  // parsed samples, so the first tap only has to resume a clean context
  const onReturn = () => {
    if (state.hasGesture && state.ctx && state.ctx.state !== 'running'
      && !(typeof document !== 'undefined' && document.hidden)) {
      rebuildAudio(state);
      state.hasGesture = false;
      return;
    }
    wakeAudio(state);
  };
  // (capture: a button that stops a tap's bubbling must not leave the context asleep)
  for (const evName of WAKE_EVENTS) {
    const isReturn = evName === 'pageshow' || evName === 'focus';
    window.addEventListener(evName, isReturn ? onReturn : onGesture,
      { passive: true, capture: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sleepAudio(state);
    else onReturn();
  });
  window.addEventListener('pagehide', () => sleepAudio(state));
}

/**
 * Builds the context (suspended: nothing sounds until a tap) and every voice's graph. Done during
 * the page's loading (prepareAudio) so the first tap only resumes it.
 * @param state the audio state
 */
function buildAudio(state: AudioState): void {
  try {
    askForPlayback();
    const ctx = state.ctx = new state.AudioCtx();

    // the mix: the master gain (and the limiter before the speakers), the race
    // bus (the menu race plays quieter: setMenuRace), the groups, the duck gains the beds play
    // through under the crash impacts
    const mix = buildMixPath(ctx, state.groupSets, state.muted ? 0 : state.volume,
      raceBusLevel(state));
    state.masterGain = mix.master;
    state.raceBus = mix.raceBus;
    state.groups = mix.groups;
    state.duck = mix.duck;
    // (the controls, pit stop, garage, animal and thunder sounds; they are clicks and impacts,
    // so they play past the duck)
    const live = state as LiveAudio;
    registerSfx(createSfxPlayer(ctx, (group) => outOf(live, group, true)));

    // the road and rain recordings load now (with the page), not on the first frame of the race
    preloadRoad(ctx);
  } catch {
    // AudioContext policy blocked or unsupported
  }
}

/**
 * Prepares the audio before any tap: the context (it stays suspended) and its graph, the banks
 * loading from the parsed samples. A later tap only resumes.
 * @param state the audio state
 */
function prepareAudio(state: AudioState): void {
  if (state.ctx) return;
  armWake(state);
  buildAudio(state);
}

/**
 * Replaces a context that will not run (iOS 'interrupted' after leaving the page, a suspended one
 * that resume() cannot lift): the old one is closed, every module lets go of what it made on it,
 * and a fresh context and graph are built (inside the tap that calls this).
 * @param state the audio state
 */
function rebuildAudio(state: AudioState): void {
  const old = state.ctx;
  state.needsRebuild = false;
  state.rebuilds++;
  state.sirens = null;
  state.ctx = null;
  try {
    if (old && old.state !== 'closed') old.close().catch(() => {});
  } catch {
    // already gone
  }
  resetAudioModules();
  buildAudio(state);
}

/**
 * The first tap's call (and any later one): makes the context if it was not prepared, then
 * wakes it.
 * @param state the audio state
 */
function initAudio(state: AudioState): void {
  state.hasGesture = true;
  if (!state.ctx) {
    armWake(state);
    buildAudio(state);
  }
  wakeAudio(state, true);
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
  if (ctx.state !== 'running') wakeAudio(state);
  if (ctx.state !== 'running' || state.muted || state.volume <= 0.001) return;

  const now = ctx.currentTime;
  const live = state as LiveAudio;   // initAudio made the context and the master gain together
  // the baked engine (every car has a family: enginefamily.ts)
  updateNewSound(live.ctx, outOf(live, 'car'), car, now);
  // the crowd (stadium start, near grandstands and spectators) and the wind above 100 mph
  updateCrowdWind(live.ctx, outOf(live, 'car'), outOf(live, 'world'), car, now);
  // the road: squeal, surface loops, thumps (CAR group), the rain (WORLD group)
  updateRoadSounds(live.ctx, outOf(live, 'car'), car, now);
  // a rim or a stub axle on the ground (YOUR car only)
  updateRimSounds(live.ctx, outOf(live, 'car'), car, now);
  // (the rain has its own two files, loaded first: it does not wait for the road bank)
  updateRainSound(live.ctx, outOf(live, 'world'), WEATHER.rain, now);
}

/**
 * The police sirens per frame (game/sirens.ts): built on the first frame a chase is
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
    // the recording's loop: silent while it loads, and silent if it fails to load
    const loop = sirenLoopOf(ctx);
    if (!loop || loop === 'failed') return;
    // (the siren is a bed too: it ducks under a crash)
    const sirenOut = state.duck ? state.duck.world : state.groups ? state.groups.world : masterGain;
    state.sirens = buildSirens(ctx, sirenOut, loop);
  }
  updateSirenVoices(state.sirens, spots, ctx.currentTime);
}

/**
 * The home sounds per frame (game/homesounds.ts), into the WORLD group.
 * @param state the audio state
 * @param frame the game's word
 */
function updateHomes(state: AudioState, frame: HomeSoundFrame): void {
  const { ctx, masterGain } = state;
  if (!ctx || !masterGain) return;
  updateHomeSounds(ctx, outOf(state as LiveAudio, 'world'), frame, ctx.currentTime);
}

/**
 * The other cars' engines per frame (game/aiengines.ts), into the WORLD group; silent
 * while the master or the WORLD group is muted or at zero.
 * @param state the audio state
 * @param frame you and the cars within hearing
 */
function updateAiEngineVoices(state: AudioState, frame: EngineFrame) {
  const { ctx } = state;
  if (!ctx || ctx.state !== 'running') return;
  const world = state.groupSets.world;
  if (state.muted || state.volume <= 0.001 || world.muted || world.volume <= 0.001) {
    silenceAiEngines(ctx.currentTime);
    return;
  }
  updateAiEngines(ctx, outOf(state as LiveAudio, 'world'), frame, ctx.currentTime);
}

/**
 * The other cars' tyre squeal per frame, into the WORLD group.
 * @param state the audio state
 * @param frame you and the cars within hearing
 */
function updateAiSquealVoices(state: AudioState, frame: EngineFrame) {
  const { ctx } = state;
  if (!ctx || ctx.state !== 'running') return;
  const world = state.groupSets.world;
  if (state.muted || state.volume <= 0.001 || world.muted || world.volume <= 0.001) {
    silenceAiSqueals(ctx.currentTime);
    return;
  }
  updateAiSqueals(ctx, outOf(state as LiveAudio, 'world'), frame, ctx.currentTime);
}

/**
 * The race behind the menu plays quieter: the race bus glides to MENU_RACE_LEVEL, and back to 1
 * for a race (before the context exists, the bus starts at the right level).
 * @param state the audio state
 * @param behindMenu true behind the menu
 */
function setMenuRace(state: AudioState, behindMenu: boolean): void {
  state.menuRace = behindMenu;
  glideRaceBus(state, RACE_GLIDE_S);
}

/**
 * Sends the race bus to where it belongs: 0 while the game is paused (the pause menu: every game
 * voice, the CAR and WORLD groups, falls silent and comes back as it was; the MENU group plays
 * past the bus, so the menu's own sounds still work), else the menu race's level or 1.
 * @param state the audio state
 * @param glideS the glide's time constant, s
 */
function glideRaceBus(state: AudioState, glideS: number): void {
  if (!state.raceBus || !state.ctx) return;
  state.raceBus.gain.setTargetAtTime(raceBusLevel(state), state.ctx.currentTime, glideS);
}

/**
 * The race bus's level: silent in the pause menu and under a loading screen, the menu race's
 * level behind the menu, else full.
 * @param state the audio state
 * @returns the gain, 0..1
 */
function raceBusLevel(state: AudioState): number {
  if (state.isPaused || state.isLoading) return 0;
  return state.menuRace ? MENU_RACE_LEVEL : 1;
}

/**
 * A loading screen comes up or goes: the game falls silent under it and comes back as it fades.
 * @param state the audio state
 * @param isLoading true while the screen is up
 */
function setLoadingQuiet(state: AudioState, isLoading: boolean): void {
  state.isLoading = isLoading;
  glideRaceBus(state, PAUSE_GLIDE_S);
}

/**
 * The pause menu opens or closes: every game sound falls silent and returns (see glideRaceBus).
 * @param state the audio state
 * @param isPaused true while the pause menu is open
 */
function setPaused(state: AudioState, isPaused: boolean): void {
  state.isPaused = isPaused;
  glideRaceBus(state, PAUSE_GLIDE_S);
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
 * Ducks the beds for this frame's crashes that are heard as a crash: your own at full depth, an
 * other car's by its nearness; a tyre knock, a part, a layer alone do not duck.
 * @param duck the duck gains
 * @param ctx the audio context
 * @param events this frame's impacts
 */
function duckForCrashes(duck: DuckNodes, ctx: AudioContext, events: CrashEvent[]): void {
  for (const event of events) {
    if (event.isKnock || event.part || event.layer || event.trimDb) continue;
    duckBeds(duck, ctx, event.size, event.isOwn ? 1 : crashNearness(event.distanceM));
  }
}

/**
 * The crash sounds per frame (game/crashsounds.ts): yours into the CAR group, others'
 * into the WORLD group.
 * @param state the audio state
 * @param events this frame's impacts
 * @param scrapes the cars sliding on a hard thing
 * @param frameS the frame's length, s
 */
function updateCrashes(state: AudioState, events: CrashEvent[], scrapes: ScrapeEvent[],
  frameS: number): void {
  const { ctx, masterGain } = state;
  if (!ctx || !masterGain || ctx.state !== 'running' || state.muted) {
    const why = state.muted ? 'muted' : 'suspended';
    for (const event of events) reportEvent(event, event.size, why);
    return;
  }
  const live = state as LiveAudio;
  // (the impacts and the scrapes play past the duck; each impact ducks the beds)
  const own = outOf(live, 'car', true), world = outOf(live, 'world', true);
  playCrashes(ctx, own, world, events);
  updateScrapes(ctx, own, world, scrapes, frameS);
  if (live.duck) duckForCrashes(live.duck, ctx, events);
}

/**
 * The tyre and liquid sounds per frame (game/liquidsounds.ts): yours into the CAR group, others'
 * into the WORLD group.
 * @param state the audio state
 * @param events this frame's moments
 * @param leaks the leaks running
 * @param frameS the frame's length, s
 */
function updateLiquids(state: AudioState, events: LiquidEvent[], leaks: LeakEvent[],
  frameS: number): void {
  const { ctx, masterGain } = state;
  if (!ctx || !masterGain || ctx.state !== 'running' || state.muted) {
    for (const event of events) {
      noteReportSound('liquid', event.kind, 0, state.muted ? 'muted' : 'suspended');
    }
    return;
  }
  const live = state as LiveAudio;
  playLiquid(ctx, outOf(live, 'car', true), outOf(live, 'world', true), events);
  updateLeaks(ctx, outOf(live, 'car'), outOf(live, 'world'), leaks, frameS);
}

/**
 * Stops what the old race still plays (a RESTART): the crash, bits, scrape, leak and
 * liquid voices, the other cars' engines and squeals, the sirens. The sfx one-shots and the fuel
 * flow are stopped by the game (audiosfx.ts stopSfx). The beds and your own engine stay.
 * @param state the audio state
 * @param fadeS the fade's length, s
 */
function flushRace(state: AudioState, fadeS: number): void {
  const { ctx } = state;
  if (!ctx) return;
  flushCrashVoices(fadeS);
  flushLiquids(fadeS);
  flushAiEngines(ctx.currentTime);
  silenceAiSqueals(ctx.currentTime, fadeS);
  if (state.sirens) silenceSirens(state.sirens, ctx.currentTime);
}

/**
 * The sound API with no sound (no Web Audio, or sound turned off): every call does nothing.
 * @returns the silent API
 */
function silentAudio() {
  return {
    init: () => {},
    prepare: () => {},
    get rebuilds() { return 0; },
    setMenuRace: () => {},
    setPaused: () => {},
    setLoadingQuiet: () => {},
    update: () => {},
    sirens: () => {},
    homeSounds: () => {},
    aiEngines: () => {},
    aiSqueals: () => {},
    flushRace: () => {},
    get aiEngineLevels() { return null; },
    crashes: () => {},
    liquids: () => {},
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
  if (!AudioCtx || !enabled) return silentAudio();

  const state = {
    ctx: null,
    masterGain: null,
    groups: null,
    raceBus: null,
    menuRace: false, isPaused: false, isLoading: false,
    groupSets: loadGroupSettings(),
    // remembered between sessions (the pause menu's SOUND slider / MUTE)
    volume: Math.max(0, Math.min(1, +load('rac3r.vol', 0.5) || 0)),
    muted: load('rac3r.mute', '0') === '1',
    sirens: null,
    duck: null,
    hasGesture: false, needsRebuild: false, rebuilds: 0, lastWakeMs: 0, askedCtx: null, AudioCtx,
  } as unknown as AudioState;   // the voices are built by initAudio

  const api = {
    init: () => initAudio(state),
    // before any tap: the context (suspended) and its graph, so the first tap only resumes
    prepare: () => prepareAudio(state),
    get rebuilds() { return state.rebuilds; },
    get phoneFacts() { return phoneFacts(state); },
    // the race behind the menu plays at MENU_RACE_LEVEL (a short glide: no click in or out)
    setMenuRace: (behindMenu: boolean) => setMenuRace(state, behindMenu),
    // the pause menu, a loading screen: the game goes quiet, not the menu's sounds
    setPaused: (isPaused: boolean) => setPaused(state, isPaused),
    get isPaused() { return state.isPaused; },
    setLoadingQuiet: (isLoading: boolean) => setLoadingQuiet(state, isLoading),
    update: (car: AudioCar) => updateAudio(state, car),
    sirens: (spots: SirenSpot[]) => updateSirens(state, spots),
    // the home sounds (game/homesounds.ts), and what they are doing (tools)
    homeSounds: (frame: HomeSoundFrame) => updateHomes(state, frame),
    get homeSoundDebug() { return homeSoundDebug(); },
    tapHomeSounds: (isOn: boolean) => tapHomeSounds(isOn),
    get homeTapLevel() { return homeTapLevel(); },
    // the other cars' engines (game/aiengines.ts), and what they are doing (tools)
    aiEngines: (frame: EngineFrame) => updateAiEngineVoices(state, frame),
    aiSqueals: (frame: EngineFrame) => updateAiSquealVoices(state, frame),
    flushRace: (fadeS: number) => flushRace(state, fadeS),
    get aiSquealLevels() { return aiSquealDebug(); },
    get aiEngineLevels() { return aiEngineDebug(); },
    crashes: (list: CrashEvent[], scrapes: ScrapeEvent[], dt: number) =>
      updateCrashes(state, list, scrapes, dt),
    liquids: (events: LiquidEvent[], leaks: LeakEvent[], dt: number) =>
      updateLiquids(state, events, leaks, dt),
    get liquidDebug() { return { log: LIQUID_LOG, leaks: LEAK_LEVELS }; },
    get crashDebug() { return { crashes: CRASH_LOG, scrapes: SCRAPE_LOG }; },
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
    // (tools) the road voices' levels and thump counts
    get roadLevels() { return roadDebug(); },
    get rimLevels() { return rimDebug(); },
    get newSound() { return newSoundDebug(); },
    // the group gains (tools)
    get groupGains() { return groupGains(state); },
    get masterGainNow() { return state.masterGain ? state.masterGain.gain.value : -1; },
  };
  registerSoundApi(api);
  return api;
}
