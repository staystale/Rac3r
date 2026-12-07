// audioworst.ts - THE WORST MOMENTS THROUGH THE REAL MASTER (final sound pass, owner 12-06:
// "Check volume levels and stuff. Clipping."): five scenes where the most sound plays at once, each
// rendered offline at 44.1 kHz through the game's own mix path (audiogroups.ts buildMixPath: the
// groups, the duck, the race bus, the master gain and, with the limiter on, the limiter), with the
// game's own voices, and ?moresounds on. A render's samples are NOT clipped (an offline context
// keeps values over 1), so its peak is the true level the speakers are asked for. Measured by
// tools/soundmaster.mjs. Page only (?soundtest=1).
import { createSampleVoice, fetchManifest, grabSound, loadBank, toneOfCar }
  from './audiosamples.ts';
import { buildMixPath, duckBeds } from './audiogroups.ts';
import type { GroupSettings, MixPath } from './audiogroups.ts';
import { loadCrashBank, loadLayerKeys, playCrashes, updateScrapes } from './audiocrash.ts';
import type { CrashEvent, ScrapeEvent } from './audiocrash.ts';
import { updateAiEngines } from './audioaiengines.ts';
import type { EngineCandidate, EngineCar } from './audioaiengines.ts';
import { buildSirens, updateSirenVoices } from './audiosiren.ts';
import { setCrowdScene, updateCrowdWind } from './audiocrowdwind.ts';
import { updateRainSound, updateRoadSounds } from './audioroad.ts';
import { FUEL_GAIN_DB, loadSfxBank, playSfxOn } from './audiosfx.ts';
import type { SfxBank } from './audiosfx.ts';
import { SOUND_BASE, bankOf } from './audionew.ts';
import { familyOfCar, variantFor } from './enginefamily.ts';
import { onClock, roadCar, sleep, until } from './audiolevels.ts';

const RATE = 44100, STEP_S = 1 / 60, SECONDS = 14;
const SETS: GroupSettings = { car: { volume: 1, muted: false }, world: { volume: 1, muted: false },
  menu: { volume: 1, muted: false } };

/** What a scene gets to play with. */
interface Scene {
  ctx: OfflineAudioContext; live: AudioContext; mix: MixPath; sfxBank: SfxBank;
}

/**
 * Starts your engine as a bed (pre-scheduled, a stop is not needed for the scene).
 * @param scene the scene
 * @param famId the family
 * @param share 0 idle .. 1 redline
 * @param throttle 0..1
 * @param boost 0..1
 */
async function engineBed(scene: Scene, famId: string, share: number, throttle: number,
  boost: number): Promise<void> {
  const { ctx, mix } = scene;
  const bank = await loadBank(ctx, await fetchManifest(SOUND_BASE), famId, 'M', SOUND_BASE);
  const voice = createSampleVoice(ctx, mix.duck.car, bank, toneOfCar(famId + 'M', 2));
  const idle = bank.points[0], top = bank.points[bank.points.length - 1];
  for (let time = 0; time < SECONDS; time += STEP_S) {
    voice.update({ rpm: idle + (top - idle) * share, throttle, boost, gear: 3 }, time);
  }
}

/**
 * The weather and the road under a fast car: heavy rain, the wind at its fullest, gravel.
 * @param scene the scene
 */
async function weatherBed(scene: Scene): Promise<void> {
  const { ctx, live, mix } = scene, car = roadCar(35, 'gravel', { satF: 1, satR: 1 });
  await until(() => updateRoadSounds(live, mix.duck.car, car, 0));
  await sleep(1500);
  let isReady = false;
  for (let tries = 0; tries < 100 && !isReady; tries++) {
    setCrowdScene({ stadium: 0, crowdM: Infinity });
    updateCrowdWind(ctx, mix.duck.car, mix.duck.world, { vx: 0, vy: 0 }, 0);
    isReady = (await import('./audiocrowdwind.ts')).crowdWindDebug().loaded;
    if (!isReady) await sleep(50);
  }
  setCrowdScene({ stadium: 0, crowdM: Infinity });
  for (let time = 0; time < SECONDS; time += STEP_S) {
    updateRoadSounds(live, mix.duck.car, car, time);
    updateRainSound(live, mix.duck.world, 1, time);
    updateCrowdWind(ctx, mix.duck.car, mix.duck.world, { vx: 70, vy: 0 }, time);
  }
}

/** One crash event at a time (an impact: past the duck; it ducks the beds). */
function crashAt(scene: Scene, when: number, events: CrashEvent[]): void {
  const { ctx, mix } = scene;
  ctx.suspend(when).then(() => {
    playCrashes(ctx, mix.groups.car, mix.groups.world, events);
    for (const event of events) {
      if (!event.part && !event.layer) {
        duckBeds(mix.duck, ctx, event.size, event.isOwn ? 1 : 0.5);
      }
    }
    return ctx.resume();
  }).catch(() => {});
}

const HEAVY: CrashEvent = { size: 15, kind: 'car', isWheelHit: false, isOwn: true, distanceM: 0 };
const GLASS: CrashEvent = { size: 12, kind: null, isWheelHit: false, layer: 'glass', isOwn: true,
  distanceM: 0 };
const part = (kind: string): CrashEvent => ({ size: 0, kind, isWheelHit: false, isOwn: false,
  distanceM: 3, part: { kind, why: 'off', closing: 0 } });

/** A heavy own crash with the glass, parts and bits, at full throttle in heavy rain, thunder. */
async function crashWorst(scene: Scene): Promise<void> {
  await engineBed(scene, 'v8', 0.85, 1, 1);
  await weatherBed(scene);
  await loadCrashBank(scene.ctx);
  await loadLayerKeys(scene.ctx, ['glass-2']);
  playSfxOn(scene.ctx, scene.mix.groups.world, scene.sfxBank, 'thunder', {}, 3.5);
  crashAt(scene, 4, [HEAVY, GLASS, part('bumper'), part('mirror')]);
}

/** A 20-car grid at the start: six AI engine voices, yours, the countdown and the GO. */
async function gridStart(scene: Scene): Promise<void> {
  const { live, mix, ctx } = scene;
  await engineBed(scene, 'v8', 0.9, 1, 0);
  const cars: EngineCandidate[] = [];
  for (let slot = 0; slot < 20; slot++) {
    const car: EngineCar = { x: 6 + (slot >> 1) * 3, y: (slot % 2 ? 3 : -3), vx: 0, vy: 0,
      rpm: 6200, gear: 1, throttleUsed: 1, spec: { id: 'levelcar', cyl: 8, gears: [3, 2, 1.5],
        finalDrive: 3.5, wheelR: 0.3, downshiftRpm: 2500, idleRpm: 900, redline: 7000 } };
    cars.push({ car, parked: false, isReal: true, distM: Math.hypot(car.x, car.y) });
  }
  const family = familyOfCar('levelcar', 8);
  await until(() => !!bankOf(live, family, variantFor(family, undefined)));
  const frame = { listener: { x: 0, y: 0, vx: 0, vy: 0 }, cars, count: cars.length };
  onClock(ctx, (time) => updateAiEngines(live, mix.duck.world, frame, time), SECONDS);
  for (const when of [1, 2, 3]) {
    playSfxOn(ctx, mix.groups.car, scene.sfxBank, 'countdown-beep', {}, when);
  }
  playSfxOn(ctx, mix.groups.car, scene.sfxBank, 'countdown-go', {}, 4);
}

/** The finish: the flag's whooshes, the stadium cheer, and a crash, over a full-throttle car. */
async function finishWorst(scene: Scene): Promise<void> {
  const { ctx, live, mix } = scene;
  await engineBed(scene, 'v8', 0.85, 1, 0);
  await loadCrashBank(ctx);
  await until(() => updateRoadSounds(live, mix.duck.car, roadCar(0, 'tarmac'), 0));
  let isReady = false;
  for (let tries = 0; tries < 100 && !isReady; tries++) {
    setCrowdScene({ stadium: 1, crowdM: 5 });
    updateCrowdWind(ctx, mix.duck.car, mix.duck.world, { vx: 60, vy: 0 }, 0);
    isReady = (await import('./audiocrowdwind.ts')).crowdWindDebug().loaded;
    if (!isReady) await sleep(50);
  }
  for (let time = 0; time < SECONDS; time += STEP_S) {
    updateCrowdWind(ctx, mix.duck.car, mix.duck.world, { vx: 60, vy: 0 }, time);
  }
  playSfxOn(ctx, mix.groups.car, scene.sfxBank, 'flag', {}, 4);
  playSfxOn(ctx, mix.groups.world, scene.sfxBank, 'cheer', { variant: 2 }, 4.2);
  crashAt(scene, 4.5, [HEAVY]);
}

/** A police chase: the siren, a crash and a scrape. */
async function policeChase(scene: Scene): Promise<void> {
  const { ctx, mix } = scene;
  await engineBed(scene, 'v8', 0.85, 1, 0);
  await loadCrashBank(ctx);
  const manifest = await fetchManifest(SOUND_BASE);
  const voices = buildSirens(ctx, mix.duck.world,
    await grabSound(ctx, SOUND_BASE, manifest.siren.file));
  for (let time = 0; time < SECONDS; time += STEP_S) {
    updateSirenVoices(voices, [{ isOn: true, dx: 6, dy: 2 }, { isOn: true, dx: 14, dy: -3 }],
      time);
  }
  crashAt(scene, 5, [{ ...HEAVY, size: 9, kind: 'wall' }]);
  crashAt(scene, 8, [HEAVY]);
  const scrapes: ScrapeEvent[] = [{ key: {}, speed: 30, isOwn: true, distanceM: 0 }];
  onClock(ctx, (time) => {
    if (time > 5.2 && time < 9) updateScrapes(ctx, mix.groups.car, mix.groups.world, scrapes, 0.02);
    else updateScrapes(ctx, mix.groups.car, mix.groups.world, [], 0.02);
  }, SECONDS);
}

/** A pit stop: the jack, two wheel guns overlapping, the fuel flowing, the repair. */
async function pitStop(scene: Scene): Promise<void> {
  const { ctx, mix } = scene;
  await engineBed(scene, 'i4', 0, 0, 0);
  const play = (when: number, event: string): void =>
    playSfxOn(ctx, mix.groups.car, scene.sfxBank, event, {}, when);
  play(1, 'jack');
  play(2, 'wheelgun');
  play(2.5, 'wheelgun');
  play(4, 'repair');
  play(8, 'jack');
  const source = ctx.createBufferSource(), level = ctx.createGain();
  source.buffer = scene.sfxBank.get('fuel') ?? null;
  level.gain.value = 10 ** (FUEL_GAIN_DB / 20);
  source.connect(level);
  level.connect(mix.groups.car);
  source.start(1.5);
}

/** An ordinary moment: the i4 at cruise on tarmac (what a limiter does to everyday loudness). */
async function everyday(scene: Scene): Promise<void> {
  const { ctx, live, mix } = scene, car = roadCar(25, 'tarmac');
  await engineBed(scene, 'i4', 0.3, 0.25, 0);
  await until(() => updateRoadSounds(live, mix.duck.car, car, 0));
  for (let time = 0; time < SECONDS; time += STEP_S) {
    updateRoadSounds(live, mix.duck.car, car, time);
  }
  await loadCrashBank(ctx);
}

const SCENES: Record<string, (scene: Scene) => Promise<void>> = { crash: crashWorst,
  grid: gridStart, finish: finishWorst, police: policeChase, pit: pitStop, everyday };

/** What a render measured. */
export interface MasterStats {
  scene: string; masterLevel: number; isLimited: boolean; seconds: number;
  /** the biggest sample, dBFS */
  peakDb: number;
  /** the biggest between the samples (4 x oversampled), dBFS */
  truePeakDb: number;
  /** samples over 1.0 (a clip), how many separate stretches of them, the share of the time */
  over: number; runs: number; overShare: number;
}

/**
 * The true peak by 4 x oversampling (a windowed sinc over 8 samples either side).
 * @param samples the signal
 * @returns the biggest absolute value found
 */
function truePeakOf(samples: Float32Array): number {
  const taps = 8, phases = [0.25, 0.5, 0.75];
  const kernels = phases.map((frac) => Array.from({ length: taps * 2 }, (_unused, idx) => {
    const dist = idx - taps + 1 - frac;
    const sinc = Math.abs(dist) < 1e-9 ? 1 : Math.sin(Math.PI * dist) / (Math.PI * dist);
    return sinc * (0.5 + 0.5 * Math.cos(Math.PI * dist / taps));
  }));
  let top = 0;
  for (let i = taps; i < samples.length - taps; i++) {
    top = Math.max(top, Math.abs(samples[i]));
    if (Math.abs(samples[i]) < 0.35 && Math.abs(samples[i + 1]) < 0.35) continue;
    for (const kernel of kernels) {
      let sum = 0;
      for (let tap = 0; tap < taps * 2; tap++) sum += samples[i - taps + 1 + tap] * kernel[tap];
      top = Math.max(top, Math.abs(sum));
    }
  }
  return top;
}

/**
 * Measures a render.
 * @param samples the render
 * @param scene its name
 * @param masterLevel the master gain it was rendered at
 * @param isLimited whether the limiter was in
 * @returns the numbers
 */
function measure(samples: Float32Array, scene: string, masterLevel: number,
  isLimited: boolean): MasterStats {
  let peak = 0, over = 0, runs = 0, inRun = false;
  for (const val of samples) {
    peak = Math.max(peak, Math.abs(val));
    const isOver = Math.abs(val) > 1;
    if (isOver) over++;
    if (isOver && !inRun) runs++;
    inRun = isOver;
  }
  const toDb = (val: number): number => 20 * Math.log10(Math.max(1e-6, val));
  return { scene, masterLevel, isLimited, seconds: samples.length / RATE, peakDb: toDb(peak),
    truePeakDb: toDb(truePeakOf(samples)), over, runs, overShare: over / samples.length };
}

/**
 * Renders one worst moment through the real mix path.
 * @param name crash, grid, finish, police or pit
 * @param masterLevel the master gain (0.5 is the game's default volume, 1 the loudest)
 * @param isLimited true to put the limiter (?limiter=1) in
 * @returns the numbers and the samples
 */
async function renderWorst(name: string, masterLevel: number, isLimited: boolean):
Promise<{ stats: MasterStats; samples: number[] }> {
  const ctx = new OfflineAudioContext(1, RATE * SECONDS, RATE);
  const mix = buildMixPath(ctx, SETS, masterLevel, 1, isLimited);
  const scene: Scene = { ctx, live: ctx as unknown as AudioContext, mix,
    sfxBank: await loadSfxBank(ctx) };
  await SCENES[name](scene);
  const done = (await ctx.startRendering()).getChannelData(0);
  return { stats: measure(done, name, masterLevel, isLimited), samples: Array.from(done) };
}

/** Puts the worst-moment renders on the page for tools/soundmaster.mjs. */
export function installWorst(): void {
  const win = window as unknown as Record<string, unknown>;
  win.__worstList = () => Object.keys(SCENES);
  win.__worstRun = (name: string, masterLevel: number, isLimited: boolean, wantSamples: boolean) =>
    renderWorst(name, masterLevel, isLimited).then((out) =>
      ({ stats: out.stats, samples: wantSamples ? out.samples : [] }));
}
