// PHONE FRAME REPORT (?report=1, with the frame meter): every REPORT_FRAMES frames the phone posts
// its frame timings to the test server (serve.mjs /__report), so the foreman can read what the
// owner's phone does instead of guessing from a desktop browser with the CPU slowed down. A frame
// whose dt is long while sim + draw were short points at the GPU, the compositor or a garbage
// collection between frames, not at our code. The page's errors go with it (ui/pageerrors.ts),
// a new one posted at once.
import { WEATHER } from "../world/weather.ts";
import { FIELD } from "../world/coverfield.ts";
import { DAYLIGHT } from "../world/daylight.ts";
import { CLOCK, calendarAt } from "../world/clock.ts";
import { takePostStats, watchDeviceHints } from "./gpustat.ts";
import { takeCarDrawStats } from "../render/cardrawstat.ts";
import { takePuffStats } from "../render/puffstat.ts";
import { takeReportSfx } from "../audiosfx.ts";
import { getSoundApi } from "../audiogroups.ts";
import { takeReportSounds, watchReportSounds } from "../reportsound.ts";
import { hasPageErrors, takePageErrors, watchPageErrors } from "./pageerrors.ts";

const REPORT_FRAMES = 300;   // frames per post (~5 s)

/**
 * The weather a post was measured in (tools/phonereport.mjs prints it): its kind, the track and
 * air temperatures, rain / snow falling, the track's wetness and the cover field's levels.
 * @returns the weather now
 */
function weatherNow() {
  const round = (value: number) => Math.round(value * 100) / 100;
  return { kind: WEATHER.kind, trackC: round(WEATHER.trackC), airC: round(WEATHER.tempC),
    rain: round(WEATHER.rain), snow: round(WEATHER.snow), wetness: round(WEATHER.wetness),
    field: { water: round(FIELD.water), snow: round(FIELD.snow), ice: round(FIELD.ice) },
    // the time of day (the game clock) and how dark it was
    hour: CLOCK.isOn ? round(calendarAt(CLOCK.eventS).hour) : null,
    dark: round(DAYLIGHT.darkness) };
}

/** One frame: dt, sim ms, draw ms, physics steps, tiles painted, highway slides, css px per
 * metre (the zoom), GPU texture uploads, mipmap builds; the menu up (1 / 0), menu taps ignored
 * (a new screen's ghost-click window), the slowest menu button handler (ms), the texture warm-up
 * since the last frame (ms, main.ts). */
export type ReportFrame = [number, number, number, number, number, number, number, number, number,
  number, number, number, number];

/**
 * Posts one recorded lap (?laprec, game/lapstore.ts) as a post of its own, no frames (the readers
 * skip it), read by tools/laprecread.mjs. Not keepalive: a lap is large.
 * @param head the post's own fields (the reporter's next())
 * @param lap the lap: its facts and its packed tape
 * @returns true when the server answered OK
 */
export async function postLap(head: object, lap: object): Promise<boolean> {
  const body = JSON.stringify({ ...head, kind: 'lap', lap, frames: [] });
  try {
    return (await fetch('/__report', { method: 'POST', body })).ok;
  } catch {
    return false;
  }
}

/**
 * Creates the reporter.
 * @param query the page query (which link the owner opened)
 * @param level the level id now, read at each post
 * @param loadMs ms from the page opening to the menu shown, or null (no menu)
 * @param flySets the fly-in's picture sets' counts (render/flylayers.ts FLY_STATS),
 *   else undefined (left out of the post)
 * @param run the run now: car, difficulty, AI count, event (ui/reportrun.ts), else undefined
 * @returns add(frame) per frame, flush() to post what is waiting (the page is being left), and
 *   results(table) to post a race's RESULTS
 */
export function createReporter(query: string, level: () => string,
    loadMs: () => number | null = () => null, flySets: () => object | undefined = () => undefined,
    run: () => object | undefined = () => undefined) {
  const frames: ReportFrame[] = [];
  // (the device's hints from now on - ui/gpustat.ts)
  watchDeviceHints();
  // (the crash, part, liquid and hiss sounds asked for from now on: reportsound.ts)
  watchReportSounds();
  const session = Math.random().toString(36).slice(2, 8);
  let part = 0;
  /** Posts the frames waiting, and the page's errors since the last post, if any. */
  const post = () => {
    if (!frames.length && !hasPageErrors()) return;
    const body = JSON.stringify({
      session, part: part++, query, level: level(), loadMs: loadMs(),
      userAgent: navigator.userAgent,
      dpr: devicePixelRatio, width: innerWidth, height: innerHeight,
      // opened from the home screen (a full-screen web app), not in a Safari tab
      homeScreen: matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches
        || (navigator as Navigator & { standalone?: boolean }).standalone === true,
      weather: weatherNow(), flySets: flySets(),
      // (the car, the difficulty, the AI count and the event: ui/reportrun.ts)
      run: run(),
      // (was the player's car drawn: render/cardrawstat.ts)
      carDraw: takeCarDrawStats(level()),
      // (where puffs stop being drawn, by cause: render/puffstat.ts)
      puffs: takePuffStats(),
      // (the sounds asked for since the last post, and whether the player could play them)
      sfx: takeReportSfx(),
      // (the crash / part / liquid sounds asked for, each: ms, family, what, size m/s, heard 1 / 0,
      // why not, how many times - reportsound.ts)
      sound: takeReportSounds(),
      // (the audio itself: running or not, its clock, the rebuilds, the silent switch's setting)
      audio: getSoundApi()?.phoneFacts,
      // (the frames' extra numbers' names, the device's hints - ui/gpustat.ts)
      stat: takePostStats(),
      // (the page's errors since the last post, each counted - ui/pageerrors.ts)
      errors: takePageErrors(),
      frames: frames.splice(0, frames.length),
    });
    fetch('/__report', { method: 'POST', body, keepalive: true }).catch(() => {});
  };
  // (the page's errors: a new one is posted at once)
  watchPageErrors(level, post);
  return {
    /**
     * Records one frame; posts the batch when it is full.
     * @param frame the frame's numbers
     */
    add(frame: ReportFrame) {
      frames.push(frame);
      if (frames.length >= REPORT_FRAMES) post();
    },
    flush: post,
    /**
     * Posts a race's RESULTS table at once: one post of its own, no frames (the readers skip it).
     * @param table the table (ui/reportrun.ts resultsInfo)
     */
    results(table: object) {
      const body = JSON.stringify({ session, part: part++, kind: 'results', query, level: level(),
        run: run(), weather: weatherNow(), results: table, frames: [] });
      fetch('/__report', { method: 'POST', body, keepalive: true }).catch(() => {});
    },
    /**
     * Posts a Story flight's sums (game/flyreport.ts): one post of its own, no frames.
     * @param flight where from and to, and each phase's frames
     */
    flight(flight: object) {
      const body = JSON.stringify({ session, part: part++, kind: 'flight', query, level: level(),
        weather: weatherNow(), flight, frames: [] });
      fetch('/__report', { method: 'POST', body, keepalive: true }).catch(() => {});
    },
    /**
     * Posts a drift run's TRACE at once (?driftrec, game/driftrec.ts): one post of its own, no
     * frames (the readers skip it), read by tools/drifttrace.mjs.
     * @param trace the recorded run: header and sample rows
     */
    trace(trace: object) {
      const body = JSON.stringify({ session, part: part++, kind: 'trace', query, level: level(),
        run: run(), weather: weatherNow(), trace, frames: [] });
      fetch('/__report', { method: 'POST', body, keepalive: true }).catch(() => {});
    },
    /** @returns the fields every special post starts with, and the next part number */
    next: () => ({ session, part: part++, query, level: level(), run: run(),
      weather: weatherNow() }),
  };
}
