// audiocrash.ts - THE CRASH SOUNDS (owner 12-06): each impact damage.ts hit() noted
// (crashqueue.ts) plays a recording picked by its size (crashtable.ts): light, medium or heavy,
// quieter and higher for a small hit, louder and a little lower for a big one; a tyre wall or a
// struck wheel plays the tyre barrier sound. Your own car's crashes go into the CAR group; another
// car's into the WORLD group, at a level by its distance from you (as the siren's). At most
// MAX_CRASH_VOICES play: a new one fades the oldest out. SCRAPES: a car in sliding contact with a
// hard thing (game/crashsounds.ts decides) has a looping scrape voice, faded in over 50 ms and out
// over 150 ms, its level and pitch by the sliding speed.
import { fetchManifest, grabSound } from './audiosamples.ts';
import { sirenNearness } from './audiosiren.ts';
import { CRASH_TIERS, CRASH_TYRE, CRASH_PITCH_MIN, CRASH_PITCH_SIZE, CRASH_SCRAPE,
  MAX_CRASH_VOICES, CRASH_MASTER, CRASH_FADE_S } from './crashtable.ts';

// where the baked files are (relative to the page)
const SOUND_BASE = 'assets/sound/';

/** One crash to play: how big, what it hit, and how far from you (m; 0 for your own car). */
export interface CrashEvent { size: number; kind: string | null; isWheelHit: boolean;
  isKnock?: boolean; isOwn: boolean; distanceM: number }

/** What a crash plays: the file key, its gain and its playbackRate. */
export interface CrashPick { key: string; gain: number; rate: number; tier: string }

/** The log of what played (tools read it). */
export interface CrashLogEntry extends CrashPick { size: number; kind: string | null;
  isOwn: boolean; level: number }

const BANK: Record<string, AudioBuffer> = {};
let bankState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
const VOICES: { source: AudioBufferSourceNode; gain: GainNode }[] = [];
export const CRASH_LOG: CrashLogEntry[] = [];

/**
 * Loads the crash files once (the manifest's crash keys).
 * @param ctx the audio context
 * @returns when they are loaded
 */
export function loadCrashBank(ctx: BaseAudioContext): Promise<void> {
  bankState = 'loading';
  return fetchManifest(SOUND_BASE).then(async (man) => {
    const files = man.crash as Record<string, string>;
    await Promise.all(Object.entries(files).map(async ([key, rel]) => {
      BANK[key] = await grabSound(ctx, SOUND_BASE, rel);
    }));
    bankState = 'ready';
  }).catch(() => { bankState = 'failed'; });
}

/**
 * Which sound a crash plays and how: a tyre kind or a wheel hit the tyre sound, else the tier its
 * size falls in; the gain rises across the tier's range, the pitch falls with the size.
 * @param size the impact's speed change, m/s
 * @param kind what it hit
 * @param isWheelHit an open wheel was struck
 * @returns the pick, or null when the hit is too small to sound
 */
export function pickCrash(size: number, kind: string | null, isWheelHit: boolean,
  isKnock = false): CrashPick | null {
  const across = (from: number, upTo: number) =>
    Math.max(0, Math.min(1, (size - from) / (upTo - from)));
  const rate = 1 - (1 - CRASH_PITCH_MIN) * across(CRASH_TIERS[0].from, CRASH_PITCH_SIZE);
  if (isWheelHit || (kind !== null && CRASH_TYRE.kinds.includes(kind))) {
    if (size < CRASH_TYRE.from) return null;
    const [low, high] = CRASH_TYRE.gain;
    const knock = isKnock ? CRASH_TYRE.knockGain : 1;
    return { key: CRASH_TYRE.key, gain: knock * (low + (high - low)
      * across(CRASH_TYRE.from, CRASH_TYRE.to)), rate, tier: isKnock ? 'tyre-knock' : 'tyre' };
  }
  let tier = CRASH_TIERS[0];
  for (const candidate of CRASH_TIERS) if (size >= candidate.from) tier = candidate;
  if (size < tier.from) return null;
  const [low, high] = tier.gain;
  return { key: tier.key, gain: low + (high - low) * across(tier.from, tier.to), rate,
    tier: tier.name };
}

/**
 * Fades a voice out over CRASH_FADE_S and stops it (a voice taken for a new crash).
 * @param ctx the audio context
 * @param voice the voice
 * @param now audio clock time, s
 */
function fadeOut(ctx: BaseAudioContext, voice: { source: AudioBufferSourceNode; gain: GainNode },
  now: number): void {
  voice.gain.gain.cancelScheduledValues(now);
  voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
  voice.gain.gain.linearRampToValueAtTime(0, now + CRASH_FADE_S);
  voice.source.stop(now + CRASH_FADE_S + 0.02);
}

/**
 * Plays one crash into a node, dropping the oldest voice when too many play.
 * @param ctx the audio context
 * @param out the node it plays into
 * @param pick what to play
 * @param level 0..1 on top of the gain (distance)
 */
function playOne(ctx: BaseAudioContext, out: AudioNode, pick: CrashPick, level: number): void {
  const buffer = BANK[pick.key];
  if (!buffer) return;
  while (VOICES.length >= MAX_CRASH_VOICES) {
    const oldest = VOICES.shift();
    if (oldest) fadeOut(ctx, oldest, ctx.currentTime);
  }
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = pick.rate;
  const heard = pick.gain * level * CRASH_MASTER;
  const endAt = ctx.currentTime + buffer.duration / pick.rate;
  gain.gain.setValueAtTime(heard, ctx.currentTime);
  // (the file rings out, then fades over its last CRASH_FADE_S: no crash cuts out)
  gain.gain.setValueAtTime(heard, Math.max(ctx.currentTime, endAt - CRASH_FADE_S));
  gain.gain.linearRampToValueAtTime(0, endAt);
  source.connect(gain);
  gain.connect(out);
  const voice = { source, gain };
  VOICES.push(voice);
  source.addEventListener('ended', () => {
    const index = VOICES.indexOf(voice);
    if (index >= 0) VOICES.splice(index, 1);
    source.disconnect();
    gain.disconnect();
  });
  source.start(ctx.currentTime);
}

/**
 * Plays this frame's crashes: your own into `own` (the CAR group), another car's into `world`
 * (the WORLD group) by its distance. The files load on the first ask (nothing plays until then).
 * @param ctx the audio context
 * @param own the CAR group's node
 * @param world the WORLD group's node
 * @param events the crashes
 */
export function playCrashes(ctx: BaseAudioContext, own: AudioNode, world: AudioNode,
  events: CrashEvent[]): void {
  if (bankState === 'idle') loadCrashBank(ctx);
  if (bankState !== 'ready') return;
  for (const event of events) {
    const pick = pickCrash(event.size, event.kind, event.isWheelHit, event.isKnock);
    if (!pick) continue;
    const level = event.isOwn ? 1 : sirenNearness(event.distanceM);
    if (level <= 0.01) continue;
    playOne(ctx, event.isOwn ? own : world, pick, level);
    CRASH_LOG.push({ ...pick, size: event.size, kind: event.kind, isOwn: event.isOwn,
      level: pick.gain * level * CRASH_MASTER });
    if (CRASH_LOG.length > 64) CRASH_LOG.shift();
  }
}

/** One car sliding on a hard thing this frame. */
export interface ScrapeEvent {
  // the car (a voice follows it while it keeps scraping)
  key: object;
  speed: number;
  isOwn: boolean;
  distanceM: number;
}

/** The scrape's log: its level over time (tools read it). */
export interface ScrapeLogEntry { atS: number; isOwn: boolean; speed: number; level: number;
  rate: number; heard: number }

interface ScrapeVoice { source: AudioBufferSourceNode; gain: GainNode; idleS: number;
  isOwn: boolean }
const SCRAPE_VOICES = new Map<object, ScrapeVoice>();
export const SCRAPE_LOG: ScrapeLogEntry[] = [];
// s of silence after which a faded-out voice is stopped and freed
const SCRAPE_FREE_S = 0.6;

/**
 * Adds a line to the scrape log (capped).
 * @param entry the line
 */
function logScrape(entry: ScrapeLogEntry): void {
  SCRAPE_LOG.push(entry);
  if (SCRAPE_LOG.length > 600) SCRAPE_LOG.shift();
}

/**
 * Starts a scrape voice (silent): the loop at a random point.
 * @param ctx the audio context
 * @param out where it plays
 * @param isOwn whether it is your car's
 * @returns the voice, or null when the file is not loaded
 */
function startScrape(ctx: BaseAudioContext, out: AudioNode, isOwn: boolean): ScrapeVoice | null {
  const buffer = BANK[CRASH_SCRAPE.key];
  if (!buffer) return null;
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  gain.gain.value = 0;
  source.connect(gain);
  gain.connect(out);
  source.start(ctx.currentTime, (ctx.currentTime * 7.31) % buffer.duration);
  return { source, gain, idleS: 0, isOwn };
}

/**
 * One frame of the scrape voices: every car scraping has one, fading in over attackS to a level by
 * its speed (and distance, for another car's); one that is not scraping fades out over releaseS
 * and is freed after SCRAPE_FREE_S. At most maxVoices (the nearest by the caller's order).
 * @param ctx the audio context
 * @param own the CAR group's node
 * @param world the WORLD group's node
 * @param scrapes the cars scraping now (nearest first)
 * @param frameS the frame's length, s
 */
export function updateScrapes(ctx: BaseAudioContext, own: AudioNode, world: AudioNode,
  scrapes: ScrapeEvent[], frameS: number): void {
  if (bankState === 'idle') loadCrashBank(ctx);
  if (bankState !== 'ready') return;
  const now = ctx.currentTime, seen = new Set<object>();
  const span = CRASH_SCRAPE.speedTo - CRASH_SCRAPE.speedFrom;
  for (const scrape of scrapes.slice(0, CRASH_SCRAPE.maxVoices)) {
    const across = Math.max(0, Math.min(1, (scrape.speed - CRASH_SCRAPE.speedFrom) / span));
    const near = scrape.isOwn ? 1 : sirenNearness(scrape.distanceM);
    if (near <= 0.01) continue;
    let voice = SCRAPE_VOICES.get(scrape.key);
    if (!voice) {
      voice = startScrape(ctx, scrape.isOwn ? own : world, scrape.isOwn) ?? undefined;
      if (!voice) continue;
      SCRAPE_VOICES.set(scrape.key, voice);
    }
    const [low, high] = CRASH_SCRAPE.gain;
    const level = (low + (high - low) * across) * near;
    const rate = 1 + (CRASH_SCRAPE.rateMax - 1) * across;
    voice.idleS = 0;
    // (a time constant of a third of the fade: it is 95 % there at the fade's length)
    voice.gain.gain.setTargetAtTime(level, now, CRASH_SCRAPE.attackS / 3);
    voice.source.playbackRate.setTargetAtTime(rate, now, 0.05);
    seen.add(scrape.key);
    logScrape({ atS: now, isOwn: scrape.isOwn, speed: scrape.speed, level, rate,
      heard: voice.gain.gain.value });
  }
  for (const [key, voice] of SCRAPE_VOICES) {
    if (seen.has(key)) continue;
    voice.gain.gain.setTargetAtTime(0, now, CRASH_SCRAPE.releaseS / 3);
    voice.idleS += frameS;
    if (voice.gain.gain.value > 0.005) {
      logScrape({ atS: now, isOwn: voice.isOwn, speed: 0, level: 0, rate: 0,
        heard: voice.gain.gain.value });
    }
    if (voice.idleS > SCRAPE_FREE_S) {
      voice.source.stop();
      voice.source.disconnect();
      voice.gain.disconnect();
      SCRAPE_VOICES.delete(key);
    }
  }
}
