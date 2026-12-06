// audiodistance.ts - THE ONE DISTANCE LAW OF THE GAME'S SOUNDS (?sounddist, owner 12-06: "all
// sounds should be volume scaled by proximity to your car / their volume - louder sounds travel
// further"). Every positional sound gives its LOUDNESS in dB (0 dB = a light tap) and its
// distance; gainAt answers how much of it is heard and how dull it sounds. Louder = further:
//   reach R = REACH_0DB_M x 10^(dB / 20)  (a light tap 20 m, +6 dB twice as far)
//   gain: 1 inside the NEAR radius (R / 10, or a source's own nearM, e.g. a crowd's standing off
//   the road), then NEAR / distance (inverse distance: -6 dB a doubling), then a fade to 0 over the
//   last 30 % of R, and nothing from R
//   cutoffHz: the air takes the highs: 4200 Hz beside you down to 1400 Hz at R.
// The sound's own level (a crash's pick gain, the siren's SIREN_GAIN) stays on top of this.
// Not positional, so not here: your own car's engine, road sounds, wind, rain, the menu, the
// stadium start's crowd.

/** m: how far a 0 dB sound is heard. */
export const REACH_0DB_M = 20;
/** The near radius as a share of the reach, and the share of the reach the fade takes. */
const NEAR_SHARE = 0.1, FADE_SHARE = 0.3;
/** Hz: the low-pass beside the source and at the edge of its reach. */
export const BRIGHT_NEAR_HZ = 4200, BRIGHT_FAR_HZ = 1400;

/** How a sound is heard from a distance. */
export interface Heard { gain: number; cutoffHz: number }

// the loudness of the sounds (dB; the owner tunes by ear)
/** The police siren: heard about 250 m. */
export const SIREN_DB = 22;
/** A crash by its size (m/s of impact, damage.ts): 1.5 is a tap (0 dB), 16 a heavy crash. */
export const CRASH_SIZE_MIN = 1.5, CRASH_SIZE_MAX = 16, CRASH_DB_MAX = 24;
/** Another car's scrape by its sliding speed (m/s, audiocrash.ts CRASH_SCRAPE). */
export const SCRAPE_SPEED_MIN = 3, SCRAPE_SPEED_MAX = 30, SCRAPE_DB_MAX = 12;
/** A crowd beside the road (rally spectators, a grandstand's edge): heard 40 m, full to 20 m. */
export const CROWD_DB = 6, CROWD_NEAR_M = 20;

/**
 * Where a loudness is heard to: its reach.
 * @param loudDb the source's loudness, dB (0 = a light tap)
 * @returns metres
 */
export function reachOf(loudDb: number): number {
  return REACH_0DB_M * 10 ** (loudDb / 20);
}

/**
 * The loudness that reaches a distance (the inverse of reachOf).
 * @param reachM metres
 * @returns dB
 */
export function loudnessFor(reachM: number): number {
  return 20 * Math.log10(reachM / REACH_0DB_M);
}

/**
 * How much of a sound is heard at a distance, and how dull.
 * @param distM metres from you to the source
 * @param loudDb the source's loudness, dB
 * @param nearM the radius inside which it is at full level (default a tenth of its reach)
 * @param out an object to fill (no allocation per frame), else a new one
 * @returns gain 0..1 (0 from the reach) and the low-pass cutoff, Hz
 */
export function gainAt(distM: number, loudDb: number, nearM?: number,
  out: Heard = { gain: 0, cutoffHz: BRIGHT_FAR_HZ }): Heard {
  const reach = reachOf(loudDb), near = nearM ?? reach * NEAR_SHARE;
  const dist = Number.isFinite(distM) ? Math.max(0, distM) : Infinity;
  let gain = 0;
  if (dist < reach) {
    gain = dist <= near ? 1 : near / dist;
    const fadeFrom = reach * (1 - FADE_SHARE);
    if (dist > fadeFrom) gain *= (reach - dist) / (reach - fadeFrom);
  }
  out.gain = gain;
  out.cutoffHz = BRIGHT_NEAR_HZ - (BRIGHT_NEAR_HZ - BRIGHT_FAR_HZ) * Math.min(1, dist / reach);
  return out;
}

/**
 * A crash's loudness by its size.
 * @param size the impact, m/s
 * @returns dB, 0 at CRASH_SIZE_MIN up to CRASH_DB_MAX at CRASH_SIZE_MAX
 */
export function crashDb(size: number): number {
  const unit = (size - CRASH_SIZE_MIN) / (CRASH_SIZE_MAX - CRASH_SIZE_MIN);
  return CRASH_DB_MAX * Math.max(0, Math.min(1, unit));
}

/**
 * A scrape's loudness by its sliding speed.
 * @param speed m/s
 * @returns dB, 0 at SCRAPE_SPEED_MIN up to SCRAPE_DB_MAX at SCRAPE_SPEED_MAX
 */
export function scrapeDb(speed: number): number {
  const unit = (speed - SCRAPE_SPEED_MIN) / (SCRAPE_SPEED_MAX - SCRAPE_SPEED_MIN);
  return SCRAPE_DB_MAX * Math.max(0, Math.min(1, unit));
}
