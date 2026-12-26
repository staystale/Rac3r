// core/codriver.ts - THE CO-DRIVER'S SETTINGS (?codriver=1; owner 12-21): MUTE on or off and the
// CALL TIMING, EARLY / NORMAL / LATE, remembered on the device (localStorage rac3r.codriver) and
// changed only on the CO-DRIVER screen (menu/settingscodriver.ts: SETTINGS and the pause menu).
// The voice is voice only: nothing is drawn.

import { FIX } from './fixes.ts';

const KEY = 'rac3r.codriver';

/**
 * The stages that have pace notes (assets/codriver/<id>/, made by tools/pacenotes.mjs and
 * tools/pacevoice-render.py): every rally stage but Dakar. tools/codrivercheck.mjs fails when this
 * list and the folders differ. A generated stage is listed only at its default seed (the same road
 * every time); another seed has no notes.
 */
export const CODRIVER_STAGES: ReadonlySet<string> = new Set([
  'sweaty-lamb', 'killder', 'stage-llanfairsheepdip', 'stage-pen-y-cowpatt',
  'stage-col-de-fromage', 'stage-mont-brakefade', 'stage-ikeaflatpack', 'stage-brrrmeatballen',
  'stage-sahara-sandpants', 'stage-wadi-dusty-bin', 'turini-1', 'turini-2', 'ouninpohja',
  'sardinia', 'safari', 'acropolis', 'fafe', 'panzer', 'condor', 'whaanga', 'corsica', 'mexico',
  'japan', 'croatia', 'estonia', 'gen-forest-medium-mixed-1001',
]);

/** When a call is read: how many seconds before its corner the voice starts. */
export const CALL_TIMINGS = ['EARLY', 'NORMAL', 'LATE'] as const;
export type CallTiming = (typeof CALL_TIMINGS)[number];

// s before the corner a call starts at the car's speed: EARLY 4.0 gives a slow-corner call the
// time to be heard and acted on; NORMAL 3.0 is a call read as the straight ends (a real
// co-driver reads about 3 s ahead); LATE 2.0 is the last moment a call can still be used
export const LEAD_S: Record<CallTiming, number> = { EARLY: 4.0, NORMAL: 3.0, LATE: 2.0 };

// The VOLUME (?codriverreact): the slider's 0..1 maps to a gain of 2 x the slider, so 50 % is the
// co-driver's level as it was (the clips are levelled at -17 dB speech RMS, peaks at -3 dBFS, and
// play at 0 dB into the CAR group), 100 % is +6 dB, 0 is silent. The master limiter (audiogroups.ts
// LIMITER) catches the peaks above -6 dBFS. The default is 75 % (+3.5 dB).
export const VOLUME_DEFAULT = 0.75;

/** The settings. */
export const CODRIVER = { muted: false, timing: 'NORMAL' as CallTiming,
  volume: VOLUME_DEFAULT,
  // the teacher's, the examiner's and the race instructor's one volume and mute
  teachVolume: VOLUME_DEFAULT, teachMuted: false };

/** Reads the saved settings (private windows: the defaults). */
function load(): void {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null') as
      Partial<typeof CODRIVER> | null;
    if (!saved) return;
    CODRIVER.muted = saved.muted === true;
    if (CALL_TIMINGS.includes(saved.timing as CallTiming)) CODRIVER.timing = saved.timing!;
    if (typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 1) {
      CODRIVER.volume = saved.volume;
    }
    // (saved before the teachers had their own: what the co-driver was set to)
    const teach = saved.teachVolume ?? CODRIVER.volume;
    if (teach >= 0 && teach <= 1) CODRIVER.teachVolume = teach;
    CODRIVER.teachMuted = saved.teachMuted ?? CODRIVER.muted;
  } catch { /* no storage: the defaults */ }
}

/** Remembers the settings. */
function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(CODRIVER));
  } catch { /* fine */ }
}

/**
 * Sets the mute and remembers it.
 * @param muted true for silent
 */
export function setCoDriverMuted(muted: boolean): void {
  CODRIVER.muted = muted;
  save();
}

/**
 * Sets the call timing and remembers it.
 * @param timing EARLY, NORMAL or LATE
 */
export function setCoDriverTiming(timing: CallTiming): void {
  CODRIVER.timing = timing;
  save();
}

/**
 * Sets the volume and remembers it.
 * @param volume the slider, 0 to 1
 */
export function setCoDriverVolume(volume: number): void {
  CODRIVER.volume = Math.max(0, Math.min(1, volume));
  save();
}

/**
 * Sets the teachers' mute and remembers it.
 * @param muted true for silent
 */
export function setTeachMuted(muted: boolean): void {
  CODRIVER.teachMuted = muted;
  save();
}

/**
 * Sets the teachers' volume and remembers it.
 * @param volume the slider, 0 to 1
 */
export function setTeachVolume(volume: number): void {
  CODRIVER.teachVolume = Math.max(0, Math.min(1, volume));
  save();
}

/** @returns the gain of the teachers' clips, dB, on the co-driver's scale */
export const teachGainDb = (): number =>
  20 * Math.log10(Math.max(CODRIVER.teachVolume, 1e-3) * 2);

/**
 * The gain every co-driver clip is played with (pace notes, reactions, Dakar phrases).
 * @returns dB added to the clip's own level; 0 (as it was) without ?codriverreact
 */
export function coDriverGainDb(): number {
  if (!FIX.codriverreact) return 0;
  return 20 * Math.log10(Math.max(CODRIVER.volume, 1e-3) * 2);
}

load();
