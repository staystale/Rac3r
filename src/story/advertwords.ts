// story/advertwords.ts - THE WORDS OF AN ADVERT'S ENGINE, CLASS AND EVENTS LINES: what size of
// engine a car has, what class it races in at the levels shown, and how many open events it can
// enter. Data only, no DOM, so node tests it (tools/buycarscheck.mjs); the class, the engine and
// the event rules are the game's own (carclass.ts, carlevels.ts, suitsevent.ts).
import { engineKindOf, engineLitresOf, type CarLevels } from '../carlevels.ts';
import { classLabel, racingClassOf } from '../carclass.ts';
import { openEventsFor } from './suitsevent.ts';

// the engine kinds that are told in the engine's name (a plain petrol engine says nothing more)
const KIND_WORDS: Record<string, string> = { turbo: 'TURBO ', diesel: 'DIESEL ' };

/**
 * The engine in plain words: "2.0 L ENGINE", "1.6 L TURBO ENGINE", "ELECTRIC".
 * @param carId the car's model
 * @returns the words (none for a car with no engine row)
 */
export function engineWords(carId: string): string {
  const kind = engineKindOf(carId), litres = engineLitresOf(carId);
  if (kind === 'ev') return 'ELECTRIC';
  if (!litres) return '';
  return litres.toFixed(1) + ' L ' + (KIND_WORDS[kind ?? ''] ?? '') + 'ENGINE';
}

/**
 * The engine and the class as one line: "2.0 L ENGINE · CLASS: SALOON 2.0 L".
 * @param carId the car's model
 * @param levels the levels the advert shows (the class is by them)
 * @returns the line (the parts it has; empty when it has none)
 */
export function engineClassLine(carId: string, levels: CarLevels): string {
  const carClass = racingClassOf(carId, levels);
  const parts = [engineWords(carId), carClass ? 'CLASS: ' + classLabel(carClass).toUpperCase()
    : ''];
  return parts.filter((part) => part).join(' · ');
}

/**
 * How many open events a car can enter, and the first, in words.
 * @param carId the car's model
 * @param levels the levels the advert shows
 * @param player what the player holds
 * @param player.licences the licences held
 * @param player.rep the rep
 * @returns the words and whether any event fits
 */
export function fitsWords(carId: string, levels: CarLevels,
  player: { licences: readonly string[]; rep: number }): { words: string; hasEvent: boolean } {
  const events = openEventsFor(carId, levels, player.licences, player.rep);
  if (!events.length) return { words: 'NO EVENTS FOR THIS CLASS YET', hasEvent: false };
  const more = events.length > 1 ? ' + ' + (events.length - 1) + ' MORE' : '';
  const count = events.length + (events.length === 1 ? ' EVENT' : ' EVENTS');
  return { words: `FITS ${count} NOW: ${events[0].name.toUpperCase()}${more}`, hasEvent: true };
}
