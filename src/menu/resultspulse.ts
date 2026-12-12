// resultspulse.ts - the player's plate on the results (the podium step's name, the YOU line, the
// table row) flashes on each note of the place jingle (?jingleclear), then returns to its own look.

/** The jingle the results played and when it started (performance.now, ms). */
export interface PlayedJingle { event: string; startedMs: number }

/** Each jingle's note onsets and length, s (tools/jinglebeats.mjs measures them from the files). */
export const JINGLE_BEATS: Record<string, { onsetsS: number[]; lengthS: number }> = {
  'finish-1st': { onsetsS: [0, 0.85], lengthS: 2.35 },
  'finish-2nd': { onsetsS: [0, 0.5], lengthS: 1.30 },
  'finish-3rd': { onsetsS: [0, 0.35], lengthS: 0.85 },
  'finish-mid': { onsetsS: [0, 0.35], lengthS: 0.90 },
  'finish-low': { onsetsS: [0], lengthS: 0.90 },
  'finish-last': { onsetsS: [0, 0.49, 0.98, 1.49, 1.8, 2.1, 2.48], lengthS: 2.70 },
};

/** How long one note's pulse stays bright, ms. */
const PULSE_MS = 220;
/** The class that brightens the row's cells (menu/pixelstyle.ts). */
const PULSE_CLASS = 'beat';

let timers: ReturnType<typeof setTimeout>[] = [];

/** Stops the pending pulses (the results screen closing, or a new one opening). */
export function stopResultsPulse(): void {
  for (const timer of timers) clearTimeout(timer);
  timers = [];
}

/**
 * Pulses elements (the player's plate on the podium, or the cells of the player's table row) on
 * the notes of the jingle that are still to come: the podium opens with the jingle, the table
 * later. A pulse already under way when this is called shows for what is left of it. Replaces
 * any pulse before it.
 * @param cells the elements to flash together
 * @param jingle the jingle that played
 */
export function pulseElements(cells: HTMLElement[], jingle: PlayedJingle): void {
  stopResultsPulse();
  const beats = JINGLE_BEATS[jingle.event];
  if (!beats) return;
  const setOn = (isOn: boolean): void => {
    for (const cell of cells) cell.classList.toggle(PULSE_CLASS, isOn && cell.isConnected);
  };
  for (const onsetS of beats.onsetsS) {
    const untilMs = jingle.startedMs + onsetS * 1000 - performance.now();
    if (untilMs < -PULSE_MS) continue;
    timers.push(setTimeout(() => setOn(true), Math.max(0, untilMs)));
    timers.push(setTimeout(() => setOn(false), Math.max(0, untilMs) + PULSE_MS
      + Math.min(0, untilMs)));
  }
}
