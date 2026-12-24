// audioliquid.ts - THE TYRE AND LIQUID SOUNDS (owner picks 12-06). Real recordings
// (tools/lib/tyreliquidfx.mjs's bake, assets/sound/tyreliquid/, the manifest's "tyreliquid"),
// loaded once on first use with audiosamples.ts's fetchManifest / grabSound. Your own car's go
// into the CAR group, another car's into the WORLD group by its distance (audiocrash.ts
// crashNearness: the one place that is decided).
//  - ONE-SHOTS (liquidqueue.ts notes): a BLOW-OUT (a tyre bursting, flat in half a second), a
//    PUNCTURE (a hit's fast leak: the air blast and its short hiss), a SLOW PUNCTURE's first moment
//    (the blast, quieter), OIL landing from a crash (the splash, LIQUID.spillDelayS after the
//    crash), a RADIATOR BURST (steam). At most LIQUID.maxShots at once; a new one fades the oldest.
//  - LEAK LOOPS (game/liquidsounds.ts reads the cars): a slow tyre leak while it holds air, fading
//    as the tyre empties; a water leak, and an oil leak at LIQUID.oilLeakShare of it, scaled by
//    the leak's rate (one liquid voice a car, the louder of the two). At most LIQUID.maxLeakLoops.
import { fetchManifest, grabSound } from './audiosamples.ts';
import { onAudioReset } from './audioreset.ts';
import { crashNearness } from './audiocrash.ts';
import { fadeAndStop } from './audiofade.ts';
import type { LiquidKind } from './liquidqueue.ts';
import { noteReportSound } from './reportsound.ts';

// where the baked files are (relative to the page)
const SOUND_BASE = 'assets/sound/';

// s into each one-shot where its blast ends and the hiss tail begins, and how fast it settles
const HISS_FROM_S: Partial<Record<string, number>> = { blowout: 0.38, puncture: 0.3,
  slowpunct: 0.28 };
const HISS_SETTLE_S = 0.05;

// THE HISSES (owner 12-13: "all the hisses the same volume ... maybe how it was before to -4 dB"):
// every hiss plays at the level the puncture's tail has at this trim, dB under the files' own level
// (the foreman's reading of "-4 dB"; 0 = the puncture's tail as baked, -10 = the old trim).
// THE ONE NUMBER TO CHANGE.
export const HISS_LEVEL_DB = -4;
// dB each hiss is trimmed from HISS_LEVEL_DB so that all four land on the puncture's tail level
// (the puncture is 0). Measured as played (tools/scratch/_hissmeasure.mjs: the file at the
// context's rate x its LIQUID gain x the trim's settle; the rms of the hiss window: the puncture
// 0.5 s-end, the slow puncture 0.38 s-end, the blow-out 0.48 s-end, the loop whole at full air),
// at trim 0 dB: puncture -39.13, slowpunct -42.40, blowout -31.49, loop -29.87 dBFS. The slow
// leak's rateFloor / air fade stays on top of its level. (The in-game output tap matched: 0.1 dB.)
const HISS_MATCH_DB: Record<string, number> = { puncture: 0, slowpunct: 3.22, blowout: -10.69,
  loop: -9.24 };
/**
 * The linear trim of a hiss.
 * @param name 'puncture', 'slowpunct', 'blowout' or 'loop'
 * @returns the factor
 */
const hissTrim = (name: string): number =>
  10 ** ((HISS_LEVEL_DB + (HISS_MATCH_DB[name] ?? 0)) / 20);
/**
 * The slow tyre-leak loop's gain at full air (game/liquidsounds.ts).
 * @returns the gain
 */
export const tyreLeakGain = (): number => 0.6 * hissTrim('loop');

// THE LEVELS, one table (gain on the baked files, which keep the picked clips' own levels: bursts
// peak 0.6-0.7, the loops 0.35)
export const LIQUID = {
  // one-shots: the blow-out, the puncture, the slow puncture's blast (quieter), the splash, steam
  // (blowout and steam x 0.56 = -5 dB, sound polish pass: they measured +6.6 and +7.4 dB against
  // the i4 at cruise, louder than a heavy crash; now +1.6 and +2.4)
  blowout: 0.56, puncture: 1.0, slowstart: 0.5, splash: 1.0, steam: 0.56,
  // s the oil's splash comes after the crash that spilled it
  spillDelayS: 0.12,
  // loops: a slow tyre leak at full air, a water leak at its fastest rate (the trickle file is
  // quiet: -28 dBFS), an oil leak's share of the water's
  waterLeak: 1.5, oilLeakShare: 0.6,
  // a leak's level runs from this share (the slowest leak) up to 1 (the fastest), by its rate
  rateFloor: 0.3,
  // a tyre leak fades out as the tyre's air falls below this (1 = full)
  airFadeBelow: 0.4,
  // voices at most: one-shots, leak loops
  maxShots: 3, maxLeakLoops: 2,
  // s: a one-shot taken for a new one fades out over this; a loop fades in / out over these
  fadeS: 0.15, loopInS: 0.3, loopOutS: 0.5,
  // s of silence after which a faded-out loop is stopped and freed
  freeS: 1.0,
  // a tanker's spill (owner picks 12-08): the glug loop's level at full flow (a bottle
  // emptying: -30 dB RMS in the file, about 10 dB under an engine at cruise at 1.2), and the gush
  // when the tank splits: 10 dB under the glug (the file is 12.5 dB louder: 1.2 x 0.075), fading
  // over its whole length
  glug: 1.2, tankGush: 0.09,
} as const;

/** One moment to play. */
export interface LiquidEvent { kind: LiquidKind; isOwn: boolean; distanceM: number }
/** One leak to hold a loop for: a car's tyre or liquid, its level 0..1 before the distance. */
export interface LeakEvent { key: object; isTyre: boolean; level: number; isOwn: boolean;
  distanceM: number;
  // a tanker's glug (the bottle emptying): its own recording - game/liquidsounds.ts
  isGlug?: boolean }
/** What was played (tools read it). */
export interface LiquidLogEntry { kind: string; level: number; isOwn: boolean }
export const LIQUID_LOG: LiquidLogEntry[] = [];

const BANK: Record<string, AudioBuffer> = {};
let bankState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';

// after a file fails: how many times the load is tried in all, and the wait between, s
const LOAD_TRIES = 4, LOAD_RETRY_S = 5;
// counts the audio's resets: a retry waiting from before one is dropped
let loadEra = 0;

/**
 * Loads the files; again a little later when one fails.
 * @param ctx the context
 * @param pass which try this is, from 1
 */
function loadBank(ctx: BaseAudioContext, pass = 1): void {
  bankState = 'loading';
  const era = loadEra;
  fetchManifest(SOUND_BASE).then(async (man) => {
    const files = man.tyreliquid;
    if (!files) throw new Error('no tyreliquid in the manifest');
    await Promise.all(Object.entries(files).map(async ([key, rel]) => {
      BANK[key] = await grabSound(ctx, SOUND_BASE, rel);
    }));
    bankState = 'ready';
  }).catch(() => {
    if (era !== loadEra) return;
    if (pass < LOAD_TRIES) {
      setTimeout(() => { if (era === loadEra) loadBank(ctx, pass + 1); }, LOAD_RETRY_S * 1000);
    } else bankState = 'failed';
  });
}

/**
 * Whether the files are loaded (the tools wait for it).
 * @returns true when they are
 */
export function liquidReady(): boolean { return bankState === 'ready'; }

// the baked file and gain of each moment
const SHOT_OF: Record<LiquidKind, { key: string; gain: number }> = {
  blowout: { key: 'blowout', gain: LIQUID.blowout },
  puncture: { key: 'puncture', gain: LIQUID.puncture },
  slowpunct: { key: 'slowstart', gain: LIQUID.slowstart },
  oilspill: { key: 'splash', gain: LIQUID.splash },
  burst: { key: 'steam', gain: LIQUID.steam },
  tankgush: { key: 'spillgush', gain: LIQUID.tankGush },
};

interface Shot { gain: GainNode; source: AudioBufferSourceNode }
const SHOTS: Shot[] = [];

/**
 * Fades a one-shot out and stops it.
 * @param ctx the context
 * @param shot the voice
 */
function fadeShot(ctx: BaseAudioContext, shot: Shot): void {
  // (a straight ramp to nothing: a time constant would leave 5 % to be cut)
  const now = ctx.currentTime;
  shot.gain.gain.cancelScheduledValues(now);
  shot.gain.gain.setValueAtTime(shot.gain.gain.value, now);
  shot.gain.gain.linearRampToValueAtTime(0, now + LIQUID.fadeS);
  shot.source.stop(now + LIQUID.fadeS + 0.02);
}

/**
 * Makes room for a one-shot: the oldest is faded out when they are all in use.
 * @param ctx the context
 * @param kind the moment that is starting (the phone report's sound line)
 */
function takeShotVoice(ctx: BaseAudioContext, kind: string): void {
  const took = SHOTS.length >= LIQUID.maxShots;
  if (took) fadeShot(ctx, SHOTS.shift()!);
  noteReportSound('liquid', kind, 0, took ? 'took' : '');
}

/**
 * Plays this frame's moments: yours into `own`, another car's into `world` by its distance.
 * @param ctx the audio context
 * @param own the CAR group's node
 * @param world the WORLD group's node
 * @param events the moments
 */
export function playLiquid(ctx: BaseAudioContext, own: AudioNode, world: AudioNode,
  events: LiquidEvent[]): void {
  if (bankState === 'idle') loadBank(ctx);
  if (bankState !== 'ready') {
    for (const event of events) noteReportSound('liquid', event.kind, 0, 'bank');
    return;
  }
  for (const event of events) {
    const pick = SHOT_OF[event.kind], buffer = BANK[pick.key];
    const near = event.isOwn ? 1 : crashNearness(event.distanceM);
    if (!buffer || near <= 0.01) {
      noteReportSound('liquid', event.kind, 0, buffer ? 'far' : 'nobuffer');
      continue;
    }
    takeShotVoice(ctx, event.kind);
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = pick.gain * near;
    const tailFrom = HISS_FROM_S[event.kind];
    if (tailFrom !== undefined) {
      const tailAtS = ctx.currentTime + tailFrom;
      gain.gain.setValueAtTime(pick.gain * near, tailAtS);
      gain.gain.setTargetAtTime(pick.gain * near * hissTrim(event.kind), tailAtS,
        HISS_SETTLE_S);
    }
    source.connect(gain);
    gain.connect(event.isOwn ? own : world);
    source.start(ctx.currentTime + (event.kind === 'oilspill' ? LIQUID.spillDelayS : 0));
    if (event.kind === 'tankgush') {
      // (it fades out smoothly over its length: never stops dead)
      gain.gain.setValueAtTime(pick.gain * near, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + buffer.duration);
    }
    const shot = { gain, source };
    SHOTS.push(shot);
    source.addEventListener('ended', () => {
      const index = SHOTS.indexOf(shot);
      if (index >= 0) SHOTS.splice(index, 1);
      source.disconnect();
      gain.disconnect();
    });
    LIQUID_LOG.push({ kind: event.kind, level: pick.gain * near, isOwn: event.isOwn });
    if (LIQUID_LOG.length > 64) LIQUID_LOG.shift();
  }
}

interface LeakVoice { source: AudioBufferSourceNode; gain: GainNode; idleS: number }
// a voice for each car's tyre leak, and each car's liquid leak
const TYRE_VOICES = new Map<object, LeakVoice>();
const LIQUID_VOICES = new Map<object, LeakVoice>();
/** The leak loops' levels last set (tools read it). */
export const LEAK_LEVELS = { tyre: 0, liquid: 0, voices: 0 };

/**
 * Starts a leak loop (silent), at a random point of the file.
 * @param ctx the audio context
 * @param out where it plays
 * @param buffer the loop
 * @returns the voice
 */
function startLeakLoop(ctx: BaseAudioContext, out: AudioNode, buffer: AudioBuffer): LeakVoice {
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  gain.gain.value = 0;
  source.connect(gain);
  gain.connect(out);
  source.start(ctx.currentTime, (ctx.currentTime * 7.31) % buffer.duration);
  return { source, gain, idleS: 0 };
}

/**
 * The leak's name on the phone report's sound line.
 * @param leak the leak
 * @returns its name
 */
function leakName(leak: LeakEvent): string {
  return leak.isTyre ? 'tyre' : leak.isGlug ? 'glug' : 'liquid';
}

/**
 * Holds one leak's loop: its voice started if new, its level set (by the leak, its distance).
 * @param ctx the audio context
 * @param out where a new voice plays
 * @param leak the leak
 * @param now audio clock time, s
 * @returns true when the leak is heard
 */
function holdLeak(ctx: BaseAudioContext, out: AudioNode, leak: LeakEvent, now: number): boolean {
  const voices = leak.isTyre ? TYRE_VOICES : LIQUID_VOICES;
  const buffer = BANK[leak.isTyre ? 'slowleak' : leak.isGlug ? 'spillglug' : 'trickle'];
  const near = leak.isOwn ? 1 : crashNearness(leak.distanceM);
  if (!buffer || near <= 0.01 || leak.level <= 0) {
    if (leak.level > 0) noteReportSound('leak', leakName(leak), 0, buffer ? 'far' : 'nobuffer');
    return false;
  }
  let voice = voices.get(leak.key);
  if (!voice) {
    voice = startLeakLoop(ctx, out, buffer);
    voices.set(leak.key, voice);
    noteReportSound('leak', leakName(leak), 0);
  }
  const level = leak.level * near;
  voice.idleS = 0;
  voice.gain.gain.setTargetAtTime(level, now, LIQUID.loopInS / 3);
  if (leak.isTyre) LEAK_LEVELS.tyre = Math.max(LEAK_LEVELS.tyre, level);
  else LEAK_LEVELS.liquid = Math.max(LEAK_LEVELS.liquid, level);
  return true;
}

/**
 * One frame of the leak loops: each leak heard has a voice, fading in to its level (by its rate,
 * its air, its distance); one that is gone fades out and is freed. At most maxLeakLoops of the
 * leaks given (the caller sorts them, nearest first).
 * @param ctx the audio context
 * @param own the CAR group's node
 * @param world the WORLD group's node
 * @param leaks the leaks running now
 * @param frameS the frame's length, s
 */
export function updateLeaks(ctx: BaseAudioContext, own: AudioNode, world: AudioNode,
  leaks: LeakEvent[], frameS: number): void {
  if (bankState === 'idle') loadBank(ctx);
  if (bankState !== 'ready') return;
  const now = ctx.currentTime, seenTyre = new Set<object>(), seenLiquid = new Set<object>();
  LEAK_LEVELS.tyre = LEAK_LEVELS.liquid = 0;
  for (const leak of leaks.slice(0, LIQUID.maxLeakLoops)) {
    if (holdLeak(ctx, leak.isOwn ? own : world, leak, now)) {
      (leak.isTyre ? seenTyre : seenLiquid).add(leak.key);
    }
  }
  LEAK_LEVELS.voices = seenTyre.size + seenLiquid.size;
  for (const [voices, seen] of [[TYRE_VOICES, seenTyre], [LIQUID_VOICES, seenLiquid]] as const) {
    for (const [key, voice] of voices) {
      if (seen.has(key)) continue;
      voice.gain.gain.setTargetAtTime(0, now, LIQUID.loopOutS / 3);
      voice.idleS += frameS;
      if (voice.idleS > LIQUID.freeS) {
        voice.source.stop();
        voice.source.disconnect();
        voice.gain.disconnect();
        voices.delete(key);
      }
    }
  }
}

/**
 * Fades out and stops every one-shot and leak loop (a RESTART).
 * @param fadeS the fade's length, s
 */
export function flushLiquids(fadeS: number): void {
  for (const shot of SHOTS.splice(0, SHOTS.length)) {
    fadeAndStop(shot.source, shot.gain, shot.source.context.currentTime, fadeS);
  }
  for (const voices of [TYRE_VOICES, LIQUID_VOICES]) {
    for (const voice of voices.values()) {
      fadeAndStop(voice.source, voice.gain, voice.source.context.currentTime, fadeS);
      voice.source.addEventListener('ended', () => {
        voice.source.disconnect();
        voice.gain.disconnect();
      });
    }
    voices.clear();
  }
}

onAudioReset(() => {
  loadEra++;
  SHOTS.length = 0;
  TYRE_VOICES.clear();
  LIQUID_VOICES.clear();
  for (const key of Object.keys(BANK)) delete BANK[key];
  bankState = 'idle';
});
