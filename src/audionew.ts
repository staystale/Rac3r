// audionew.ts - THE BAKED ENGINE IN THE GAME (?newsound): the player's car plays the voice of
// audiosamples.ts for its engine family (enginefamily.ts); the other cars and the EVs keep
// today's sound. Loads a family's sounds once, on first use (the live voice plays until they are
// there), follows rpm / throttle / boost / gear from the car, and plays the one-shots from what
// the sim already computes (gear change, a lift with boost, the backfires enginesmoke.ts counts).
import { createSampleVoice, loadBank, newTriggers, stepTriggers,
  toneOfCar } from './audiosamples.ts';
import type { SampleBank, SampleVoice, SoundManifest, TriggerState } from './audiosamples.ts';
import { familyOfCar, litresOfCar } from './enginefamily.ts';
import type { FamilyId } from './enginefamily.ts';

/** What the baked voice reads of the car. */
export interface NewSoundCar {
  rpm: number; gear: number; throttleUsed?: number; boost?: number; backfires?: number;
  brakeLight?: number; in?: { throttle: number };
  spec: { id: string; cyl?: number };
}

// where the baked files are (relative to the page)
export const SOUND_BASE = 'assets/sound/';

/** The voice playing now. */
interface Session { carId: string; voice: SampleVoice; triggers: TriggerState; family: FamilyId }

const banks = new Map<string, SampleBank | 'loading' | 'failed'>();
let session: Session | null = null;

/**
 * Which variant of each family plays in the game (the owner's pick; M until chosen).
 * @returns M (R2 meaty), X (R2 meatier) or B (R1 sporty)
 */
function chosenVariant(): string {
  const where = (globalThis as { location?: { search?: string } }).location;
  const want = new URLSearchParams((where && where.search) || '').get('soundvar');
  return want === 'B' || want === 'X' ? want : 'M';
}

/**
 * The bank of a family: loaded on first ask (null until it is there).
 * @param ctx the audio context
 * @param family the family
 * @returns the bank, or null while it loads (or failed)
 */
function bankOf(ctx: AudioContext, family: FamilyId): SampleBank | null {
  const variant = chosenVariant();
  const key = family + variant;
  const held = banks.get(key);
  if (held && held !== 'loading' && held !== 'failed') return held;
  if (held) return null;
  banks.set(key, 'loading');
  const getManifest = async (): Promise<SoundManifest> => {
    const res = await fetch(SOUND_BASE + 'manifest.json');
    return await res.json() as SoundManifest;
  };
  getManifest()
    .then((man) => loadBank(ctx, man, family, variant, SOUND_BASE))
    .then((bank) => { banks.set(key, bank); })
    .catch(() => { banks.set(key, 'failed'); });
  return null;
}

/**
 * One frame of the baked engine voice for the player's car.
 * @param ctx the audio context
 * @param out the node to play into (the CAR group)
 * @param car the car
 * @param now audio clock time, s
 * @returns true when the baked voice plays this car (the live engine voice stays quiet)
 */
export function updateNewSound(ctx: AudioContext, out: AudioNode, car: NewSoundCar,
  now: number): boolean {
  const carId = car.spec.id, family = familyOfCar(carId, car.spec.cyl);
  if (session && (session.carId !== carId || session.family !== family)) {
    session.voice.stop();
    session = null;
  }
  if (!family) return false;
  const bank = bankOf(ctx, family);
  if (!bank) return false;
  if (!session) {
    session = { carId, family, triggers: newTriggers(),
      voice: createSampleVoice(ctx, out, bank, toneOfCar(carId, litresOfCar(carId))) };
  }
  const reverse = car.gear < 0;
  const input = { rpm: car.rpm, gear: car.gear, boost: car.boost || 0,
    throttle: reverse ? (car.brakeLight || 0) : (car.throttleUsed ?? car.in?.throttle ?? 0) };
  session.voice.update(input, now);
  stepTriggers(session.triggers, session.voice, input, car.backfires || 0, now);
  return true;
}

/**
 * What the baked voice is doing (the tools read it).
 * @returns the family, source count and the loops' playback rates, or null with no voice
 */
export function newSoundDebug(): { family: string; sources: number;
  rates: [string, number, number][]; points: number[] } | null {
  if (!session) return null;
  const bank = banks.get(session.family + chosenVariant());
  return { family: session.family, sources: session.voice.sources(), rates: session.voice.rates(),
    points: bank && typeof bank === 'object' ? bank.points : [] };
}
