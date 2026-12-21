// core/codriver.ts - THE CO-DRIVER'S SETTINGS (?codriver=1; owner 12-21): MUTE on or off and the
// CALL TIMING, EARLY / NORMAL / LATE, remembered on the device (localStorage rac3r.codriver) and
// changed only on the CO-DRIVER screen (menu/settingscodriver.ts: SETTINGS and the pause menu).
// The voice is voice only: nothing is drawn.

const KEY = 'rac3r.codriver';

/** The stages that have pace notes (assets/codriver/<id>/, made by tools/pacenotes.mjs). */
export const CODRIVER_STAGES: ReadonlySet<string> = new Set(['sweaty-lamb']);

/** When a call is read: how many seconds before its corner the voice starts. */
export const CALL_TIMINGS = ['EARLY', 'NORMAL', 'LATE'] as const;
export type CallTiming = (typeof CALL_TIMINGS)[number];

// s before the corner a call starts at the car's speed: EARLY 4.0 gives a slow-corner call the
// time to be heard and acted on; NORMAL 3.0 is a call read as the straight ends (a real
// co-driver reads about 3 s ahead); LATE 2.0 is the last moment a call can still be used
export const LEAD_S: Record<CallTiming, number> = { EARLY: 4.0, NORMAL: 3.0, LATE: 2.0 };

/** The settings. */
export const CODRIVER = { muted: false, timing: 'NORMAL' as CallTiming };

/** Reads the saved settings (private windows: the defaults). */
function load(): void {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null') as
      Partial<typeof CODRIVER> | null;
    if (!saved) return;
    CODRIVER.muted = saved.muted === true;
    if (CALL_TIMINGS.includes(saved.timing as CallTiming)) CODRIVER.timing = saved.timing!;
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

load();
