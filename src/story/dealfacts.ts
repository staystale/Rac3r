// story/dealfacts.ts - WHAT A FINISHED RUN TELLS THE DEALS (?deals): reads the run's version,
// ledger and car into the one record story/dealpay.ts works from, whatever the kind of run
// (championship round, challenge, street race, highway run, track day). No DOM.
import { ROSTER, tyreOf } from '../cars.ts';
import { EVENTS } from './events.ts';
import { groundOf } from './carpace.ts';
import { isEvent } from './eventrun.ts';
import { isStreet } from './streetrace.ts';
import { isTrackDay } from './trackday.ts';
import { setOnCar } from './tyrebuy.ts';
import { sponsorOfEvent } from './eventsponsors.ts';
import { sponsorOfTyre } from './dealpay.ts';
import type { FinishedRun } from './dealpay.ts';
import type { HighwayVersion } from './highwayrun.ts';
import type { RunLedger } from './runcosts.ts';
import type { OwnedCar } from './save.ts';
import { cleanStickers } from '../stickers.ts';

// an engine's index in a ledger's hurt list (engine, body, suspension, quality)
const ENGINE_AT = 0;

/**
 * The run as the deals read it.
 * @param version the run
 * @param ledger the run's ledger
 * @param ended how it ended ('finish' is a finished run)
 * @param car the owned car out (none: the car's facts are left blank)
 * @param rep the rep the run is paid at
 * @returns the facts
 */
export function factsOfRun(version: HighwayVersion, ledger: RunLedger, ended: string,
  car: OwnedCar | undefined, rep: number): FinishedRun {
  const row = car ? ROSTER.find((each) => each.id === car.carId) : undefined;
  const { kind, field } = kindAndField(version);
  return { kind, isFinished: ended === 'finish', isBusted: ended === 'busted',
    place: kind === 'event' || kind === 'street' ? ledger.place : 0, field, km: version.km ?? 0,
    damage: Math.max(0, ...ledger.hurt), engineHurt: ledger.hurt[ENGINE_AT] ?? 0,
    tyreBrand: car ? sponsorOfTyre(tyreOf(setOnCar(car).tyre).brand) : '',
    make: row?.maker ?? '', isNight: !!version.isNight, rep, repairs: ledger.repairs,
    hurt: [...ledger.hurt], worn: wornBrands(car),
    eventBrand: isEvent(version) ? sponsorOfEvent(version.eventId)?.brand : undefined,
    ground: isEvent(version) ? groundOfEvent(version.eventId) : undefined };
}

/** @returns the ground of a Story event (none for an id that is not one) */
function groundOfEvent(eventId: string): FinishedRun['ground'] {
  const event = EVENTS.find((each) => each.id === eventId);
  return event ? groundOf(event) : undefined;
}

/** @returns the sponsors whose sticker a car wears, each once */
const wornBrands = (car: OwnedCar | undefined): string[] => [...new Set(Object.values(
  cleanStickers(car?.paint?.stickers)))];

/** @returns the kind of run and the cars in its field (0: not known) */
function kindAndField(version: HighwayVersion): { kind: FinishedRun['kind']; field: number } {
  if (isEvent(version)) {
    const event = EVENTS.find((each) => each.id === version.eventId);
    return { kind: 'event', field: event ? event.rivals + 1 : 0 };
  }
  if (isStreet(version)) return { kind: 'street', field: version.rivals + 1 };
  return { kind: isTrackDay(version) ? 'trackday' : 'highway', field: 0 };
}
