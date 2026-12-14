// menu/racername.ts - how a racer is named on the results (?names): an AI racer its number and
// driver name (the surname alone, cut with an ellipsis, on a phone-portrait screen), the player
// the name set in SETTINGS (YOU when none). Off: #number and YOU, as before; with ?racenum a
// number is written bare (14, 7 LOBE: in the pixel font #14 reads like a price).
import { FIX } from '../core/fixes.ts';
import type { ResultRow } from './menutypes.ts';
import type { Profile } from './profile.ts';

/** The widest screen (px) that counts as phone-portrait: the narrow table. */
export const NARROW_PX = 480;
// the screen width the table's name caps are set for, and the px one more letter costs
const BASE_PX = 390, LETTER_PX = 7.5;

/**
 * A name cut to a number of letters, with an ellipsis where it was cut.
 * @param name the name
 * @param cap the most letters shown
 * @returns the name, cut if it was longer
 */
export function cutName(name: string, cap: number): string {
  return name.length > cap ? name.slice(0, cap - 1) + '\u2026' : name;
}

/**
 * How many letters of a name a narrow table has room for: the cap for a 390 px screen, a letter
 * more or less for each 7.5 px of width more or less.
 * @param base the cap at 390 px
 * @returns the cap here (3 at the least)
 */
function narrowCap(base: number): number {
  return Math.max(3, base + Math.floor((window.innerWidth - BASE_PX) / LETTER_PX));
}

/**
 * A racer's number as the results write it: bare with ?racenum, else with its #.
 * @param num the number
 * @returns the text
 */
function numText(num: number): string {
  return FIX.racenum ? String(num) : '#' + num;
}

/**
 * The results label of a racer.
 * @param racer a flow result row
 * @param profile the profile (the name the player set in SETTINGS)
 * @param cap the most letters of a name on a 390 px screen
 * @param podium true for a podium step: the name alone, cut to the cap on every screen
 * @returns YOU or the number, or with ?names the driver name too (your row: number first, ?racenum)
 */
export function racerLabel(racer: ResultRow, profile: Profile, cap: number,
  podium = false): string {
  const worn = FIX.racenum && racer.player ? racer.car.spec.num || 0 : 0;
  if (worn && !FIX.names) return numText(worn);
  if (worn && !podium) return numText(worn) + ' ' + ownLabel(racer, profile, cap, podium);
  return ownLabel(racer, profile, cap, podium);
}

/** The label before ?racenum's own number goes on the player's row. */
function ownLabel(racer: ResultRow, profile: Profile, cap: number, podium: boolean): string {
  if (!FIX.names) return racer.player ? 'YOU' : numText(racer.num);
  const own = profile.name || 'YOU', full = racer.car.driverName;
  const narrow = podium || window.innerWidth <= NARROW_PX;
  const room = podium ? cap : narrowCap(cap);
  if (racer.player) return narrow ? cutName(own, room) : own;
  if (!full) return numText(racer.num);
  if (podium) return cutName(full.split(' ').pop()!, room);
  return numText(racer.num) + ' ' + (narrow ? cutName(full.split(' ').pop()!, room) : full);
}
