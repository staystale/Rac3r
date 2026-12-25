// story/trackday.ts - A STORY TRACK DAY (?storyevents; docs/specs/story-events-table.md step 2):
// any owned car on any open track, no field, no fee, no prize; the damage is billed on leaving
// (story/runcosts.ts: pay 0). The run's version, so the launch, the costs and ACCEPT read it like
// any Story run. Pure data: node tests it (tools/storyeventscheck.mjs).
import type { HighwayVersion } from './highwayrun.ts';

/** A track day as a Story run: the highway version's fields (unused here) and its track. */
export interface TrackDayVersion extends HighwayVersion { trackDay: true; venue: string }

/**
 * @param version any Story run's version
 * @returns it is a track day
 */
export const isTrackDay = (version: HighwayVersion): version is TrackDayVersion =>
  (version as TrackDayVersion).trackDay === true;

/**
 * A track day at a track.
 * @param venue the level id
 * @param name the track's name, for the costs screen
 * @returns the version (no pay, no rep)
 */
export function trackDayVersionOf(venue: string, name: string): TrackDayVersion {
  return { isFirst: false, key: 0, expires: 0, name: 'TRACK DAY - ' + name, mood: '',
    finishCode: '', km: 0, road: '', scenery: '', traffic: 0, litter: 0, isNight: false, hour: 12,
    style: '', pay: 0, rep: 0, trackDay: true, venue };
}
