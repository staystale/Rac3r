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
  /** the weather as the advice says it: RAIN DUE, SNOW DUE or DRY RACE */
  due: string;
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
  const uses = usesOf(tyreId), kind = forecast.kind ?? '';
  if (RAIN_KINDS.includes(kind) && isOnly(uses, ['dry'])) {
    return { weather: 'RAIN', tyres: 'DRY TYRES', due: 'RAIN DUE', likely: 'RAIN LIKELY' };
  }
  if (SNOW_KINDS.includes(kind) && !uses.includes('snow') && !uses.includes('mix')) {
    return { weather: 'SNOW', tyres: 'NO SNOW TYRES', due: 'SNOW DUE', likely: 'SNOW LIKELY' };
  }
  if (kind || !isOnly(uses, ['wet', 'snow'])) return null;
  return { weather: 'DRY', tyres: wetTyreWord(tyreId, uses) + ' TYRES', due: 'DRY RACE',
    likely: 'LOOKS DRY' };
}

/**
 * Whether a tyre is made for nothing but some conditions.
 * @param uses what it is made for
 * @param only the conditions
 * @returns true when it is made for something, all of it among those conditions
 */
const isOnly = (uses: string[], only: string[]): boolean => uses.length > 0
  && uses.every((use) => only.includes(use));

/**
 * What a wet or snow tyre is called on the card.
 * @param tyreId the tyre
 * @param uses what it is made for
 * @returns DAMP (an intermediate), SNOW (snow and no wet) or WET
 */
function wetTyreWord(tyreId: string, uses: string[]): string {
  if (INTER_IDS.includes(tyreId)) return 'DAMP';
  return uses.includes('snow') && !uses.includes('wet') ? 'SNOW' : 'WET';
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
