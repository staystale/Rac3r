// menu/forecastrows.ts - THE FORECAST ON A CHAMPIONSHIP'S CARDS (?eventforecast): a quiet word at
// the right of each round still to run (its chance of rain or snow, story/forecast.ts) and one
// line under the rounds on what the rounds ahead look like. The event card and the between-rounds
// card both read it through addRounds (eventcard.ts); nothing is shown while driving.
import { addFact } from './storyhwrun.ts';
import { MENU_COL } from './palette.ts';
import { CLOCK, climateOf } from '../world/clock.ts';
import type { Climate } from '../world/clock.ts';
import { LEVELS } from '../world/levels/index.ts';
import { FIX } from '../core/fixes.ts';
import { RAIN_TINT } from '../render/rain.ts';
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
 * The forecast of one race that is not a round of a series (a street race, a highway run, a track
 * day): the weather where and when it would start.
 * @param seedName what the race is, for the forecast's own seed
 * @param climate where it is run
 * @returns the forecast, or none with the switch off or no game clock
 */
export function oneForecast(seedName: string, climate: Climate): RoundForecast | undefined {
  if (!FIX.eventforecast || !CLOCK.isOn) return undefined;
  return forecastRounds({ eventId: seedName, seriesSeason: 1, nowS: CLOCK.globalS,
    climates: [climate],
    firstRound: 0 })[0];
}

/**
 * A round's row with the forecast on: a short label, the venue left aligned after it and the
 * forecast in a fixed right-hand column, in the rain's colour when the round is wet.
 * @param box the facts list
 * @param label the round, "R1"
 * @param text the venue and what is known of the round
 * @param forecast the round's forecast, or none for a round already run
 */
export function addRoundRow(box: HTMLElement, label: string, text: string,
  forecast: RoundForecast | undefined): void {
  const words = addFact(box, label, text), name = words.previousElementSibling as HTMLElement;
  name.style.cssText = 'flex:0 0 24px;font-size:11px;white-space:nowrap';
  words.style.flex = '1 1 auto';
  words.style.fontSize = '11px';
  words.style.minWidth = '0';
  if (!forecast) return;
  const cell = document.createElement('div');
  cell.textContent = forecastWords(forecast);
  cell.style.cssText = 'flex:0 0 94px;text-align:right;font-size:11px;white-space:nowrap;color:'
    + (forecast.kind ? RAIN_TINT : MENU_COL.dim);
  words.parentElement?.appendChild(cell);
}

/**
 * The line under the rounds: what the rounds ahead look like (nothing for one round).
 * @param box the facts list
 * @param forecasts the forecasts of the rounds still to run
 */
export function addForecastLine(box: HTMLElement, forecasts: RoundForecast[]): void {
  const line = forecastLine(forecasts);
  if (!line) return;
  const row = document.createElement('div');
  row.className = 'prow';
  const words = document.createElement('div');
  words.textContent = line;
  words.style.cssText = 'flex:1;font-size:11px;white-space:nowrap;color:' + MENU_COL.dim;
  row.appendChild(words);
  box.appendChild(row);
}
