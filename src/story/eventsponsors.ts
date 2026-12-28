// story/eventsponsors.ts - SPONSORED EVENTS (?deals; owner 12-28: "perhaps some events can be
// sponsor-branded events"): about one event in three has a sponsor, always the same one. The table
// is data: the event's id, its sponsor and why that one fits. Events KEEP their own names. The
// sponsor must be open at the event's career point (tools/eventsponsorcheck.mjs checks it); small
// and local names early, big ones late. No DOM.

/** One sponsored event: its sponsor (a brand id of src/sponsors.ts) and the reason it fits. */
export interface EventSponsor { brand: string; why: string }

/** The sponsored events by event id. THE OWNER'S TO CHANGE (one line an event). */
export const EVENT_SPONSORS: Record<string, EventSponsor> = {
  'banger-bash': { brand: 'cash4clunkers', why: 'the scrap yard for a field of bangers' },
  'hilltop-hustle': { brand: 'wanlee', why: 'budget tyres for a first hill climb' },
  'forest-fastlane': { brand: 'avan', why: 'budget tyres for a first rally' },
  'club-cross-cup': { brand: 'spum', why: 'the starter tyre brand at the first rallycross' },
  'bumper-to-bumper': { brand: 'dodgydave', why: 'the dodgy dealer for the first stock cars' },
  'cheap-hatch-cup': { brand: 'hiyundai', why: 'a budget hatch maker for the cheap hatches' },
  'folk-friday': { brand: 'slippypistons', why: 'a local parts shop for a folk race' },
  'sheepdog-trials': { brand: 'fent', why: 'a farm maker for the farm race' },
  'cowpatt-clubman': { brand: 'massie', why: 'a farm maker for a farm lane rally' },
  'mow-money': { brand: 'jondear', why: 'a farm maker for the mowing race' },
  'saloon-series': { brand: 'pugoat', why: 'a mainstream make for the tin-top saloons' },
  'folk-sunday-cup': { brand: 'firestoned', why: 'farm tyres for the folk cup' },
  'sixteen-valve-scrum': { brand: 'creemoil', why: 'an oil brand for the first engine-hungry cars' },
  'half-and-half': { brand: 'kum', why: 'road-and-track tyres for a half tarmac, half dirt race' },
  'cheese-and-brakes': { brand: 'kwikfib', why: 'the fitter for a rally that wears brakes' },
  'stadium-slide': { brand: 'stadyum', why: 'the stadium truck maker for the stadium' },
  'sand-in-your-sandwiches': { brand: 'dunflop', why: 'rally tyres for a loose-surface rally' },
  'featherweight-frenzy': { brand: 'lotuss', why: 'the lightweight maker for the lightweights' },
  'spikes-peak-push': { brand: 'brembro', why: 'brakes for the big hill climb' },
  'second-mortgage-series': { brand: 'shelled', why: 'a big fuel brand for the long, rich series' },
  'third-mortgage-world-tour': { brand: 'redbullock', why: 'the biggest brand for the top series' },
};

/**
 * The sponsor of an event.
 * @param eventId the Story event's id
 * @returns the sponsor, or undefined when the event has none
 */
export const sponsorOfEvent = (eventId: string): EventSponsor | undefined =>
  EVENT_SPONSORS[eventId];
