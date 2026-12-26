// menu/forecastrows.ts - THE FORECAST ON A CHAMPIONSHIP'S CARDS (?eventforecast): a quiet word at
// the right of each round still to run (its chance of rain or snow, story/forecast.ts) and one
// line under the rounds on what the rounds ahead look like. The event card and the between-rounds
// card both read it through addRounds (eventcard.ts); nothing is shown while driving.
import { addFact } from './storyhwrun.ts';
import { MENU_COL } from './palette.ts';
import { CLOCK, climateOf } from '../world/clock.ts';
import { LEVELS } from '../world/levels/index.ts';
import { FIX } from '../core/fixes.ts';
import { forecastLine, forecastRounds, forecastWords } from '../story/forecast.ts';
import type { RoundForecast } from '../story/forecast.ts';
import type { StoryEvent } from '../story/events.ts';
import type { EventRecord } from '../story/eventsave.ts';

/**
 * The forecast of the rounds of a series still to run.
 * @param event the event
 * @param record the season's record (the rounds run so far)
 * @returns one forecast per round still to run, or none with the switch off or no game clock
 */
export function roundForecasts(event: StoryEvent, record: EventRecord): RoundForecast[] {
  if (!FIX.eventforecast || !CLOCK.isOn) return [];
  const climates = event.venues.map((venueId) => {
    const level = LEVELS.find((item) => item.id === venueId);
    return level ? climateOf(level) : 'north';
  });
  return forecastRounds({ eventId: event.id, seriesSeason: record.season, nowS: CLOCK.globalS,
    climates, firstRound: record.places.length });
}

/**
 * Puts a round's forecast at the right end of its row, in its own column.
 * @param words the round row's words (its parent is the row)
 * @param forecast the round's forecast
 */
export function addRoundForecast(words: HTMLElement, forecast: RoundForecast): void {
  const cell = document.createElement('div');
  cell.textContent = forecastWords(forecast);
  cell.style.cssText = 'font-size:12px;white-space:nowrap;flex-shrink:0;margin-left:10px;'
    + 'color:' + MENU_COL.dim;
  words.parentElement?.appendChild(cell);
}

/**
 * The line under the rounds: what the rounds ahead look like (nothing for one round).
 * @param box the facts list
 * @param forecasts the forecasts of the rounds still to run
 */
export function addForecastLine(box: HTMLElement, forecasts: RoundForecast[]): void {
  const line = forecastLine(forecasts);
  if (line) addFact(box, 'WEATHER', line).style.color = MENU_COL.dim;
}
