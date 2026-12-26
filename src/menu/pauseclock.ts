// THE PAUSE CLOCK: a bedside alarm clock beside MUTE in the pause
// menu - seven-segment digits in the menu's gold, the unlit segments faintly showing, the season,
// day and (after dark) the moon beside it. It reads the event's game clock (the time the sky
// shows; the clock stands still while paused) and glows once it is dark enough for headlights.
import { CLOCK, calendarAt, hourText, moonName } from '../world/clock.ts';
import { DAYLIGHT, HEADLIGHTS_ON_DARKNESS } from '../world/daylight.ts';
import { KINDS, SEASON_NAMES, WEATHER, weatherRuns } from '../world/weather.ts';
import type { WeatherKind } from '../world/weather.ts';
import { worldNow } from '../world/worldweather.ts';
import { FIX } from '../core/fixes.ts';
import { formatTemp } from '../hud/tracktemp.ts';

// the seven segments a-g in a 12 x 20 box, as polygons with pointed ends
const SEGMENT_POINTS: Record<string, string> = {
  a: '2.6,1 9.4,1 8.4,2.2 3.6,2.2',
  b: '11,2.6 9.8,3.6 9.8,8.4 11,9.4',
  c: '11,10.6 9.8,11.6 9.8,16.4 11,17.4',
  d: '2.6,19 9.4,19 8.4,17.8 3.6,17.8',
  e: '1,10.6 2.2,11.6 2.2,16.4 1,17.4',
  f: '1,2.6 2.2,3.6 2.2,8.4 1,9.4',
  g: '2.4,10 3.4,9.2 8.6,9.2 9.6,10 8.6,10.8 3.4,10.8',
};
// the segments lit for each digit 0-9
const DIGIT_SEGMENTS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc',
  'abcdefg', 'abcdfg'];
const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * One seven-segment digit, every segment drawn; the digit's own are lit, the rest ghosts.
 * @param digit 0-9
 * @returns the digit
 */
function makeDigit(digit: number): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 12 20');
  for (const [name, points] of Object.entries(SEGMENT_POINTS)) {
    const segment = document.createElementNS(SVG_NS, 'polygon');
    segment.setAttribute('points', points);
    segment.setAttribute('class', DIGIT_SEGMENTS[digit].includes(name) ? 'lit' : 'ghost');
    svg.appendChild(segment);
  }
  return svg;
}

/**
 * The colon between the hours and the minutes.
 * @returns the colon
 */
function makeColon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 4 20');
  svg.setAttribute('class', 'colon');
  for (const dotY of [6, 12]) {
    const dot = document.createElementNS(SVG_NS, 'rect');
    for (const [key, value] of [['x', 1], ['y', dotY], ['width', 2], ['height', 2]] as const) {
      dot.setAttribute(key, String(value));
    }
    dot.setAttribute('class', 'lit');
    svg.appendChild(dot);
  }
  return svg;
}

const WEATHER_WORDS: Record<WeatherKind, string> = {
  dry: 'DRY', rain: 'RAIN', heavy: 'HEAVY RAIN', snow: 'SNOW', hot: 'HOT', superhot: 'SCORCHING',
  drizzle: 'DRIZZLE', flurry: 'LIGHT SNOW',
};

// rain or snow lighter than this share of a downpour is not called rain or snow
const FALLING_MIN = 0.05;

/**
 * The kind of weather the player sees: a spell's kind changes at once but the sky eases over, so
 * the old rain is still RAIN until it stops, and a new one is not until it falls.
 * @param now the weather
 * @param now.kind the spell's kind
 * @param now.rain how hard it rains, 0-1
 * @param now.snow how hard it snows, 0-1
 * @returns the kind to name
 */
function skyKind(now: { kind: WeatherKind; rain: number; snow: number }): WeatherKind {
  const isRaining = now.rain >= FALLING_MIN, isSnowing = now.snow >= FALLING_MIN;
  if (!isRaining && !isSnowing) return KINDS[now.kind].rain || KINDS[now.kind].snow ? 'dry'
    : now.kind;
  if (isSnowing && (!isRaining || now.kind === 'snow' || now.kind === 'flurry')) {
    return now.kind === 'flurry' ? 'flurry' : 'snow';
  }
  return now.kind === 'heavy' || now.kind === 'drizzle' ? now.kind : 'rain';
}

/**
 * The weather line of the clock (?worldweather): the running event's own weather in a race, else
 * the world's at the game clock (the race follows the world, so they agree).
 * @returns the word and the air temperature, or null with the switch off
 */
function weatherLine(): string | null {
  if (!FIX.worldweather) return null;
  const now = weatherRuns() ? WEATHER : worldNow(CLOCK.globalS);
  return WEATHER_WORDS[skyKind(now)] + ' ' + formatTemp(now.tempC, false);
}

/**
 * The alarm clock as an element, read from the event's game clock.
 * @returns the clock, or null without the game clock
 */
function makeClock(): HTMLElement | null {
  if (!CLOCK.isOn) return null;
  const when = calendarAt(CLOCK.eventS);
  const isNight = DAYLIGHT.darkness >= HEADLIGHTS_ON_DARKNESS;
  const clock = document.createElement('div');
  clock.className = 'pclock' + (isNight ? ' night' : '');
  const time = hourText(when.hour);
  clock.setAttribute('role', 'img');
  clock.setAttribute('aria-label', 'game clock ' + time);
  const digits = document.createElement('div');
  digits.className = 'digits';
  for (const char of time) digits.appendChild(char === ':' ? makeColon() : makeDigit(+char));
  clock.appendChild(digits);
  const side = document.createElement('div');
  side.className = 'side';
  const season = SEASON_NAMES[when.season], day = 'DAY ' + (when.dayInSeason + 1);
  const sky = weatherLine(), moon = isNight && moonName(when.moon);
  // four lines are too tall for the home strip: with the weather and the moon, the season and
  // the day share a line
  const lines = sky && moon ? [season + ' ' + day] : [season, day];
  if (sky) lines.push(sky);
  if (moon) lines.push('● ' + moon);
  lines.forEach((text, index) => {
    const line = document.createElement(index ? 'span' : 'b');
    line.textContent = text;
    side.appendChild(line);
  });
  clock.appendChild(side);
  return clock;
}

/**
 * Adds the alarm clock to a row of the pause menu (nothing without the game clock).
 * @param row the row it joins (the SOUND row, beside MUTE)
 */
export function addPauseClock(row: HTMLElement): void {
  const clock = makeClock();
  if (clock) row.appendChild(clock);
}

// ms between a live display's redraws
const LIVE_MS = 1000;

/**
 * Runs a redraw every second until it says it is done (its element has left the page).
 * @param tick the redraw; false stops the timer
 */
export function everySecond(tick: () => boolean): void {
  const timer = setInterval(() => {
    if (!tick()) clearInterval(timer);
  }, LIVE_MS);
}

/**
 * Adds the same alarm clock somewhere that stays on screen (the Story home), redrawn every
 * second from the game clock until it leaves the page.
 * @param parent where it goes
 * @param cls a class for its place (the strip's tile or the caption's row)
 */
export function addLiveClock(parent: HTMLElement, cls = ''): void {
  let clock = makeClock();
  if (!clock) return;
  if (cls) clock.classList.add(cls);
  parent.appendChild(clock);
  everySecond(() => {
    const next = makeClock();
    if (!clock || !clock.isConnected || !next) return false;
    if (cls) next.classList.add(cls);
    clock.replaceWith(next);
    clock = next;
    return true;
  });
}
