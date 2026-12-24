// audionew.ts - THE BAKED ENGINE IN THE GAME: the player's car plays the voice of
// audiosamples.ts for its engine family (enginefamily.ts: every car has one). Loads a family's
// sounds once, on first use (silent until they are there), follows rpm / throttle / boost / gear
// from the car, and plays the one-shots from what the sim already computes (gear change, a lift
// with boost, the backfires enginesmoke.ts counts).
import { onAudioReset } from './audioreset.ts';
import { loadWithRetry } from './audioretry.ts';
import { createSampleVoice, fetchManifest, grabSound, loadBank, newTriggers, stepTriggers,
  toneOfCar } from './audiosamples.ts';
import type { SampleBank, SampleVoice, TriggerState } from './audiosamples.ts';
import { familyOfCar, litresOfCar, variantFor } from './enginefamily.ts';
import { stockLevels } from './carlevels.ts';
import type { FamilyId } from './enginefamily.ts';

/** What the baked voice reads of the car. */
export interface NewSoundCar {
  rpm: number; gear: number; throttleUsed?: number; boost?: number; backfires?: number;
  brakeLight?: number; in?: { throttle: number }; levels?: { engine?: number } | null;
  spec: { id: string; cyl?: number; idleRpm?: number; redline?: number };
  engDead?: boolean;   // killed by SEVERE damage (physics/enginedeath.ts): no engine sound
}

// where the baked files are (relative to the page)
export const SOUND_BASE = 'assets/sound/';

/** The voice playing now. */
interface Session {
  carId: string; voice: SampleVoice; triggers: TriggerState; family: FamilyId; variant: string;
  level: number | undefined;
}

const banks = new Map<string, SampleBank | 'loading' | 'failed'>();
let session: Session | null = null;

/**
 * The car's ENGINE level: its own upgrade levels (game/menuflow.ts), else its stock level.
 * @param car the car
 * @returns the level, or undefined when it has none
 */
export function engineLevelOf(car: Pick<NewSoundCar, 'levels' | 'spec'>): number | undefined {
  return car.levels?.engine ?? stockLevels(car.spec.id)?.engine;
}

/**
 * A car's own idle and redline rpm (the ?enginelevel rpm level runs over them).
 * @param spec the car's spec
 * @returns [idle, redline], or undefined when it has no such figures
 */
function carSpan(spec: NewSoundCar['spec']): [number, number] | undefined {
  return spec.idleRpm !== undefined && spec.redline !== undefined
    ? [spec.idleRpm, spec.redline] : undefined;
}

/**
 * The bank of a family and variant: loaded on first ask (null until it is there).
 * @param ctx the audio context
 * @param family the family
 * @param variant the variant
 * @returns the bank, or null while it loads (or failed)
 */
export function bankOf(ctx: AudioContext, family: FamilyId, variant: string): SampleBank | null {
  const key = family + variant;
  const held = banks.get(key);
  if (held && held !== 'loading' && held !== 'failed') return held;
  if (held) return null;
  banks.set(key, 'loading');
  loadWithRetry(() => fetchManifest(SOUND_BASE)
    .then((man) => loadBank(ctx, man, family, variant, SOUND_BASE)))
    .then((bank) => { banks.set(key, bank); })
    .catch(() => { banks.set(key, 'failed'); });
  return null;
}

/**
 * What the voice reads of the car: rpm, gear, boost and the throttle (the reverse throttle while
 * backing up).
 * @param car the car
 * @returns the voice's input
 */
function voiceInput(car: NewSoundCar) {
  const throttle = car.gear < 0 ? car.brakeLight || 0 : car.throttleUsed ?? car.in?.throttle ?? 0;
  return { rpm: car.rpm, gear: car.gear, boost: car.boost || 0, throttle };
}

/**
 * One frame of the baked engine voice for the player's car.
 * @param ctx the audio context
 * @param out the node to play into (the CAR group)
 * @param car the car
 * @param now audio clock time, s
 */
export function updateNewSound(ctx: AudioContext, out: AudioNode, car: NewSoundCar,
  now: number): void {
  // a dead engine is silent (its death sounds once as a one-shot: game/moresounds.ts); the voice
  // is made again when a reset mends it
  if (car.engDead) {
    if (session) {
      session.voice.stop();
      session = null;
    }
    return;
  }
  const carId = car.spec.id, family = familyOfCar(carId, car.spec.cyl);
  // the version follows the ENGINE level (read each frame, a property; a new race or car with
  // another level swaps the voice)
  const level = engineLevelOf(car);
  const variant = variantFor(family, level);
  if (session && (session.carId !== carId || session.family !== family
    || session.variant !== variant)) {
    session.voice.stop();
    session = null;
  }
  const bank = bankOf(ctx, family, variant);
  if (!bank) return;
  if (!session) {
    session = { carId, family, variant, level, triggers: newTriggers(),
      voice: createSampleVoice(ctx, out, bank, toneOfCar(carId, litresOfCar(carId),
        carSpan(car.spec))) };
  }
  session.level = level;
  const input = voiceInput(car);
  session.voice.update(input, now);
  stepTriggers(session.triggers, session.voice, input, car.backfires || 0, now,
    family !== 'diesel');
}

/** What newSoundDebug reports. */
interface NewSoundDebug {
  family: string; variant: string; level: number | undefined; sources: number; whooshes: number;
  shots: Record<string, number>; rates: [string, number, number][]; points: number[];
}

/**
 * What the baked voice is doing (the tools read it).
 * @returns the family, variant, counts and the loops' rates, or null with no voice
 */
export function newSoundDebug(): NewSoundDebug | null {
  if (!session) return null;
  const bank = banks.get(session.family + session.variant);
  return { family: session.family, variant: session.variant, level: session.level,
    sources: session.voice.sources(), whooshes: session.voice.whooshes(),
    shots: { ...session.triggers.counts }, rates: session.voice.rates(),
    points: bank && typeof bank === 'object' ? bank.points : [] };
}

let sirenLoop: AudioBuffer | 'loading' | 'failed' | null = null;

/**
 * The police siren's baked loop: loaded on first ask.
 * @param ctx the audio context
 * @returns the loop, null while it loads, 'failed' once every try has (no siren then)
 */
export function sirenLoopOf(ctx: AudioContext): AudioBuffer | 'failed' | null {
  if (sirenLoop === 'loading') return null;
  if (sirenLoop) return sirenLoop;
  sirenLoop = 'loading';
  loadWithRetry(() => fetchManifest(SOUND_BASE)
    .then((man) => grabSound(ctx, SOUND_BASE, man.siren.file)))
    .then((buffer) => { sirenLoop = buffer; })
    .catch(() => { sirenLoop = 'failed'; });
  return null;
}

onAudioReset(() => { banks.clear(); session = null; sirenLoop = null; });
