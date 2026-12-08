// audiolevels.ts - THE LEVEL RENDERS (sound polish pass, owner 12-06): every sound the game plays,
// rendered offline through the game's OWN playback code (the engine voice, the road, rain, wind
// and crowd voices, the siren, the crash, part, tyre and liquid sounds, the rim voices, the other
// cars' engines) into one mono buffer a case, so tools/soundlevels.mjs can measure each as it is
// heard. The groups and the race bus are at 1 by default, so the destination is what the player
// hears at full volume. A LOOP's case is on from ON_S to OFF_S (silence either side), so the same
// render shows its start and stop for the click check. Page only: ?soundtest=1 (installLevels).
import { createSampleVoice, fetchManifest, grabSound, loadBank, toneOfCar }
  from './audiosamples.ts';
import type { ShotKind } from './audiosamples.ts';
import { buildSirens, updateSirenVoices } from './audiosiren.ts';
import { crashNearness, loadCrashBank, playCrashes, scatterBits } from './audiocrash.ts';
import { buildDuck, buildGroups, duckBeds } from './audiogroups.ts';
import type { CrashEvent } from './audiocrash.ts';
import { CRASH_BITS } from './crashtable.ts';
import { updateRoadSounds, updateRainSound, surfaceVoiceCount } from './audioroad.ts';
import type { RoadCar } from './audioroad.ts';
import { setCrowdScene, updateCrowdWind } from './audiocrowdwind.ts';
import { createRimVoices, loadRimBank } from './audiorim.ts';
import type { RimCar } from './audiorim.ts';
import { LIQUID_LOG, liquidReady, playLiquid, updateLeaks } from './audioliquid.ts';
import { updateAiEngines } from './audioaiengines.ts';
import { familyOfCar, variantFor } from './enginefamily.ts';
import type { EngineCandidate, EngineCar } from './audioaiengines.ts';
import { SOUND_BASE, bankOf } from './audionew.ts';
import { renderScripted } from './audiosoundtest.ts';
import { FUEL_GAIN_DB, SFX_DEFS, loadSfxBank, playSfxOn } from './audiosfx.ts';
import type { CrashRow, ScrapeRow } from './audiosoundtest.ts';

/** When a loop case turns on and off, s, and how long it renders. */
export const LEVEL_ON_S = 0.5, LEVEL_OFF_S = 2.5, LEVEL_SECONDS = 3.6;
/** One case: its name, its group and how it is measured (a loop's on and off times). */
export interface LevelCase {
  name: string; group: string; isLoop: boolean; run: () => Promise<number[]>;
}

const STEP_S = 1 / 60;
export const sleep = (millis: number) => new Promise<void>((done) => setTimeout(done, millis));

/**
 * Makes an offline context and renders it.
 * @param seconds the length
 * @param build sets the sound up on the context (may be async), the context's rate is the bank's
 * @returns the mono samples
 */
async function render(seconds: number,
  build: (ctx: OfflineAudioContext) => Promise<void> | void): Promise<number[]> {
  const rate = (await fetchManifest(SOUND_BASE)).sampleRate;
  const ctx = new OfflineAudioContext(1, Math.round(seconds * rate), rate);
  await build(ctx);
  return Array.from((await ctx.startRendering()).getChannelData(0));
}

/**
 * Calls a function at every frame of a loop case, with whether the case is on.
 * @param each what to do at a frame
 */
function frames(each: (time: number, isOn: boolean) => void): void {
  for (let time = 0; time < LEVEL_SECONDS; time += STEP_S) {
    each(time, time >= LEVEL_ON_S && time < LEVEL_OFF_S);
  }
}

/**
 * An engine case: the voice held at a share of its rpm range, as the game's voice plays it.
 * @param famId the family
 * @param share 0 idle .. 1 redline
 * @param throttle the throttle
 * @param boost the turbo boost
 * @returns the case
 */
function engineCase(famId: string, share: number, throttle: number, boost: number,
  label: string): LevelCase {
  return { name: `engine ${famId} ${label}`, group: 'engine', isLoop: true, run: () =>
    render(LEVEL_SECONDS, async (ctx) => {
      const manifest = await fetchManifest(SOUND_BASE);
      const bank = await loadBank(ctx, manifest, famId, 'M', SOUND_BASE);
      const voice = createSampleVoice(ctx, ctx.destination, bank, toneOfCar(famId + 'M', 2));
      const idle = bank.points[0], top = bank.points[bank.points.length - 1];
      frames((time, isOn) => {
        // (nothing updates a stopped voice, as in the game)
        if (time >= LEVEL_OFF_S) return;
        voice.update({ rpm: isOn ? idle + (top - idle) * share : idle,
          throttle: isOn ? throttle : 0, boost: isOn ? boost : 0, gear: famId === 'ev' ? 1 : 3 },
        time);
      });
      // (the voice's stop, scheduled on the audio clock)
      ctx.suspend(LEVEL_OFF_S).then(() => { voice.stop(); return ctx.resume(); }).catch(() => {});
    }) };
}

/**
 * A one-shot of the engine voice (gear, blow-off, pops).
 * @param famId the family
 * @param kind the one-shot
 * @returns the case
 */
function shotCase(famId: string, kind: ShotKind): LevelCase {
  return { name: `${kind} (${famId})`, group: 'engine shots', isLoop: false, run: () =>
    render(3, async (ctx) => {
      const bank = await loadBank(ctx, await fetchManifest(SOUND_BASE), famId, 'M', SOUND_BASE);
      createSampleVoice(ctx, ctx.destination, bank, toneOfCar(famId + 'M', 2))
        .oneShot(kind, 0.3);
    }) };
}

/**
 * Waits until a function says yes (a bank that loads in the background).
 * @param test the question
 */
export async function until(test: () => boolean): Promise<void> {
  for (let tries = 0; tries < 100 && !test(); tries++) await sleep(50);
}

/**
 * Calls a function at every few audio blocks ON THE AUDIO CLOCK (a suspend each), for the voices
 * that read the clock or free their nodes on a real-time timer.
 * @param ctx the offline context
 * @param each what to do at a time, with whether the case is on
 * @param seconds how long the render is, s
 */
export function onClock(ctx: OfflineAudioContext, each: (time: number, isOn: boolean) => void,
  seconds: number = LEVEL_SECONDS): void {
  const stepS = 4 * 128 / ctx.sampleRate;
  for (let time = stepS; time < seconds - stepS; time += stepS) {
    ctx.suspend(time).then(() => {
      each(ctx.currentTime, time >= LEVEL_ON_S && time < LEVEL_OFF_S);
      return ctx.resume();
    }).catch(() => {});
  }
}

/** A road car at a speed, with telemetry. */
export function roadCar(speed: number, ground: string, tele: RoadCar['t'] = {}, yaw = 0): RoadCar {
  return { vx: speed, vy: 0, yawRate: yaw, surface: { id: ground }, t: tele };
}

/**
 * A road case: the road voices (squeal, loops, bumps) for a car state, on and off.
 * @param name its name
 * @param car the car while on (the car while off is the same, stopped)
 * @param isGround a ground loop (the varied ones: they wait for their files, read the audio clock)
 * @returns the case
 */
function roadCase(name: string, car: RoadCar, isGround = false, group = 'road'): LevelCase {
  return { name, group, isLoop: true, run: () => render(LEVEL_SECONDS, async (ctx) => {
    const live = ctx as unknown as AudioContext;
    if (isGround) {
      // (the ground loops are the varied ones: made once every road file is in, so a throwaway
      // context waits for them first; they read the audio clock, so the frames run on it)
      const spare = new OfflineAudioContext(1, 128, ctx.sampleRate) as unknown as AudioContext;
      await until(() => updateRoadSounds(spare, spare.destination, car, 0)
        && surfaceVoiceCount() > 0);
    }
    await until(() => updateRoadSounds(live, ctx.destination, car, 0));
    const step = (time: number, isOn: boolean) => updateRoadSounds(live, ctx.destination,
      isOn ? car : { ...car, vx: 0, t: {}, yawRate: 0 }, time);
    if (isGround) onClock(ctx, step);
    else frames(step);
  }) };
}

/** ABS cycling: the brake squeal in bursts at the valve's pulse rate, 12 a second. */
function absCase(): LevelCase {
  return { name: 'road squeal ABS bursts (12 pulses/s)', group: 'road', isLoop: true, run: () =>
    render(LEVEL_SECONDS, async (ctx) => {
      const live = ctx as unknown as AudioContext;
      const still = roadCar(25, 'tarmac', { vLong: 25 });
      await until(() => updateRoadSounds(live, ctx.destination, still, 0));
      frames((time, isOn) => {
        const car = roadCar(isOn ? 25 : 0, 'tarmac', { vLong: 25, ax: -9, absWorking: isOn });
        car.absPulses = isOn ? Math.floor(time * 12) : 0;
        updateRoadSounds(live, ctx.destination, car, time);
      });
    }) };
}

/** The kerb: thumps while the car runs along it (one-shots, so on for the whole case). */
function kerbCase(): LevelCase {
  return { name: 'road kerb thumps (90 km/h)', group: 'road', isLoop: false, run: () =>
    render(3, async (ctx) => {
      const live = ctx as unknown as AudioContext, car = roadCar(25, 'kerb');
      await until(() => updateRoadSounds(live, ctx.destination, car, 0));
      for (let time = 0; time < 3; time += STEP_S) {
        updateRoadSounds(live, ctx.destination, time < 0.3 ? roadCar(0, 'kerb') : car, time);
      }
    }) };
}

/** A rain case. */
function rainCase(name: string, intensity: number): LevelCase {
  return { name, group: 'weather', isLoop: true, run: () => render(LEVEL_SECONDS, async (ctx) => {
    const live = ctx as unknown as AudioContext, still = roadCar(0, 'tarmac');
    await until(() => updateRoadSounds(live, ctx.destination, still, 0));
    frames((time, isOn) => updateRainSound(live, ctx.destination, isOn ? intensity : 0, time));
  }) };
}

/** A wind or crowd case. */
function windCrowdCase(name: string, speed: number, stadium: number, crowdM: number): LevelCase {
  return { name, group: 'weather', isLoop: true, run: () => render(LEVEL_SECONDS, async (ctx) => {
    let isReady = false;
    for (let tries = 0; tries < 100 && !isReady; tries++) {
      setCrowdScene({ stadium: 0, crowdM: Infinity });
      updateCrowdWind(ctx, ctx.destination, ctx.destination, { vx: 0, vy: 0 }, 0);
      isReady = (await import('./audiocrowdwind.ts')).crowdWindDebug().loaded;
      if (!isReady) await sleep(50);
    }
    frames((time, isOn) => {
      setCrowdScene({ stadium: isOn ? stadium : 0, crowdM: isOn ? crowdM : Infinity });
      updateCrowdWind(ctx, ctx.destination, ctx.destination, { vx: isOn ? speed : 0, vy: 0 }, time);
    });
  }) };
}

/** The siren, a police car beside you. */
function sirenCase(): LevelCase {
  return { name: 'siren near (10 m)', group: 'weather', isLoop: true, run: () =>
    render(LEVEL_SECONDS, async (ctx) => {
      const manifest = await fetchManifest(SOUND_BASE);
      const voices = buildSirens(ctx, ctx.destination,
        await grabSound(ctx, SOUND_BASE, manifest.siren.file));
      frames((time, isOn) => updateSirenVoices(voices, [{ isOn, dx: 10, dy: 0 }], time));
    }) };
}

/** A crash script case: one thing at 0.5 s, its tail through 5 s. */
function crashCase(name: string, rows: CrashRow[], scrapes: ScrapeRow[] = [],
  keys: string[] = [], isLoop = false): LevelCase {
  return { name, group: name.split(' ')[0], isLoop,
    run: () => renderScripted(rows, scrapes, 5, keys) };
}

const LAYER_KEYS = ['rail-a', 'rail-b', 'rail-c', 'pole-2', 'pole-4', 'smash-1', 'smash-3',
  'wood-2', 'wood-4', 'glass-2', 'roll-1', 'car-2', 'rock-heavy', 'rock-light', 'bush-1', 'bush-2',
  'bush-4', 'leaves', 'plywood'];
// the material each layer recording plays by in the table (the others by the kind they sound for)
const LAYER_MATERIAL: Record<string, string> = { 'glass-2': 'glass', 'roll-1': 'roll',
  'rock-heavy': 'rockheavy', 'rock-light': 'rocklight', 'bush-1': 'bush', 'bush-2': 'bush',
  'bush-4': 'bush', 'smash-1': 'smash', 'smash-3': 'smash',
  // (leaves and plywood by the fence's: no companion or rare extra plays beside them)
  leaves: 'fence', plywood: 'fence' };
const PART = (kind: string, why: 'off' | 'hit' | 'over', closing = 0) => ({ kind, why, closing });

/** The bits falling (scatterBits), alone. */
function bitsCase(): LevelCase {
  return { name: 'bits falling (default pick)', group: 'bits', isLoop: false, run: () =>
    render(5, async (ctx) => {
      await loadCrashBank(ctx);
      scatterBits(ctx, ctx.destination, 1, CRASH_BITS.key);
    }) };
}

/** A tyre or liquid one-shot. */
function liquidCase(kind: 'blowout' | 'puncture' | 'slowpunct' | 'oilspill' | 'burst'):
LevelCase {
  return { name: `liquid ${kind}`, group: 'liquid', isLoop: false, run: () =>
    render(4, async (ctx) => {
      const one = [{ kind, isOwn: true, distanceM: 0 }];
      playLiquid(ctx, ctx.destination, ctx.destination, []);
      await until(liquidReady);
      LIQUID_LOG.length = 0;
      playLiquid(ctx, ctx.destination, ctx.destination, one);
    }) };
}

/** A leak loop (tyre air or liquid). */
function leakCase(isTyre: boolean): LevelCase {
  return { name: `liquid ${isTyre ? 'tyre leak' : 'fluid leak'} loop`, group: 'liquid',
    isLoop: true, run: () => render(LEVEL_SECONDS, async (ctx) => {
      playLiquid(ctx, ctx.destination, ctx.destination, []);
      await until(liquidReady);
      const key = {};
      onClock(ctx, (time, isOn) => updateLeaks(ctx, ctx.destination, ctx.destination, isOn
        ? [{ key, isTyre, level: 1, isOwn: true, distanceM: 0 }] : [], 4 * 128 / ctx.sampleRate));
    }) };
}

/** The rim and axle voices. */
function rimCase(name: string, wear: Partial<RimCar>, ground = 'tarmac'): LevelCase {
  return { name, group: 'rim', isLoop: true, run: () => render(LEVEL_SECONDS, async (ctx) => {
    const voices = createRimVoices(ctx, ctx.destination, await loadRimBank(ctx));
    const base: RimCar = { vx: 0, vy: 0, surface: { id: ground }, t: {},
      onRim: [false, false, false, false], wheelOff: [false, false, false, false] };
    frames((time, isOn) => voices.update(isOn ? { ...base, vx: 16.7, ...wear } : base, time));
  }) };
}

/** Another car's engine at 10 m, cruising, on and off (it leaves the frame). */
function otherCarCase(famCyl: number, name: string, isSwap = false): LevelCase {
  return { name, group: 'other cars', isLoop: true, run: () => render(LEVEL_SECONDS,
    async (ctx) => {
      const live = ctx as unknown as AudioContext;
      const car: EngineCar = { x: 10, y: 0, vx: 20, vy: 0, rpm: 4000, gear: 3, throttleUsed: 0.5,
        spec: { id: 'levelcar', cyl: famCyl, gears: [3, 2, 1.5, 1.1, 0.9], finalDrive: 3.5,
          wheelR: 0.3, downshiftRpm: 2500, idleRpm: 900, redline: 7000 } };
      // (off is far away: not picked, so the voice leaves and is freed as in a race)
      const cand = (isOn: boolean): EngineCandidate => ({ car, parked: false, isReal: true,
        distM: isSwap || isOn ? 10 : 500 });
      const frame = (isOn: boolean, time: number) => {
        // (a swap: at OFF the car gets a better engine, so its voice is swapped for another)
        car.levels = isSwap && time >= LEVEL_OFF_S ? { engine: 9 } : null;
        return { listener: { x: 0, y: 0, vx: 0, vy: 0 }, cars: [cand(isOn)], count: 1 };
      };
      const family = familyOfCar('levelcar', famCyl);
      await until(() => !!bankOf(live, family, variantFor(family, undefined)));
      if (isSwap) await until(() => !!bankOf(live, family, variantFor(family, 9)));
      // (run on the audio clock: a voice's nodes are freed on a real-time timer)
      onClock(ctx, (time, isOn) => updateAiEngines(live, ctx.destination, frame(isOn, time), time));
    }) };
}

/**
 * The more-sounds cases: each event once (a 'one' event once for each of its files, so the
 * recordings can be made equally loud), played through playSfxOn into the destination.
 * @returns the cases
 */
function sfxCases(): LevelCase[] {
  const cases: LevelCase[] = [];
  const add = (name: string, group: string, seconds: number,
    play: (ctx: OfflineAudioContext, bank: Map<string, AudioBuffer>) => void): void => {
    cases.push({ name, group, isLoop: false, run: () => render(seconds, async (ctx) => {
      play(ctx, await loadSfxBank(ctx));
    }) });
  };
  for (const [event, def] of Object.entries(SFX_DEFS)) {
    const seconds = Math.min(14, 1.5 + (event === 'thunder' ? 8 : event === 'train' ? 13
      : event === 'cheer' ? 11 : 3));
    const distM = def.reachM !== undefined ? 2 : undefined;
    if (def.mode === 'one') {
      def.files.forEach((file, variant) => add(`sfx ${event} ${file}`, 'sfx ' + def.group, seconds,
        (ctx, bank) => playSfxOn(ctx, ctx.destination, bank, event, { variant, distM }, 0.3)));
    } else {
      add(`sfx ${event}`, 'sfx ' + def.group, seconds,
        (ctx, bank) => playSfxOn(ctx, ctx.destination, bank, event, { distM }, 0.3));
    }
  }
  add('sfx fuel (one pass of the flow)', 'sfx car', 4, (ctx, bank) => {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = bank.get('fuel') ?? null;
    gain.gain.value = 10 ** (FUEL_GAIN_DB / 20);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0.3);
  });
  return cases;
}

/**
 * Every case, in the order of the table.
 * @returns the cases
 */
export function levelCases(): LevelCase[] {
  const families = ['i4', 'v8', 'diesel', 'six', 'ten', 'ev', 'five', 'three', 'twin', 'twostroke'];
  const cases: LevelCase[] = [];
  for (const fam of families) {
    cases.push(engineCase(fam, 0, 0, 0, 'idle'), engineCase(fam, 0.3, 0.25, 0, 'cruise'),
      engineCase(fam, 0.85, 1, 0, 'full'));
  }
  cases.push(engineCase('i4', 0.85, 1, 1, 'full + turbo boost'),
    engineCase('v8', 0.85, 1, 1, 'full + turbo boost'));
  for (const kind of ['gear', 'blowoff', 'pops'] as ShotKind[]) cases.push(shotCase('i4', kind));
  cases.push(shotCase('v8', 'pops'), shotCase('diesel', 'blowoff'));
  const slip = { satF: 1.6, satR: 1.6, vLong: 25 };
  cases.push(roadCase('road squeal lateral', roadCar(25, 'tarmac', slip, 0.3)),
    roadCase('road squeal brake', roadCar(25, 'tarmac', { lockedF: true, lockedR: true,
      ax: -8, vLong: 25 })),
    roadCase('road squeal slide', roadCar(25, 'tarmac', { ...slip, vLat: 14 }, 0.5)),
    roadCase('road squeal spin', roadCar(25, 'tarmac', { ...slip, vLat: 25 }, 1.8)),
    roadCase('road roll tarmac (90 km/h)', roadCar(25, 'tarmac')),
    roadCase('road gravel (90 km/h)', roadCar(25, 'gravel'), true),
    roadCase('road grass (90 km/h)', roadCar(25, 'grass'), true),
    roadCase('road snow (90 km/h)', roadCar(25, 'snow'), true),
    roadCase('road snow (40 km/h)', roadCar(11, 'snow'), true),
    roadCase('road ice slide (50 km/h)', roadCar(14, 'ice', slip), true), kerbCase(), absCase(),
    rainCase('rain light', 0.45), rainCase('rain heavy', 1),
    windCrowdCase('wind (180 km/h)', 50, 0, Infinity),
    windCrowdCase('wind (full, 250 km/h)', 70, 0, Infinity),
    windCrowdCase('crowd stadium start', 0, 1, Infinity),
    windCrowdCase('crowd pass-by (5 m)', 0, 0, 5), sirenCase());
  cases.push(...crashCases(), leakCase(true), leakCase(false), bitsCase());
  for (const kind of ['blowout', 'puncture', 'slowpunct', 'oilspill', 'burst'] as const) {
    cases.push(liquidCase(kind));
  }
  cases.push(rimCase('rim rolling (60 km/h)', { onRim: [true, false, false, false] }),
    rimCase('rim locked (60 km/h)', { onRim: [true, false, false, false],
      t: { lockedF: true, lockedR: true } }),
    rimCase('axle dragging (60 km/h)', { wheelOff: [false, false, true, false] }),
    otherCarCase(4, 'other car i4 at 10 m'), otherCarCase(8, 'other car v8 at 10 m'),
    otherCarCase(4, 'other car i4 voice swap (steal)', true));
  cases.push(...sfxCases());
  return cases;
}

/**
 * The crash, part, scrape and layer cases.
 * @returns the cases
 */
function crashCases(): LevelCase[] {
  const hit = (size: number, kind: string | null, own = true, dist = 0): CrashRow =>
    [0.5, size, kind, own, dist];
  const layer = (key: string, kind: string | null, size: number, mat?: string): CrashRow =>
    [0.5, size, kind, true, 0, false, undefined, mat as never, key];
  return [crashCase('crash light (own, wall, 9 km/h)', [hit(2.5, 'wall')]),
    crashCase('crash medium (own, wall, 25 km/h)', [hit(7, 'wall')]),
    crashCase('crash heavy (own, wall, 47 km/h)', [hit(13, 'wall')]),
    crashCase('crash heavy (own, car)', [hit(13, 'car')]),
    crashCase('crash medium (other car at 15 m)', [hit(8, 'car', false, 15)]),
    crashCase('crash medium (other car at 60 m)', [hit(8, 'car', false, 60)]),
    crashCase('tyre thud 30 km/h', [hit(8.3, 'tyrestack')]),
    crashCase('tyre thud 100 km/h', [hit(27.8, 'tyrestack')]),
    crashCase('tyre knock (loose tyre)', [[0.5, 6, 'tyre', false, 3, true]]),
    crashCase('scrape loop on a wall (50 km/h)', [], [[0.5, 2.5, 15, true, 0]], [], true),
    crashCase('scrape car rub (30 km/h)', [], [[0.5, 2.5, 8, false, 12]], [], true),
    crashCase('parts bumper comes off', [[0.5, 0, 'bumper', false, 3, false,
      PART('bumper', 'off')]]),
    crashCase('parts bumper hit by car', [[0.5, 6, 'bumper', false, 4, false,
      PART('bumper', 'hit', 6)]]),
    crashCase('parts bumper driven over', [[0.5, 0, 'bumper', true, 1, false,
      PART('bumper', 'over')]]),
    crashCase('parts mirror driven over', [[0.5, 0, 'mirror', true, 1, false,
      PART('mirror', 'over')]]),
    crashCase('parts slide (bumper pushed)', [], [[0.5, 2.5, 6, false, 3, true]], [], true),
    ...LAYER_KEYS.map((key) => crashCase(`layer ${key}`, [layerRow(key)], [], LAYER_KEYS)),
    crashCase('layer lone window (glass)', [layer('glass-2', null, 12, 'glass')], [], LAYER_KEYS)];
}

/**
 * The script row of a crash layer's own recording, as renderLayersDemo plays each.
 * @param key the recording
 * @returns the row
 */
function layerRow(key: string): CrashRow {
  const kind = key.startsWith('rail') ? 'armco' : key.startsWith('pole') ? 'lamp'
    : key.startsWith('wood') ? 'woodfence' : key === 'car-2' ? 'car' : null;
  const mat = LAYER_MATERIAL[key];
  const size = kind === 'woodfence' ? 5 : kind === 'lamp' ? 6 : mat === 'smash' ? 11
    : mat === 'roll' ? 9 : mat === 'glass' ? 12 : 8;
  return [0.5, size, kind, true, 0, false, undefined, mat as never, key];
}

// the duck demo's crashes: [s, closing speed m/s, what it hit, your car?, distance m]
const DUCK_CRASHES: [number, number, string, boolean, number][] = [[2, 2.5, 'wall', true, 0],
  [5, 7, 'wall', true, 0], [8, 13, 'wall', true, 0], [11, 8, 'car', false, 15],
  [12.8, 13, 'car', true, 0]];

/**
 * The duck demo: a car at full throttle on gravel in heavy rain (the beds), then a light, a medium
 * and a heavy crash of yours, one of another car 15 m away, and a heavy one again; the beds play
 * through the duck gains, the crashes past them, as in the game (audio.ts outOf).
 * @param maxDb the deepest duck, dB; null for no duck
 * @param isBedOnly true: the crashes duck but are not played (to measure the duck itself)
 * @returns the mono samples
 */
async function renderDuckDemo(maxDb: number | null, isBedOnly = false): Promise<number[]> {
  return render(14, async (ctx) => {
    const live = ctx as unknown as AudioContext, sets = { volume: 1, muted: false };
    const groups = buildGroups(ctx, ctx.destination, { car: sets, world: { ...sets },
      menu: { ...sets } });
    const duck = buildDuck(ctx, groups), bed = maxDb === null ? groups : duck;
    const bank = await loadBank(ctx, await fetchManifest(SOUND_BASE), 'i4', 'M', SOUND_BASE);
    const voice = createSampleVoice(ctx, bed.car, bank, toneOfCar('i4M', 2));
    const car = roadCar(25, 'gravel', { satF: 0.9, satR: 0.9 });
    await until(() => updateRoadSounds(live, bed.car, car, 0));
    // (the gravel, grass, snow and ice files arrive after the squeals: give them a moment)
    await sleep(1500);
    updateRoadSounds(live, bed.car, car, 0);
    await loadCrashBank(ctx);
    for (let time = 0; time < 14; time += STEP_S) {
      voice.update({ rpm: bank.points[0] + 0.85 * (bank.points[bank.points.length - 1]
        - bank.points[0]), throttle: 1, boost: 0, gear: 3 }, time);
      updateRoadSounds(live, bed.car, car, time);
      updateRainSound(live, bed.world, 1, time);
    }
    for (const [when, size, kind, isOwn, distanceM] of DUCK_CRASHES) {
      ctx.suspend(when).then(() => {
        const event: CrashEvent = { size, kind, isWheelHit: false, isOwn, distanceM };
        if (!isBedOnly) playCrashes(ctx, groups.car, groups.world, [event]);
        if (maxDb !== null) duckBeds(duck, ctx, size, isOwn ? 1 : crashNearness(distanceM), maxDb);
        return ctx.resume();
      }).catch(() => {});
    }
  });
}

// THE DEMOS OF THE MORE SOUNDS, one per group, as they play in the game: [s, event, options],
// over the i4 engine at cruise (the menu and garage ones have no engine under them: they are heard
// in a menu). Played through playSfxOn, the one player the game uses.
type DemoRow = [number, string, Record<string, number>?];
const HANDBRAKE_ROWS: DemoRow[] = [[1, 'handbrake-pull', { variant: 0 }],
  [2, 'handbrake-release', { variant: 0 }], [3.5, 'handbrake-pull', { variant: 1 }],
  [4.5, 'handbrake-release', { variant: 1 }], [6, 'handbrake-pull', { variant: 2 }],
  [7, 'handbrake-release', { variant: 2 }]];
const DEMO_ROWS: Record<string, DemoRow[]> = {
  controls: [...HANDBRAKE_ROWS, [8.5, 'lights-on'], [9.5, 'lights-off'], [10.5, 'abs-toggle'],
    [11.5, 'tcs-toggle'], [12.5, 'lowrange'], [13.5, 'speedo-tap'],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((tick): DemoRow => [15 + tick / 3, 'indicator']),
    [18.5, 'checkpoint'], [20, 'countdown-beep'], [21, 'countdown-beep'], [22, 'countdown-beep'],
    [23, 'countdown-go'], [26, 'flag'], [26.4, 'cheer', { variant: 0 }]],
  pit: [[1, 'jack'], [4.5, 'wheelgun'], [5.2, 'wheelgun'], [7.5, 'wheelgun'], [10, 'repair'],
    [12, 'jack']],
  garage: [[0.5, 'buy'], [3, 'accolade'], [5, 'paint'], [7.5, 'paint'], [10, 'upgrade'],
    [13, 'money'], [16, 'menu-tap'], [17, 'menu-back'], [18, 'menu-toggle'], [19, 'menu-confirm'],
    [20.5, 'menu-reset']],
  world: [[1, 'thunder'], [10, 'sheep', { variant: 0, distM: 10, gainDb: -12 }],
    [12, 'sheep', { variant: 3, distM: 25, gainDb: -12 }],
    [14, 'cow', { variant: 0, distM: 15, gainDb: -12 }],
    [17, 'animal-hit', { distM: 2 }], [17.02, 'sheep', { variant: 1, distM: 2 }],
    [20, 'sheep-poof', { distM: 2 }], [20.02, 'animal-hit', { distM: 2 }],
    [23, 'cow', { variant: 1, distM: 2 }], [23.02, 'animal-hit', { distM: 2 }],
    [26, 'bale-hit', { distM: 2 }], [29, 'train', { variant: 0, distM: 30 }],
    [42, 'cheer', { variant: 0 }], [53, 'cheer', { variant: 2 }], [63, 'cheer', { variant: 3 }]],
};

/**
 * Renders one group's demo of the more sounds.
 * @param which controls, pit, garage or world
 * @returns the mono samples
 */
async function renderSfxDemo(which: string): Promise<number[]> {
  const rows = DEMO_ROWS[which], seconds = Math.ceil(rows[rows.length - 1][0] + 12);
  return render(seconds, async (ctx) => {
    const bank = await loadSfxBank(ctx);
    if (which !== 'garage') {
      const engine = await loadBank(ctx, await fetchManifest(SOUND_BASE), 'i4', 'M', SOUND_BASE);
      const voice = createSampleVoice(ctx, ctx.destination, engine, toneOfCar('i4M', 2));
      for (let time = 0; time < seconds; time += STEP_S) {
        voice.update({ rpm: engine.points[0] + 0.3 * (engine.points[engine.points.length - 1]
          - engine.points[0]), throttle: 0.25, boost: 0, gear: 3 }, time);
      }
    }
    for (const [when, event, opts] of rows) {
      playSfxOn(ctx, ctx.destination, bank, event, opts ?? {}, when);
    }
    // (the pit's fuel flow: its file, once, under the wheel guns)
    if (which === 'pit') {
      const source = ctx.createBufferSource();
      const level = ctx.createGain();
      source.buffer = bank.get('fuel') ?? null;
      level.gain.value = 10 ** (FUEL_GAIN_DB / 20);
      source.connect(level);
      level.connect(ctx.destination);
      source.start(6);
    }
  });
}

/** Puts the level renders on the page for tools/soundlevels.mjs. */
export function installLevels(): void {
  const cases = levelCases();
  const win = window as unknown as Record<string, unknown>;
  win.__levelList = () => cases.map((one) => ({ name: one.name, group: one.group,
    isLoop: one.isLoop }));
  win.__levelRun = (index: number) => cases[index].run();
  win.__duckRun = renderDuckDemo;
  win.__sfxDemo = renderSfxDemo;
  win.__levelTimes = { on: LEVEL_ON_S, off: LEVEL_OFF_S };
}
