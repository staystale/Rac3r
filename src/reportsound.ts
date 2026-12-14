// reportsound.ts - THE PHONE REPORT'S CRASH SOUND LINE (?report=1, ui/report.ts): every crash,
// part, liquid and hiss sound the game asked for since the last post - when (ms), what, how big,
// and whether a voice started or why not (a cooldown, the closing-speed floor, the voice cap, the
// context suspended ...). The sfx family (menu, countdown, indicator ...) has its own line
// (audiosfx.ts takeReportSfx). Nothing is kept until the reporter switches it on, and it only
// reads: the sim and the sounds are as they are without it.

/** The sound families of the line. */
export type ReportFamily = 'crash' | 'layer' | 'part' | 'liquid' | 'leak';

/** One sound asked for: [ms, family, what, size, heard (1 / 0), why not ('' when heard), count]. */
export type ReportSoundRow = [number, ReportFamily, string, number, 0 | 1, string, number];

// rows kept for the next post (a post takes them); more than this and the oldest go, counted
const MAX_ROWS = 40;
// ms: the same sound asked again within this is one row with a count (a car pressed on a board
// asks every 8 ms physics step)
const MERGE_MS = 250;
const ROWS: ReportSoundRow[] = [];
let lostRows = 0;
let isOn = false;

/** Switches the line on (the reporter does, ui/report.ts). */
export function watchReportSounds(): void { isOn = true; }

/**
 * Notes one sound asked for.
 * @param family the family
 * @param what the material, tier or kind
 * @param size the size (m/s for a crash), 0 when it has none
 * @param why '' when a voice started, else why none did
 */
export function noteReportSound(family: ReportFamily, what: string, size: number, why = ''): void {
  if (!isOn) return;
  const atMs = Math.round(performance.now());
  const last = ROWS[ROWS.length - 1], heard = why === '' || why === 'took' ? 1 : 0;
  if (last && last[1] === family && last[2] === what && last[5] === why
    && atMs - last[0] < MERGE_MS) {
    last[3] = Math.max(last[3], Math.round(size * 10) / 10);
    last[6]++;
    return;
  }
  ROWS.push([atMs, family, what, Math.round(size * 10) / 10, heard, why, 1]);
  if (ROWS.length > MAX_ROWS) {
    ROWS.shift();
    lostRows++;
  }
}

/**
 * The rows since the last call (the post's sound line).
 * @returns the rows, oldest first, and how many older ones were dropped, or undefined when none
 */
export function takeReportSounds(): { rows: ReportSoundRow[]; lost: number } | undefined {
  if (!ROWS.length && !lostRows) return undefined;
  const taken = { rows: ROWS.splice(0, ROWS.length), lost: lostRows };
  lostRows = 0;
  return taken;
}

/**
 * The rows waiting, left in place (tools).
 * @returns the live rows
 */
export function peekReportSounds(): readonly ReportSoundRow[] { return ROWS; }
