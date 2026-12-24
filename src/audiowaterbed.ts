// audiowaterbed.ts - THE WATER BEDS (owner picks 12-08): the CRAWL loop (crawl-5, a
// wade through a small river) that plays while your wheels are in water at a walking pace, the
// speed where only the bow wave shows; and the FORD slot, the bed of a long wade at speed. The
// FORD bed is the crawl loop at the ford level; the owner's pick (12-08, "sounds probably B4": a
// big entry splash, a quicker run of lower splashes with the bed swelling, an exit splash) is
// played live by render/watersound.ts over it. Each bed is one looping voice that fades in and out
// with its level, started on the first need and let go after IDLE_FREE_S of silence.
import { audioRandom } from './audiorandom.ts';
/** The beds: the sound file (an sfx id) and its level in dB at level 1. */
export const WATER_BEDS: Record<string, { file: string; gainDb: number }> = {
  crawl: { file: 'splash-crawl', gainDb: -3 },
  // (the ford level: the crawl loop +6 dB, the level of the old ford loops)
  ford: { file: 'splash-crawl', gainDb: 3 },
};
// s: the level follows its target with this time constant; s of silence after which a voice goes
const FOLLOW_TC_S = 0.15, IDLE_FREE_S = 3;
// s without a call after which a bed fades by itself (a car up on a bridge or in a tunnel makes no
// spray, so nothing sets its level)
const UNSET_S = 0.3;
// below this level a bed is silent
const QUIET = 0.01;

/** One bed's looping voice. */
interface BedVoice { source: AudioBufferSourceNode; gain: GainNode; lastLoudAt: number }
/** The beds of one context. */
export interface WaterBeds {
  /** sets a bed's level 0..1 (a call each frame: the level is followed smoothly) */
  set(kind: string, level: number): void;
}

/**
 * Builds the beds.
 * @param ctx the context
 * @param out the node they play into
 * @param bufferOf a decoded sfx file by id (undefined until it is in)
 * @returns the beds
 */
export function createWaterBeds(ctx: BaseAudioContext, out: AudioNode,
  bufferOf: (id: string) => AudioBuffer | undefined): WaterBeds {
  const voices = new Map<string, BedVoice>();
  return {
    set(kind, level) {
      const bed = WATER_BEDS[kind];
      if (!bed) return;
      const now = ctx.currentTime;
      let voice = voices.get(kind);
      if (!voice) {
        const buffer = bufferOf(bed.file);
        if (level < QUIET || !buffer) return;
        const source = ctx.createBufferSource(), gain = ctx.createGain();
        source.buffer = buffer;
        source.loop = true;
        gain.gain.value = 0;
        source.connect(gain);
        gain.connect(out);
        source.start(0, audioRandom() * buffer.duration);
        voice = { source, gain, lastLoudAt: now };
        voices.set(kind, voice);
      }
      if (level >= QUIET) voice.lastLoudAt = now;
      const gain = voice.gain.gain;
      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(level < QUIET ? 0 : level * 10 ** (bed.gainDb / 20), now, FOLLOW_TC_S);
      gain.setTargetAtTime(0, now + UNSET_S, FOLLOW_TC_S);
      if (now - voice.lastLoudAt > IDLE_FREE_S) {
        voice.source.stop();
        voice.source.disconnect();
        voice.gain.disconnect();
        voices.delete(kind);
      }
    },
  };
}
