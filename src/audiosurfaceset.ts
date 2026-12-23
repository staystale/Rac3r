// audiosurfaceset.ts - THE SURFACES' SOURCE SETS for the variation engine (owner 12-07, passed
// 12-08): each ground has its OWN varied loop (audiosurfacevar.ts) over its own recordings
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
  gravel: AudioBuffer; grass: AudioBuffer; roll: AudioBuffer | null; snow: AudioBuffer[];
  ice: AudioBuffer[];
  more: { gravel: AudioBuffer[]; dirt: AudioBuffer[]; grass: AudioBuffer[]; snow: AudioBuffer[];
    sand: AudioBuffer[]; mud: AudioBuffer[]; ping: AudioBuffer | null; thud: AudioBuffer | null;
    // (?soundvariants: the extra ice bands, mud beds and tarmac rolls)
    extra: { ice: AudioBuffer[]; mudBed: AudioBuffer[]; roll: AudioBuffer[] } };
}
/** The sets of a context. */
export interface SurfaceSets {
  loops: Record<SurfaceKey, VariedLoop>; snow: VariedLoop[]; ice: VariedLoop[];
  // the tarmac roll over its recordings (?soundvariants; null: the single roll voice plays)
  roll: VariedLoop | null;
  stones: StoneClock; ctx: BaseAudioContext; out: AudioNode; ping: AudioBuffer | null;
  thud: AudioBuffer | null; mud: AudioBuffer[]; mudAt: number; lastMud: number;
}

// dB: the grass-2 recording (matched to the grass loop's level) played as a gravel source; and
// the sand-2 recording (the gravel's level) blended quietly into dirt and grass
const GRASS_AS_GRAVEL_DB = -6.4, SAND_QUIET_DB = -8;
// MUD: one squelch at a time over the mud bed, every MUD_GAP_S at random (sooner the faster and the
// more the wheels slip); pitch +-MUD_PITCH, level MUD_GAIN rising with the speed (to MUD_FULL_MS)
// and the slip
const MUD_GAP_S = [0.3, 1.4], MUD_MIN_MS = 1.5, MUD_PITCH = 0.1, MUD_GAIN = 0.4, MUD_FULL_MS = 15;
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
    ...more.gravel.slice(2).map((buffer) => ({ buffer, trimDb: GRASS_AS_GRAVEL_DB })),
    ...more.sand.map((buffer) => ({ buffer }))];
  const quiet = more.sand.map((buffer) => ({ buffer, trimDb: SAND_QUIET_DB }));
  const loops: Record<SurfaceKey, VariedLoop> = {
    gravel: makeVaried(ctx, out, gravel),
    dirt: makeVaried(ctx, out, [files.gravel, ...more.dirt, ...quiet]),
    sand: makeVaried(ctx, out, [files.gravel, ...more.sand]),
    grass: makeVaried(ctx, out, [files.grass, ...more.grass, ...quiet]),
    mud: makeVaried(ctx, out, [files.grass, ...more.extra.mudBed]),
  };
  return { loops, ctx, out, ping: more.ping, thud: more.thud, stones: { nextAt: 0 },
    mud: more.mud, mudAt: 0, lastMud: -1,
    snow: files.snow.map((buffer) => makeVaried(ctx, out, [buffer, ...more.snow], SNOW_VOICES)),
    ice: files.ice.map((buffer, band) => makeVaried(ctx, out,
      more.extra.ice[band] ? [buffer, more.extra.ice[band]] : [buffer], SNOW_VOICES)),
    roll: files.roll && more.extra.roll.length
      ? makeVaried(ctx, out, [files.roll, ...more.extra.roll]) : null };
}

/**
 * Which loop a surface plays on.
 * @param surfId the surface id
 * @param isGravel true when it sounds as gravel (else grass)
 * @returns the key
 */
export function surfaceKeyOf(surfId: string, isGravel: boolean): SurfaceKey {
  if (isGravel) {
    const dirty = surfId === 'dirt' || surfId === 'salt'
      || surfId === 'saltlake';
    return dirty ? 'dirt' : surfId === 'sand' ? 'sand' : 'gravel';
  }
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
 * @param slip 0..1: how hard the wheels slide (the mud squelches more)
 */
export function stepSurfaceSets(sets: SurfaceSets, key: SurfaceKey | null, level: number,
  rate: number, speed: number, now: number, glideS: number, rnd: () => number, slip = 0): void {
  for (const name of Object.keys(sets.loops) as SurfaceKey[]) {
    stepVaried(sets.loops[name], name === key ? level : 0, rate, now, glideS, rnd, speed);
  }
  const stone = stepStones(sets.stones, now, speed, key === 'gravel' || key === 'dirt', rnd);
  const buffer = stone && (stone.isPing ? sets.ping : sets.thud);
  if (stone && buffer) playOnce(sets, buffer, stone.rate, stone.gain, now);
  stepMud(sets, key === 'mud', level, speed, slip, now, rnd);
}

/**
 * Plays a buffer once.
 * @param sets the sets
 * @param buffer the sound
 * @param rate the playback rate
 * @param gain the level
 * @param now audio clock time
 */
function playOnce(sets: SurfaceSets, buffer: AudioBuffer, rate: number, gain: number,
  now: number): void {
  const source = sets.ctx.createBufferSource(), level = sets.ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  level.gain.value = gain;
  source.connect(level);
  level.connect(sets.out);
  source.start(now);
  source.addEventListener('ended', () => { source.disconnect(); level.disconnect(); });
}

/**
 * The mud's squelches: a random one of the events (not the last one again) every MUD_GAP_S, sooner
 * the faster you go, over the mud bed; none while the car is nearly still.
 * @param sets the sets
 * @param isOnMud true on mud
 * @param level the ground loop's level (0 when nothing rolls)
 * @param speed m/s
 * @param now audio clock time
 * @param rnd a random number 0..1 each call
 */
function stepMud(sets: SurfaceSets, isOnMud: boolean, level: number, speed: number, slip: number,
  now: number, rnd: () => number): void {
  if (!isOnMud || level <= 0 || speed < MUD_MIN_MS || !sets.mud.length) {
    sets.mudAt = 0;
    return;
  }
  const busy = Math.max(0.25, 1 - speed / 25 - 0.4 * slip);
  const gap = MUD_GAP_S[0] + (MUD_GAP_S[1] - MUD_GAP_S[0]) * rnd() * busy;
  if (sets.mudAt === 0) sets.mudAt = now + gap;
  if (now < sets.mudAt) return;
  sets.mudAt = now + gap;
  let index = Math.floor(rnd() * sets.mud.length) % sets.mud.length;
  if (index === sets.lastMud) index = (index + 1) % sets.mud.length;
  sets.lastMud = index;
  const gain = MUD_GAIN * (0.6 + 0.4 * Math.min(1, speed / MUD_FULL_MS)) * (1 + 0.5 * slip)
    * (0.85 + 0.3 * rnd());
  playOnce(sets, sets.mud[index], 1 + (rnd() * 2 - 1) * MUD_PITCH, gain, now);
}
