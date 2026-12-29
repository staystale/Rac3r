// audiohomeplan.ts - THE HOME SOUNDS' MIXING PLAN as plain functions (docs/specs/home-sounds.md;
// audiohomes.ts plays it, tools/homesoundcheck.mjs checks it without a browser): the day and night
// share of an hour, which take a one-shot plays, when the next one comes, and how a bed's clips
// cross-fade in turn. No Web Audio in here: everything takes the random stream as a parameter.

/** One one-shot kind: groups of takes and the ranges every play draws from. */
export interface HomeKind {
  groups: string[][];
  /** how far away it may sound, 0..1 (duller, quieter, an echo is not played live) */
  far: [number, number];
  /** left-right place, 0..1 either side */
  pan: number;
  /** the chance that a play is followed by a quick repeat */
  cluster: number;
  /** played as recorded: no dulling */
  dry?: boolean;
  /** the level range, dB (default: the data's spreadDb) */
  spread?: number;
}
/** One home's one-shot row: level, dB, and the seconds between plays, the least and the most. */
export interface HomeShot { db: number; gap: [number, number] }
/** One home at one time of day. */
export interface HomeSet { beds: { pool: string; db: number }[]; shots: Record<string, HomeShot> }
/** One bed clip: a file, its playback rate and an optional low-pass, Hz. */
export interface HomeClip { file: string; rate?: number; lowpass?: number }
/** The home sounds' data (assets/sound/home/homes.json, written by tools/homesounds.mjs). */
export interface HomesData {
  masterDb: number;
  pitch: number;
  spreadDb: number;
  clusterGapS: [number, number];
  kinds: Record<string, HomeKind>;
  pools: Record<string, HomeClip[]>;
  takes: Record<string, string>;
  homes: Record<string, { day: HomeSet; night: HomeSet }>;
}

// the hours the night comes in (dusk) and goes out (dawn): the share of night ramps over each
const DUSK_FROM_H = 19, DUSK_TO_H = 21, DAWN_FROM_H = 5, DAWN_TO_H = 7;
// the clips' cross-fade: seconds it lasts, and the seconds between two (the least, the most)
const FADE_S: [number, number] = [4, 8], HOLD_S: [number, number] = [8, 25];

/**
 * How much of the night an hour is: 0 by day, 1 at night, a smooth change over dusk and dawn.
 * @param hour the hour of the day, 0..24
 * @returns 0..1
 */
export function nightShare(hour: number): number {
  const ramp = (from: number, until: number): number => {
    const unit = Math.max(0, Math.min(1, (hour - from) / (until - from)));
    return unit * unit * (3 - 2 * unit);
  };
  if (hour >= 12) return ramp(DUSK_FROM_H, DUSK_TO_H);
  return 1 - ramp(DAWN_FROM_H, DAWN_TO_H);
}

/**
 * The files a set needs: its pools' clips and every take of its kinds.
 * @param data the data
 * @param set the home's day or night set
 * @returns the file names (no repeats)
 */
export function filesOfSet(data: HomesData, set: HomeSet): string[] {
  const files = new Set<string>();
  for (const bed of set.beds) for (const clip of data.pools[bed.pool] ?? []) files.add(clip.file);
  for (const kind of Object.keys(set.shots)) {
    for (const group of data.kinds[kind]?.groups ?? []) for (const take of group) {
      if (data.takes[take]) files.add(data.takes[take]);
    }
  }
  return [...files];
}

/**
 * Which periods' files a clock hour wants loaded: the one it is in, and the next from 90 minutes
 * before the change begins (so the home never waits for a file at dusk or dawn).
 * @param hour the hour of the day
 * @returns the periods
 */
export function periodsWanted(hour: number): ('day' | 'night')[] {
  const share = nightShare(hour);
  const wanted: ('day' | 'night')[] = [];
  if (share < 1) wanted.push('day');
  if (share > 0) wanted.push('night');
  const toNight = hour >= DUSK_FROM_H - 1.5 && hour < DUSK_FROM_H;
  const toDay = hour >= DAWN_FROM_H - 1.5 && hour < DAWN_FROM_H;
  if (toNight && !wanted.includes('night')) wanted.push('night');
  if (toDay && !wanted.includes('day')) wanted.push('day');
  return wanted;
}

/** What a kind remembers between plays: its group, the take last played in each, the turn. */
export interface KindState {
  group: number; last: Record<number, string>; nextAtS: number; quick: boolean;
}

/**
 * A fresh kind state, its first play at a random time within half its gap (so a home never starts
 * with all its sounds at once).
 * @param row the kind's row
 * @param nowS the clock, s
 * @param rand random 0..1
 * @returns the state
 */
export function freshKind(row: HomeShot, nowS: number, rand: () => number): KindState {
  return { group: 0, last: {}, nextAtS: nowS + 3 + rand() * row.gap[1] * 0.5, quick: false };
}

/**
 * The take a play uses: a random group (the same group again in a quick repeat), a random take of
 * it, never the one played last in that group.
 * @param kind the kind
 * @param state the kind's state (updated)
 * @param rand random 0..1
 * @returns the take's name
 */
export function pickTake(kind: HomeKind, state: KindState, rand: () => number): string {
  if (!state.quick) state.group = Math.floor(rand() * kind.groups.length);
  const takes = kind.groups[state.group];
  let pick = takes[Math.floor(rand() * takes.length)];
  if (pick === state.last[state.group] && takes.length > 1) {
    pick = takes[(takes.indexOf(pick) + 1) % takes.length];
  }
  state.last[state.group] = pick;
  return pick;
}

/**
 * Schedules the play after this one: a quick repeat now and then (when the kind clusters), else
 * a random gap from the home's range.
 * @param row the home's row
 * @param kind the kind
 * @param data the data (the quick gap range)
 * @param state the kind's state (updated)
 * @param nowS the clock, s
 * @param rand random 0..1
 */
export function scheduleNext(row: HomeShot, kind: HomeKind, data: HomesData, state: KindState,
  nowS: number, rand: () => number): void {
  state.quick = rand() < kind.cluster;
  const [least, most] = state.quick ? data.clusterGapS : row.gap;
  state.nextAtS = nowS + least + rand() * (most - least);
}

/**
 * The random draws of one play.
 * @param kind the kind
 * @param data the data
 * @param rand random 0..1
 * @returns the pitch rate, the level jitter (dB), how far (0..1) and the pan (-1..1)
 */
export function drawPlay(kind: HomeKind, data: HomesData, rand: () => number):
  { rate: number; jitterDb: number; far: number; pan: number } {
  return { rate: 1 + (rand() * 2 - 1) * data.pitch,
    jitterDb: (rand() - 0.5) * (kind.spread ?? data.spreadDb),
    far: kind.far[0] + rand() * (kind.far[1] - kind.far[0]),
    pan: (rand() * 2 - 1) * kind.pan };
}

/** One pool of bed clips: which play, and the cross-fade in progress. */
export interface BedState {
  /** the clip fading in, the one fading out (-1: none), when it began and how long it lasts, s */
  incoming: number; outgoing: number; startS: number; durS: number;
  /** the clip sounding now when no fade runs, and when the next fade is due, s */
  active: number; nextS: number;
}

/**
 * A fresh bed: one random clip sounding, the first fade due in a while.
 * @param clips how many clips the pool has
 * @param nowS the clock, s
 * @param rand random 0..1
 * @returns the state
 */
export function freshBed(clips: number, nowS: number, rand: () => number): BedState {
  return { incoming: -1, outgoing: -1, startS: 0, durS: 1, active: Math.floor(rand() * clips),
    nextS: nowS + HOLD_S[0] + rand() * (HOLD_S[1] - HOLD_S[0]) };
}

/**
 * Advances a bed: starts a fade when one is due (another clip in, the sounding one out, 4 to 8 s),
 * ends it when it is over.
 * @param bed the state (updated)
 * @param clips how many clips the pool has
 * @param nowS the clock, s
 * @param rand random 0..1
 */
export function stepBed(bed: BedState, clips: number, nowS: number, rand: () => number): void {
  if (bed.incoming >= 0 && nowS >= bed.startS + bed.durS) {
    bed.active = bed.incoming;
    bed.incoming = -1;
    bed.outgoing = -1;
    bed.nextS = nowS + HOLD_S[0] + rand() * (HOLD_S[1] - HOLD_S[0]);
  }
  if (bed.incoming < 0 && clips > 1 && nowS >= bed.nextS) {
    let next = Math.floor(rand() * clips);
    if (next === bed.active) next = (next + 1) % clips;
    bed.incoming = next;
    bed.outgoing = bed.active;
    bed.startS = nowS;
    bed.durS = FADE_S[0] + rand() * (FADE_S[1] - FADE_S[0]);
  }
}

/**
 * A clip's level now (equal-power cross-fade).
 * @param bed the bed
 * @param clip the clip's index
 * @param nowS the clock, s
 * @returns 0..1
 */
export function clipGain(bed: BedState, clip: number, nowS: number): number {
  if (bed.incoming < 0) return clip === bed.active ? 1 : 0;
  const phase = Math.min(1, Math.max(0, (nowS - bed.startS) / bed.durS)) * Math.PI / 2;
  if (clip === bed.incoming) return Math.sin(phase);
  if (clip === bed.outgoing) return Math.cos(phase);
  return 0;
}
