// menu/tyrewarn.ts - THE TYRE WARNING ON THE BETWEEN-ROUNDS CARD (?onerun with ?eventforecast;
// owner 12-26): when the tyres now on the car are plainly wrong for the next round's forecast,
// one short line says so, in the words the tyre screens already use (tyreuse.ts: what each
// tyre is FOR).
// Only a tyre made for nothing but dry roads in a forecast of rain or snow, a tyre with no snow in
// it in a forecast of snow, or a wet or snow tyre in a forecast of dry, is called wrong; anything
// else (a mixed, a rally or an all-season tyre) is not worth a line.
import { forWordsOf, usesOf } from '../tyreuse.ts';
import { tyreOf } from '../cars.ts';
import type { RoundForecast } from '../story/forecast.ts';

/** the chance, per cent, at which a wet or snowy forecast, or a dry one, is called plainly */
const PLAIN_PCT = 60;
// the kinds of weather that need more than a dry tyre
const RAIN_KINDS = ['rain', 'heavy'], SNOW_KINDS = ['flurry', 'snow'];

/**
 * The line for a fitted tyre against the next round's forecast.
 * @param forecast the next round's forecast (none: no line)
 * @param tyreId the tyre now on the car
 * @returns the warning, or '' when the tyres are not plainly wrong
 */
export function tyreWarningOf(forecast: RoundForecast | undefined, tyreId: string): string {
  if (!forecast || forecast.pct < PLAIN_PCT) return '';
  const uses = usesOf(tyreId), isDryOnly = uses.length > 0 && uses.every((use) => use === 'dry');
  const hasSnow = uses.includes('snow');
  const own = 'YOUR ' + tyreOf(tyreId).name.toUpperCase() + ' ARE FOR ' + forWordsOf(tyreId);
  if (forecast.kind && RAIN_KINDS.includes(forecast.kind) && isDryOnly) {
    return 'RAIN LIKELY · ' + own;
  }
  if (forecast.kind && SNOW_KINDS.includes(forecast.kind) && !hasSnow && !uses.includes('mix')) {
    return 'SNOW LIKELY · ' + own;
  }
  const isWetOnly = uses.length > 0 && uses.every((use) => use === 'wet' || use === 'snow');
  return !forecast.kind && isWetOnly ? 'LOOKS DRY · ' + own : '';
}
