// audiosurfaceset.ts - THE SURFACES' SOURCE SETS for the variation engine (?surfacevar=1, owner
// picks 12-07): each ground has its OWN varied loop (audiosurfacevar.ts) over its own recordings
// - gravel: the game's loop + two gravel recordings that suit SLOW driving + the grass-2 one
// (trimmed to the gravel's level); dirt: the gravel loop + its dirt recording; sand: the gravel
// loop (no better one yet); grass: its loop + grass-2; mud: the grass loop (none yet); snow: each
// speed band's loop + the two new snow recordings in the mix. More recordings are more entries.
// Also the rare stones on gravel and dirt.
import { makeVaried, stepStones, stepVaried } from './audiosurfacevar.ts';
import type { StoneClock, VariedLoop, VariedSource } from './audiosurfacevar.ts';

/** The grounds with a loop of their own. */
export type SurfaceKey = 'gravel' | 'dirt' | 'sand' | 'grass' | 'mud';
/** The decoded files the sets are made of. */
export interface SurfaceBuffers {
  gravel: AudioBuffer; grass: AudioBuffer; snow: AudioBuffer[]; ice: AudioBuffer[];
  more: { gravel: AudioBuffer[]; dirt: AudioBuffer[]; grass: AudioBuffer[]; snow: AudioBuffer[];
    ping: AudioBuffer | null; thud: AudioBuffer | null };
}
/** The sets of a context. */
export interface SurfaceSets {
  loops: Record<SurfaceKey, VariedLoop>; snow: VariedLoop[]; ice: VariedLoop[];
  stones: StoneClock; ctx: BaseAudioContext; out: AudioNode; ping: AudioBuffer | null;
  thud: AudioBuffer | null;
}

// dB: the grass-2 recording (matched to the grass loop's level) played as a gravel source
const GRASS_AS_GRAVEL_DB = -6.4;
// voices at once: gravel, dirt, grass 3; the speed bands of snow and ice 2
const SNOW_VOICES = 2;

/**
 * Builds the sets.
 * @param ctx the context
 * @param out the node they play into
 * @param files the decoded files
 * @returns the sets
 */
export function makeSurfaceSets(ctx: BaseAudioContext, out: AudioNode,
  files: SurfaceBuffers): SurfaceSets {
  const more = files.more;
  const slow = (buffer: AudioBuffer): VariedSource => ({ buffer, lowSpeed: true });
  const gravel: VariedSource[] = [{ buffer: files.gravel },
    ...more.gravel.slice(0, 2).map(slow),
    ...more.gravel.slice(2).map((buffer) => ({ buffer, trimDb: GRASS_AS_GRAVEL_DB }))];
  const loops: Record<SurfaceKey, VariedLoop> = {
    gravel: makeVaried(ctx, out, gravel),
    dirt: makeVaried(ctx, out, [files.gravel, ...more.dirt]),
    sand: makeVaried(ctx, out, [files.gravel]),
    grass: makeVaried(ctx, out, [files.grass, ...more.grass]),
    mud: makeVaried(ctx, out, [files.grass]),
  };
  return { loops, ctx, out, ping: more.ping, thud: more.thud, stones: { nextAt: 0 },
    snow: files.snow.map((buffer) => makeVaried(ctx, out, [buffer, ...more.snow], SNOW_VOICES)),
    ice: files.ice.map((buffer) => makeVaried(ctx, out, [buffer], SNOW_VOICES)) };
}

/**
 * Which loop a surface plays on.
 * @param surfId the surface id
 * @param isGravel true when it sounds as gravel (else grass)
 * @returns the key
 */
export function surfaceKeyOf(surfId: string, isGravel: boolean): SurfaceKey {
  if (isGravel) return surfId === 'dirt' ? 'dirt' : surfId === 'sand' ? 'sand' : 'gravel';
  return surfId === 'mud' || surfId === 'thickMud' ? 'mud' : 'grass';
}

/**
 * One frame of the ground loops: the surface under the wheels has its level, the others none;
 * and the stones on gravel and dirt.
 * @param sets the sets
 * @param key the loop of the surface under the car (null: none sounds)
 * @param level its level
 * @param rate the playback rate the speed asks for
 * @param speed m/s
 * @param now audio clock time
 * @param glideS s: how fast the level follows
 * @param rnd a random number 0..1 each call
 */
export function stepSurfaceSets(sets: SurfaceSets, key: SurfaceKey | null, level: number,
  rate: number, speed: number, now: number, glideS: number, rnd: () => number): void {
  for (const name of Object.keys(sets.loops) as SurfaceKey[]) {
    stepVaried(sets.loops[name], name === key ? level : 0, rate, now, glideS, rnd, speed);
  }
  const stone = stepStones(sets.stones, now, speed, key === 'gravel' || key === 'dirt', rnd);
  const buffer = stone && (stone.isPing ? sets.ping : sets.thud);
  if (!stone || !buffer) return;
  const source = sets.ctx.createBufferSource(), gain = sets.ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = stone.rate;
  gain.gain.value = stone.gain;
  source.connect(gain);
  gain.connect(sets.out);
  source.start(now);
  source.addEventListener('ended', () => { source.disconnect(); gain.disconnect(); });
}
