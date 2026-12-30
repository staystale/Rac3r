// menu/tyrewarn.ts - THE TYRE WARNING ON THE BETWEEN-ROUNDS CARD (?onerun with ?eventforecast;
// owner 12-26): when the tyres now on the car are plainly wrong for the next round's forecast,
// one short line says so, in the words the tyre screens already use (tyreuse.ts: what each
// tyre is FOR).
// Only a tyre made for nothing but dry roads in a forecast of rain or snow, a tyre with no snow in
// it in a forecast of snow, or a wet or snow tyre in a forecast of dry, is called wrong; anything
// else (a mixed, a rally or an all-season tyre) is not worth a line.
import { forWordsOf, usesOf } from '../tyreuse.ts';
import { tyreOf } from '../cars.ts';
import { INTER_IDS } from '../tyreinter.ts';
import type { RoundForecast } from '../story/forecast.ts';

/** the chance, per cent, at which a wet or snowy forecast, or a dry one, is called plainly */
const PLAIN_PCT = 60;
// the kinds of weather that need more than a dry tyre
const RAIN_KINDS = ['rain', 'heavy'], SNOW_KINDS = ['flurry', 'snow'];

/** A tyre plainly wrong for the weather: what the weather is and what is on the car. */
export interface WrongTyre {
  /** the weather in a word: DRY, RAIN or SNOW */
  weather: string;
  /** the tyre in short words: DRY TYRES, NO SNOW TYRES, DAMP TYRES, WET TYRES, SNOW TYRES */
  tyres: string;
  /** the tyre's own line: RAIN LIKELY, SNOW LIKELY or LOOKS DRY */
  likely: string;
}

/**
 * Whether the fitted tyre is plainly wrong for the next round's forecast.
 * @param forecast the next round's forecast (none: not wrong)
 * @param tyreId the tyre now on the car
 * @returns what is wrong, or null when the tyres are not plainly wrong
 */
export function wrongTyreOf(forecast: RoundForecast | undefined, tyreId: string):
WrongTyre | null {
  if (!forecast || forecast.pct < PLAIN_PCT) return null;
  const uses = usesOf(tyreId), isDryOnly = uses.length > 0 && uses.every((use) => use === 'dry');
  const hasSnow = uses.includes('snow');
  if (forecast.kind && RAIN_KINDS.includes(forecast.kind) && isDryOnly) {
    return { weather: 'RAIN', tyres: 'DRY TYRES', likely: 'RAIN LIKELY' };
  }
  if (forecast.kind && SNOW_KINDS.includes(forecast.kind) && !hasSnow && !uses.includes('mix')) {
    return { weather: 'SNOW', tyres: 'NO SNOW TYRES', likely: 'SNOW LIKELY' };
  }
  const isWetOnly = uses.length > 0 && uses.every((use) => use === 'wet' || use === 'snow');
  if (forecast.kind || !isWetOnly) return null;
  const tyres = INTER_IDS.includes(tyreId) ? 'DAMP' : hasSnow && !uses.includes('wet') ? 'SNOW'
    : 'WET';
  return { weather: 'DRY', tyres: tyres + ' TYRES', likely: 'LOOKS DRY' };
}

/**
 * The line for a fitted tyre against the next round's forecast.
 * @param forecast the next round's forecast (none: no line)
 * @param tyreId the tyre now on the car
 * @returns the warning, or '' when the tyres are not plainly wrong
 */
export function tyreWarningOf(forecast: RoundForecast | undefined, tyreId: string): string {
  const wrong = wrongTyreOf(forecast, tyreId);
  if (!wrong) return '';
  return wrong.likely + ' · YOUR ' + tyreOf(tyreId).name.toUpperCase() + ' ARE FOR '
    + forWordsOf(tyreId);
}
