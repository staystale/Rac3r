// audiowaterbed.ts - THE WATER BEDS (?watersplash; owner picks 12-08): the CRAWL loop (crawl-5, a
// wade through a small river) that plays while your wheels are in water at a walking pace, the
// speed where only the bow wave shows; and the FORD slot, the bed of a long wade at speed. The
// FORD bed is the crawl loop alone until the owner picks the ford sound (the mix of the puddle
// splashes over the crawl: _listen/splash-b/): then WATER_BEDS.ford names that file and nothing
// else changes. Each bed is one looping voice that fades in and out with its level, started on the
// first need and let go after IDLE_FREE_S of silence.
/** The beds: the sound file (an sfx id) and its level in dB at level 1. */
export const WATER_BEDS: Record<string, { file: string; gainDb: number }> = {
  crawl: { file: 'splash-crawl', gainDb: -3 },
  // (the owner picks FORD from _listen/splash-b/: until then the crawl loop, +6 dB for the ford
  // level the old ford loops had)
  ford: { file: 'splash-crawl', gainDb: 3 },
};
// s: the level follows its target with this time constant; s of silence after which a voice goes
const FOLLOW_TC_S = 0.15, IDLE_FREE_S = 3;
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
        source.start(0, Math.random() * buffer.duration);
        voice = { source, gain, lastLoudAt: now };
        voices.set(kind, voice);
      }
      if (level >= QUIET) voice.lastLoudAt = now;
      voice.gain.gain.setTargetAtTime(level < QUIET ? 0 : level * 10 ** (bed.gainDb / 20), now,
        FOLLOW_TC_S);
      if (now - voice.lastLoudAt > IDLE_FREE_S) {
        voice.source.stop();
        voice.source.disconnect();
        voice.gain.disconnect();
        voices.delete(kind);
      }
    },
  };
}
