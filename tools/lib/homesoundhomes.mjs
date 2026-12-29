// homesoundhomes.mjs - what each Story home sounds like, day and night: the loops (dB under the
// stem level of -23 LUFS) and the one-shots (dB, the seconds between them in the GAME: "game", and
// in the DEMO: "gap", shorter so all are heard in 50 s). The steps between homes are the point:
// voices and cars fade out up the ladder, crickets and birdsong come up. Order: caravan, flat,
// terraced, semi, detached, mansion, castle.

/**
 * One one-shot row.
 * @param {number} db level
 * @param {number[]} game min and max seconds between plays in the game
 * @param {number[]} gap min and max seconds between plays in the demo
 * @param {object} more first (first play, seconds), count (plays at most), cycle (variants in turn)
 * @returns {object} the row
 */
const shot = (db, game, gap, more = {}) => ({ db, game, gap, ...more });

/** The seven homes. */
export const HOMES = {
  caravan: {
    day: { loops: { 'wind-open': -22 }, shots: {
      birds: shot(-17, [14, 26], [6, 10]), dog: shot(-24, [45, 90], [15, 21]),
      voice: shot(-24, [30, 60], [10, 15]), car: shot(-9, [14, 30], [14, 19], { first: 6 }) } },
    night: { loops: { 'wind-open': -26, 'crickets-a': -34 }, shots: {
      owl: shot(-24, [150, 300], [40, 50], { first: 24, count: 1 }), voice: shot(-30, [60, 120], [18, 26]),
      car: shot(-13, [45, 90], [26, 34], { first: 9 }), dog: shot(-28, [90, 180], [28, 36], { first: 17 }) } },
  },
  flat: {
    day: { loops: { hum: -24 }, shots: {
      door: shot(-24, [25, 60], [9, 14]), voice: shot(-27, [25, 50], [8, 13]),
      car: shot(-13, [16, 32], [15, 20], { first: 5 }) } },
    night: { loops: { hum: -28, 'crickets-a': -34 }, shots: {
      door: shot(-28, [80, 160], [28, 36], { first: 12 }), voice: shot(-31, [45, 90], [14, 20]),
      car: shot(-16, [40, 80], [24, 30], { first: 10 }) } },
  },
  terraced: {
    day: { loops: { breeze: -34 }, shots: {
      birds: shot(-16, [14, 28], [6, 10]), dog: shot(-25, [50, 100], [16, 24]),
      mower: shot(-26, [70, 140], [30, 40], { first: 10, count: 1 }), voice: shot(-31, [40, 80], [12, 18]),
      car: shot(-20, [40, 80], [30, 38], { first: 14, count: 1 }) } },
    night: { loops: { breeze: -36, 'crickets-a': -31 }, shots: {
      voice: shot(-35, [80, 160], [24, 32], { first: 8 }), dog: shot(-28, [120, 240], [30, 40], { first: 22 }),
      car: shot(-23, [90, 180], [40, 50], { first: 30, count: 1 }) } },
  },
  semi: {
    day: { loops: { breeze: -30 }, shots: {
      birds: shot(-15, [12, 26], [5, 9]), dog: shot(-27, [60, 120], [18, 26]),
      mower: shot(-29, [80, 160], [30, 40], { first: 16, count: 1 }), voice: shot(-36, [50, 100], [14, 20]),
      car: shot(-26, [80, 160], [40, 50], { first: 22, count: 1 }) } },
    night: { loops: { breeze: -33, 'crickets-a': -28, 'crickets-b': -37 }, shots: {
      voice: shot(-40, [100, 200], [26, 34], { first: 10 }),
      car: shot(-28, [120, 240], [40, 50], { first: 34, count: 1 }) } },
  },
  detached: {
    day: { loops: { breeze: -24 }, shots: { birds: shot(-14, [12, 24], [5, 9]) } },
    night: { loops: { breeze: -30, 'crickets-a': -25, 'crickets-b': -33 }, shots: {} },
  },
  mansion: {
    day: { loops: { fountain: -27 }, shots: {
      birds: shot(-15, [14, 28], [6, 10]), gravel: shot(-27, [40, 80], [12, 18], { first: 8 }) } },
    night: { loops: { fountain: -31, 'crickets-a': -22, 'crickets-b': -28 }, shots: {
      gravel: shot(-30, [90, 180], [28, 36], { first: 15 }) } },
  },
  castle: {
    day: { loops: { 'wind-dark': -22, moat: -31 }, shots: {
      crow: shot(-24, [20, 45], [8, 12]) } },
    night: { loops: { 'wind-dark': -25, moat: -33, 'crickets-a': -21, 'crickets-b': -26 }, shots: {
      owl: shot(-21, [60, 120], [15, 19], { first: 6 }),
      ghost: shot(-30, [90, 180], [13, 17], { first: 14, cycle: true }) } },
  },
};

/** Notes the report carries on how the demo differs from the game. */
export const GAME_NOTES = [
  'Demo gaps between one-shots are shorter than the game gaps (see homes.json game vs gap).',
  'Every demo mix has the same one gain on top of the game gains (demoGainDb).',
];
