// audiocrash.ts - THE CRASH SOUNDS (owner 12-06): each impact damage.ts hit() noted
// (crashqueue.ts) plays a recording picked by its size (crashtable.ts): light, medium or heavy,
// quieter and higher for a small hit, louder and a little lower for a big one; a tyre wall or a
// struck wheel plays the tyre barrier sound. Your own car's crashes go into the CAR group; another
// car's into the WORLD group, at a level by its distance from you (as the siren's). At most
// MAX_CRASH_VOICES play: a new one fades the oldest out. SCRAPES: a car in sliding contact with a
// hard thing (game/crashsounds.ts decides) has a looping scrape voice, faded in over 50 ms and out
// over 150 ms, its level and pitch by the sliding speed.
import { fetchManifest, grabSound } from './audiosamples.ts';
import { onAudioReset } from './audioreset.ts';
import { fadeAndStop } from './audiofade.ts';
import { audioRandom } from './audiorandom.ts';
import { sirenNearness } from './audiosiren.ts';
import { crashDb, gainAt, scrapeDb } from './audiodistance.ts';
import { CRASH_TIERS, CRASH_TYRE, CRASH_PITCH_MIN, CRASH_PITCH_SIZE, CRASH_SCRAPE,
  CRASH_PARTS, PART_KINDS, PART_TIERS, MAX_CRASH_VOICES, CRASH_MASTER,
  CRASH_FADE_S, CRASH_BITS } from './crashtable.ts';
import { CRASH_LOOSE_KINDS, LAYER_FADE_S, LAYER_FROM, LAYER_TO, LAYER_TRIM, MATERIAL_LAYER,
  materialOf } from './crashmaterials.ts';
import type { MaterialId } from './crashmaterials.ts';
import { noteReportSound } from './reportsound.ts';
import { FIX } from './core/fixes.ts';
import type { ReportFamily } from './reportsound.ts';

// where the baked files are (relative to the page)
const SOUND_BASE = 'assets/sound/';

/**
 * How near a sound is: 1 beside you, fading with distance. THE ONE PLACE the crash, part and scrape
 * sounds' distance is decided (another car's crash, a part, another car's scrape): swap this to
 * change how far they carry.
 * @param distanceM the distance from you, m
 * @param amount the crash's size or the scrape's speed, m/s (its loudness)
 * @param isScrape whether it is a scrape
 * @returns 0..1
 */
export function crashNearness(distanceM: number, amount?: number, isScrape = false): number {
  // (the shared law by the crash's size or the scrape's sliding speed, when known)
  if (amount !== undefined) {
    return gainAt(distanceM, isScrape ? scrapeDb(amount) : crashDb(amount)).gain;
  }
  return sirenNearness(distanceM);
}

/** What made a part sound: its kind, and whether it came off, hit something or was driven over. */
export interface PartCause { kind: string; why: 'off' | 'hit' | 'over'; closing: number }

/** One crash to play: how big, what it hit, and how far from you (m; 0 for your own car). */
export interface CrashEvent { size: number; kind: string | null; isWheelHit: boolean;
  isKnock?: boolean; isOwn: boolean; distanceM: number; part?: PartCause;
  // where it happened, m, and the cars it belongs to (its voices stop when all are
  // gone from the race); a part or a loose object's hit has no cars
  x?: number; y?: number; cars?: readonly object[];
  // a crash that threw parts has no bits falling (their own sounds carry it)
  noBits?: boolean;
  // a LAYER ALONE (no car crash): the glass of a window, the roll's crunch, a loose
  // object's hit, a broken fence; `size` is its size in m/s (crashmaterials.ts)
  layer?: MaterialId;
  // (tools) play this layer recording, not a random pick of the material's
  layerKey?: string;
  // the object's layer is played by another note of the same hit (a fence broken or a hut smashed:
  // its knock is not played too)
  noLayer?: boolean;
  // which object a layer is of (the phone report's sound line)
  tag?: string;
  // dB added to the event's level (a light thing's tyre thud, a light pole's layer);
  // it does not duck the beds
  trimDb?: number }

/** What a crash plays: the file key, its gain and its playbackRate. */
export interface CrashPick { key: string; gain: number; rate: number; tier: string }

/** The log of what played (tools read it). */
export interface CrashLogEntry extends CrashPick { size: number; kind: string | null;
  isOwn: boolean; level: number }

const BANK: Record<string, AudioBuffer> = {};
// the bits-falling candidates: the recording and its grains
const BITS_BANK: Record<string, { buffer: AudioBuffer; grains: number[][] }> = {};
// the layers' recordings, by their key in the manifest's `layers`
const LAYER_BANK: Record<string, AudioBuffer> = {};
let bankState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
/** What a voice that follows its place keeps: its crash point and its owners. */
interface Follow { gain: GainNode; x: number; y: number; size: number; isOwn: boolean;
  resets: number; cars: readonly object[] | null; last: number }
interface CrashVoice { source: AudioBufferSourceNode; gain: GainNode; isPart: boolean;
  follow: Follow | null }
const VOICES: CrashVoice[] = [];
// the bits' grains (they start up to a second after the crash); they follow too, none is capped
const GRAINS: CrashVoice[] = [];
const GRAINS_MAX = 32;
// RESETs of the player's car so far (an own crash voice fades out after one)
let resetCount = 0;
// s a voice whose cars are gone fades over; the time constant of a level that follows, s
const GONE_FADE_S = 0.03, FOLLOW_TC_S = 0.05;
// s the player's own crash voices fade over when its car is RESET: quick, but no click
const RESET_FADE_S = 0.25;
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
    await Promise.all(Object.entries(man.bits ?? {}).map(async ([key, bits]) => {
      BITS_BANK[key] = { buffer: await grabSound(ctx, SOUND_BASE, bits.file), grains: bits.grains };
    }));
    // (the layers: the recordings the material table names; the others are never fetched)
    // (a material's companions and its rare extra too: a tree's leaves, a bush's plywood)
    await loadLayerKeys(ctx, Object.values(MATERIAL_LAYER).flatMap((layer) =>
      [...layer.keys, ...(layer.plus ?? []), ...(layer.rare ? [layer.rare.key] : [])]));
    bankState = 'ready';
  }).catch(() => { bankState = 'failed'; });
}

/**
 * Loads layer recordings by their manifest keys (the ones the material table names; a tool loads
 * the candidates it plays).
 * @param ctx the audio context
 * @param keys the keys of the manifest's `layers`
 * @returns when they are loaded
 */
export async function loadLayerKeys(ctx: BaseAudioContext, keys: string[]): Promise<void> {
  const man = await fetchManifest(SOUND_BASE);
  const files = (man.layers ?? {}) as Record<string, string>;
  await Promise.all([...new Set(keys)].filter((key) => files[key] && !LAYER_BANK[key])
    .map(async (key) => { LAYER_BANK[key] = await grabSound(ctx, SOUND_BASE, files[key]); }));
}

// (the layers' random picks and the bits': audiorandom.ts, never the sim's Math.random)
const layerRandom = audioRandom;

/**
 * Which recording a material's layer plays at a size, and how loud: a random one of the material's
 * keys, the gain rising from LAYER_FROM to LAYER_TO.
 * @param material the material
 * @param size the size, m/s
 * @param forceKey (tools) the key to play
 * @param trimDb dB added to the gain
 * @returns the pick, or null for a silent material or a size too small
 */
export function pickLayer(material: MaterialId, size: number, forceKey?: string, trimDb = 0):
  { key: string; gain: number } | null {
  const spec = MATERIAL_LAYER[material];
  if (!spec || size < LAYER_FROM || (!forceKey && !spec.keys.length)) return null;
  const key = forceKey ?? spec.keys[Math.floor(layerRandom() * spec.keys.length)];
  const across = Math.max(0, Math.min(1, (size - LAYER_FROM) / (LAYER_TO - LAYER_FROM)));
  const [low, high] = spec.gain;
  return { key, gain: (low + (high - low) * across) * (LAYER_TRIM[key] ?? 1)
    * 10 ** (trimDb / 20) };
}

/**
 * Which sound a crash plays and how: a tyre kind or a wheel hit the tyre sound, else the tier its
 * size falls in; the gain rises across the tier's range, the pitch falls with the size.
 * @param size the impact's speed change, m/s
 * @param kind what it hit
 * @param isWheelHit an open wheel was struck
 * @param isKnock a tyre knocked by another loose object
 * @param trimDb dB added to a tyre thud's gain
 * @returns the pick, or null when the hit is too small to sound
 */
export function pickCrash(size: number, kind: string | null, isWheelHit: boolean,
  isKnock = false, trimDb = 0): CrashPick | null {
  const across = (from: number, upTo: number) =>
    Math.max(0, Math.min(1, (size - from) / (upTo - from)));
  const rate = 1 - (1 - CRASH_PITCH_MIN) * across(CRASH_TIERS[0].from, CRASH_PITCH_SIZE);
  if (isWheelHit || (kind !== null && CRASH_TYRE.kinds.includes(kind))) {
    if (size < CRASH_TYRE.from) return null;
    const [low, high] = CRASH_TYRE.gain;
    const knock = isKnock ? CRASH_TYRE.knockGain : 1;
    return { key: CRASH_TYRE.key, gain: knock * 10 ** (trimDb / 20) * (low + (high - low)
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
 * Which sound a part makes: by its kind's tier (crashtable.ts PART_KINDS), a hit's gain rising with
 * its closing speed; coming off plays the light file; being driven over a small light impact.
 * @param part the cause
 * @returns the pick, or null for a kind that is no part
 */
export function pickPart(part: PartCause): CrashPick | null {
  const tier = PART_TIERS[PART_KINDS[part.kind]];
  if (!tier) return null;
  const light = PART_TIERS.light;
  if (part.why === 'off') {
    return { key: light.key, gain: CRASH_PARTS.offGain, rate: 1, tier: 'part-off' };
  }
  if (part.why === 'over') {
    return { key: light.key, gain: light.gain[0] * CRASH_PARTS.overK, rate: 1, tier: 'part-over' };
  }
  const across = Math.max(0, Math.min(1, (part.closing - CRASH_PARTS.hitFloor)
    / (CRASH_PARTS.topAt - CRASH_PARTS.hitFloor)));
  return { key: tier.key, gain: tier.gain[0] + (tier.gain[1] - tier.gain[0]) * across,
    rate: tier.rate, tier: 'part-hit' };
}

/**
 * Fades a voice out over CRASH_FADE_S and stops it (a voice taken for a new crash).
 * @param ctx the audio context
 * @param voice the voice
 * @param now audio clock time, s
 */
function fadeOut(ctx: BaseAudioContext, voice: { source: AudioBufferSourceNode; gain: GainNode },
  now: number): void {
  fadeAndStop(voice.source, voice.gain, now, CRASH_FADE_S);
}

/**
 * The second gain of a voice that follows its place, built between the voice's gain
 * and its output.
 * @param ctx the audio context
 * @param gain the voice's own gain
 * @param out the node it plays into
 * @param event the crash (its point and cars)
 * @param level 0..1 the distance level it starts at
 * @returns the follow, or null with no point
 */
function followOf(ctx: BaseAudioContext, gain: GainNode, out: AudioNode, event: CrashEvent,
  level: number): Follow | null {
  if (event.x === undefined || event.y === undefined) return null;
  const follow = ctx.createGain();
  follow.gain.value = event.isOwn ? 1 : level;
  gain.connect(follow);
  follow.connect(out);
  return { gain: follow, x: event.x, y: event.y, size: event.size, isOwn: event.isOwn,
    resets: resetCount, cars: event.cars?.length ? event.cars : null,
    last: event.isOwn ? 1 : level };
}

/**
 * Notes a RESET of the player's car: its own crash voices fade out quickly (followList).
 */
export function noteCarReset(): void {
  resetCount++;
}

/**
 * Whether any of a voice's cars is still in the race.
 * @param cars the voice's cars
 * @param live the cars in the race now
 * @returns true when one is
 */
function isAnyLive(cars: readonly object[], live: ReadonlySet<object>): boolean {
  for (const car of cars) if (live.has(car)) return true;
  return false;
}

/**
 * One list of voices a frame: a voice whose cars are all gone fades out, an own crash's after a
 * reset of the player's car fades out quickly; the others' level follows their distance from
 * the player (an own crash keeps its level until a reset).
 * @param list the voices
 * @param youX the player's x, m
 * @param youY the player's y, m
 * @param live the cars in the race now
 */
function followList(list: CrashVoice[], youX: number, youY: number,
  live: ReadonlySet<object>): void {
  for (let slot = list.length - 1; slot >= 0; slot--) {
    const voice = list[slot], follow = voice.follow;
    if (!follow) continue;
    const now = voice.source.context.currentTime;
    if (follow.cars && !isAnyLive(follow.cars, live)) {
      list.splice(slot, 1);
      fadeAndStop(voice.source, voice.gain, now, GONE_FADE_S);
      continue;
    }
    if (follow.isOwn) {
      if (follow.resets === resetCount) continue;
      list.splice(slot, 1);
      fadeAndStop(voice.source, voice.gain, now, RESET_FADE_S);
      continue;
    }
    const level = crashNearness(Math.hypot(follow.x - youX, follow.y - youY), follow.size);
    if (Math.abs(level - follow.last) < 0.002) continue;
    follow.last = level;
    follow.gain.gain.setTargetAtTime(level, now, FOLLOW_TC_S);
  }
}

/**
 * One frame of the crash voices that follow their place: the crashes' and the
 * bits' voices. No allocation.
 * @param youX the player's x, m
 * @param youY the player's y, m
 * @param live the cars in the race now (the player's, its trailer, the field, the traffic's)
 */
export function followCrashes(youX: number, youY: number, live: ReadonlySet<object>): void {
  followList(VOICES, youX, youY, live);
  followList(GRAINS, youX, youY, live);
}

/**
 * Fades out and stops every crash, bits and scrape voice (a RESTART), the grains not yet
 * started too.
 * @param fadeS the fade's length, s
 */
export function flushCrashVoices(fadeS: number): void {
  for (const list of [VOICES, GRAINS]) {
    for (const voice of list.splice(0, list.length)) {
      fadeAndStop(voice.source, voice.gain, voice.source.context.currentTime, fadeS);
    }
  }
  for (const voice of SCRAPE_VOICES.values()) {
    fadeAndStop(voice.source, voice.gain, voice.source.context.currentTime, fadeS);
    voice.source.addEventListener('ended', () => {
      voice.source.disconnect();
      voice.gain.disconnect();
    });
  }
  SCRAPE_VOICES.clear();
}

/**
 * Plays one crash into a node. When the voices are full a part sound never steals a car crash's
 * voice (it is dropped), and a car crash takes the oldest part's voice first.
 * @param isPart whether it is a part's sound
 * @param ctx the audio context
 * @param out the node it plays into
 * @param pick what to play
 * @param level 0..1 on top of the gain (distance)
 * @returns '' when the voice started, 'took' when it took the oldest voice, else why it did not
 *   (the phone report's sound line)
 */
function playOne(ctx: BaseAudioContext, out: AudioNode, pick: CrashPick, level: number,
  isPart = false, fadeS = CRASH_FADE_S, event?: CrashEvent): string {
  const buffer = pick.tier === 'layer' ? LAYER_BANK[pick.key] : BANK[pick.key];
  if (!buffer) return 'nobuffer';
  let why = '';
  while (VOICES.length >= MAX_CRASH_VOICES) {
    const firstPart = VOICES.findIndex((voice) => voice.isPart);
    if (isPart && firstPart < 0) return 'cap';
    why = 'took';
    fadeOut(ctx, VOICES.splice(firstPart >= 0 ? firstPart : 0, 1)[0], ctx.currentTime);
  }
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = pick.rate;
  // (the level rides on a second gain that follows the distance)
  const follow = event ? followOf(ctx, gain, out, event, level) : null;
  const heard = pick.gain * (follow ? 1 : level) * CRASH_MASTER;
  const endAt = ctx.currentTime + buffer.duration / pick.rate;
  gain.gain.setValueAtTime(heard, ctx.currentTime);
  // (the file rings out, then fades over its last CRASH_FADE_S: no crash cuts out)
  gain.gain.setValueAtTime(heard, Math.max(ctx.currentTime, endAt - fadeS));
  gain.gain.linearRampToValueAtTime(0, endAt);
  source.connect(gain);
  if (!follow) gain.connect(out);
  const voice = { source, gain, isPart, follow };
  VOICES.push(voice);
  source.addEventListener('ended', () => {
    const index = VOICES.indexOf(voice);
    if (index >= 0) VOICES.splice(index, 1);
    source.disconnect();
    gain.disconnect();
    follow?.gain.disconnect();
  });
  source.start(ctx.currentTime);
  return why;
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
  if (bankState !== 'ready') {
    for (const event of events) reportEvent(event, event.size, 'bank');
    return;
  }
  for (const event of events) playEvent(ctx, event.isOwn ? own : world, event);
}

/**
 * Notes a crash or part event on the phone report's sound line (ui/report.ts).
 * @param event the event
 * @param size its size, m/s
 * @param why '' when a voice started, else why none did
 * @param tier what it played
 */
export function reportEvent(event: CrashEvent, size: number, why: string, tier = ''): void {
  const family: ReportFamily = event.layer ? 'layer' : event.part ? 'part' : 'crash';
  const partName = event.part ? event.part.kind + ' ' + event.part.why : '';
  const what = event.layer ? event.layer + (event.tag ?? '')
    : (partName || tier || event.kind || 'crash');
  noteReportSound(family, what, size, why);
}

/**
 * Plays one event: a layer alone, or a crash (the car's own sound by its size, the object's layer
 * with it, the bits falling after a big one).
 * @param ctx the audio context
 * @param out the node it plays into
 * @param event the event
 */
function playEvent(ctx: BaseAudioContext, out: AudioNode, event: CrashEvent): void {
  // (a layer is never a crash)
  if (event.layer) {
    playLayerAlone(ctx, out, event);
    return;
  }
  const pick = event.part ? pickPart(event.part)
    : pickCrash(event.size, event.kind, event.isWheelHit, event.isKnock, event.trimDb);
  if (!pick) {
    reportEvent(event, event.size, event.part ? 'nopart' : 'floor');
    return;
  }
  const level = event.isOwn ? 1 : crashNearness(event.distanceM, event.size);
  if (level <= 0.01) {
    reportEvent(event, event.size, 'far');
    return;
  }
  reportEvent(event, event.size, playOne(ctx, out, pick, level, !!event.part, CRASH_FADE_S, event),
    pick.tier);
  playHitLayer(ctx, out, event);
  if (!event.part && !event.noBits && event.size >= CRASH_BITS.from) {
    scatterBits(ctx, out, level, CRASH_BITS.key, event);
  }
  CRASH_LOG.push({ ...pick, size: event.size, kind: event.kind, isOwn: event.isOwn,
    level: pick.gain * level * CRASH_MASTER });
  if (CRASH_LOG.length > 64) CRASH_LOG.shift();
}

/**
 * Whether a layer is a loose object's own hit that takes the oldest voice when they are full, as
 * a car crash does, instead of being dropped (?chevronsound: a chevron's hit was silent under four
 * car crashes).
 * @param event the layer's event
 * @returns true for a loose object's hit with the switch on
 */
function isLooseHit(event: CrashEvent): boolean {
  return FIX.chevronsound && event.tag !== undefined && event.tag !== '';
}

/**
 * Plays one object's layer: its material's recording at the crash's own distance
 * level, a hard start and a quick fade-out, through the same voice cap as the crashes (a layer
 * never takes a car crash's voice).
 * @param ctx the audio context
 * @param out the node it plays into
 * @param event the crash or the layer
 * @param material the material
 */
function playLayer(ctx: BaseAudioContext, out: AudioNode, event: CrashEvent,
  material: MaterialId): void {
  const pick = pickLayer(material, event.size, event.layerKey, event.trimDb);
  const name = material + (event.tag ?? '');
  if (!pick || !LAYER_BANK[pick.key]) {
    // (a material with no recording - concrete, plastic - asks for no sound)
    if (MATERIAL_LAYER[material].keys.length) {
      noteReportSound('layer', name, event.size, pick ? 'nobuffer' : 'floor');
    }
    return;
  }
  const level = event.isOwn ? 1 : crashNearness(event.distanceM, event.size);
  if (level <= 0.01) {
    noteReportSound('layer', name, event.size, 'far');
    return;
  }
  noteReportSound('layer', name, event.size, playOne(ctx, out, {
    key: pick.key, gain: pick.gain, rate: 1, tier: 'layer' }, level, !isLooseHit(event),
    LAYER_FADE_S, event));
  playLayerExtras(ctx, out, event, material, pick, level);
  CRASH_LOG.push({ key: 'layer:' + pick.key, gain: pick.gain, rate: 1, tier: 'layer:' + material,
    size: event.size, kind: event.kind, isOwn: event.isOwn,
    level: pick.gain * level * CRASH_MASTER });
  if (CRASH_LOG.length > 64) CRASH_LOG.shift();
}

/**
 * What comes with a layer: a tree's leaves, and now and then a big hit's extra (a bush's plywood).
 * @param ctx the audio context
 * @param out the node it plays into
 * @param event the crash or the layer
 * @param material the material
 * @param pick the layer's own pick
 * @param level 0..1 by distance
 */
function playLayerExtras(ctx: BaseAudioContext, out: AudioNode, event: CrashEvent,
  material: MaterialId, pick: { key: string; gain: number }, level: number): void {
  const spec = MATERIAL_LAYER[material];
  const extras = [...(spec.plus ?? [])];
  if (spec.rare && event.size >= spec.rare.from && layerRandom() < spec.rare.chance) {
    extras.push(spec.rare.key);
  }
  for (const key of extras) {
    const gain = pick.gain * (LAYER_TRIM[key] ?? 1) / (LAYER_TRIM[pick.key] ?? 1);
    playOne(ctx, out, { key, gain, rate: 1, tier: 'layer' }, level, true, LAYER_FADE_S, event);
    // (logged only when its recording is loaded: the log counts the sounds that start)
    if (LAYER_BANK[key]) {
      CRASH_LOG.push({ key: 'layer:' + key, gain, rate: 1, tier: 'layer+' + material,
        size: event.size, kind: event.kind, isOwn: event.isOwn,
        level: gain * level * CRASH_MASTER });
    }
  }
}

/**
 * A layer that is its own event (the glass, the roll's crunch, a loose object's hit, a fence).
 * @param ctx the audio context
 * @param out the node it plays into
 * @param event the event
 */
function playLayerAlone(ctx: BaseAudioContext, out: AudioNode, event: CrashEvent): void {
  if (event.layer) playLayer(ctx, out, event, event.layer);
}

/**
 * The object's own sound for a car's hit: by the kind it struck; a loose object's
 * comes from its own hit instead (crashqueue.ts noteObjectHit).
 * @param ctx the audio context
 * @param out the node it plays into
 * @param event the crash
 */
function playHitLayer(ctx: BaseAudioContext, out: AudioNode, event: CrashEvent): void {
  if (event.part || event.isWheelHit || !event.kind || event.noLayer
    || CRASH_LOOSE_KINDS.has(event.kind)) return;
  const material = materialOf(event.kind, event.size);
  if (material !== 'none') playLayer(ctx, out, event, material);
}

/** One car sliding on a hard thing this frame. */
export interface ScrapeEvent {
  // the car (a voice follows it while it keeps scraping)
  key: object;
  speed: number;
  isOwn: boolean;
  distanceM: number;
  // a loose part sliding: the quiet part scrape (crashtable.ts CRASH_PARTS), its own voices
  isPart?: boolean;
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
  const cars = scrapes.filter((scrape) => !scrape.isPart).slice(0, CRASH_SCRAPE.maxVoices);
  const bits = scrapes.filter((scrape) => scrape.isPart).slice(0, CRASH_PARTS.slideVoices);
  for (const scrape of [...cars, ...bits]) {
    const across = Math.max(0, Math.min(1, (scrape.speed - CRASH_SCRAPE.speedFrom) / span));
    const near = scrape.isOwn ? 1 : crashNearness(scrape.distanceM, scrape.speed, true);
    if (near <= 0.01) continue;
    let voice = SCRAPE_VOICES.get(scrape.key);
    if (!voice) {
      voice = startScrape(ctx, scrape.isOwn ? own : world, scrape.isOwn) ?? undefined;
      if (!voice) continue;
      SCRAPE_VOICES.set(scrape.key, voice);
    }
    const [low, high] = CRASH_SCRAPE.gain;
    const level = (low + (high - low) * across) * near * (scrape.isPart ? CRASH_PARTS.slideK : 1);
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

const bitsRandom = audioRandom;
const between = (range: [number, number]): number =>
  range[0] + (range[1] - range[0]) * bitsRandom();

/**
 * Scatters a few grains of small metal bits falling after a big crash (crashtable.ts CRASH_BITS):
 * random grains, delays, pitches and levels, each with a quick fade in and out.
 * @param ctx the audio context
 * @param out the node they play into
 * @param level 0..1 on top of the grain's gain (the crash's distance)
 * @param key the recording (the manifest's bits key)
 * @param event the crash they fall after (they follow its place)
 */
export function scatterBits(ctx: BaseAudioContext, out: AudioNode, level: number,
  key: string, event?: CrashEvent): void {
  const bits = BITS_BANK[key];
  if (!bits || !bits.grains.length) return;
  const count = Math.round(between(CRASH_BITS.count));
  for (let grain = 0; grain < count; grain++) {
    const [start, length] = bits.grains[Math.floor(bitsRandom() * bits.grains.length)];
    const rate = between(CRASH_BITS.rate), source = ctx.createBufferSource();
    const gain = ctx.createGain(), follow = event ? followOf(ctx, gain, out, event, level) : null;
    const heard = between(CRASH_BITS.gain) * (follow ? 1 : level) * CRASH_MASTER;
    const when = ctx.currentTime + between(CRASH_BITS.delayS), fade = CRASH_BITS.fadeS;
    const lasts = length / rate;
    source.buffer = bits.buffer;
    source.playbackRate.value = rate;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(heard, when + 0.004);
    gain.gain.setValueAtTime(heard, when + Math.max(0.004, lasts - fade));
    gain.gain.linearRampToValueAtTime(0, when + lasts);
    source.connect(gain);
    if (!follow) gain.connect(out);
    const voice = { source, gain, isPart: true, follow };
    if (follow) {
      GRAINS.push(voice);
      if (GRAINS.length > GRAINS_MAX) GRAINS.shift();
    }
    source.addEventListener('ended', () => {
      const slot = GRAINS.indexOf(voice);
      if (slot >= 0) GRAINS.splice(slot, 1);
      source.disconnect();
      gain.disconnect();
      follow?.gain.disconnect();
    });
    source.start(when, start, length);
  }
}

onAudioReset(() => {
  VOICES.length = 0;
  GRAINS.length = 0;
  SCRAPE_VOICES.clear();
  for (const key of Object.keys(BANK)) delete BANK[key];
  for (const key of Object.keys(BITS_BANK)) delete BITS_BANK[key];
  for (const key of Object.keys(LAYER_BANK)) delete LAYER_BANK[key];
  bankState = 'idle';
});
