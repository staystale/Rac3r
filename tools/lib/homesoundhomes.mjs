// homesoundhomes.mjs - what each Story home sounds like, day and night, as DATA for the mixing plan
// (docs/specs/home-sounds.md): which bed pools run (dB under a stem's -23 LUFS), which one-shot
// kinds play, how far apart (seconds, the GAME's gaps) and how loud. Order: caravan, flat,
// terraced, semi, detached, mansion, castle. Day steps go down or stay level from the caravan to
// the mansion; the voices and cars fade out up the ladder; crickets grow at night.

/** The one-shot kinds: groups of takes and the random ranges every play uses. */
export const KINDS = {
  birds: { groups: [['birds-1', 'birds-2', 'birds-3', 'birds-4', 'birds-5', 'birds-6']],
    far: [0.3, 0.9], pan: 0.85, cluster: 0.25 },
  dog: { groups: [['dogS-1', 'dogS-2', 'dogS-3', 'dogS-4'],
    ['dogB-1', 'dogB-2', 'dogB-3', 'dogB-4', 'dogB-5']], far: [0.55, 1], pan: 0.9, cluster: 0.35 },
  voice: { groups: [['voice-1', 'voice-2', 'voice-3', 'voice-4']], far: [0, 0.2], pan: 0.7, cluster: 0 },
  car: { groups: [['car-1', 'car-2', 'car-3']], far: [0, 0.15], pan: 0.9, sweep: true, cluster: 0 },
  police: { groups: [['police-1']], far: [0, 0.1], pan: 0.9, sweep: true, cluster: 0 },
  door: { groups: [['door-1', 'door-2', 'door-3', 'door-4']], far: [0.2, 0.5], pan: 0.8, cluster: 0.2 },
  mower: { groups: [['mower-1', 'mower-2', 'mower-3']], far: [0.6, 1], pan: 0.8, cluster: 0 },
  gravel: { groups: [['gravel-1', 'gravel-2', 'gravel-3', 'gravel-4']], far: [0, 0.3], pan: 0.6, cluster: 0 },
  crow: { groups: [['crow-1', 'crow-2', 'crow-3', 'crow-4', 'crow-5']], far: [0.5, 1], pan: 0.9, cluster: 0.4 },
  owlA: { groups: [['owlA-1', 'owlA-2']], far: [0.3, 0.8], pan: 0.8, cluster: 0 },
  owlB: { groups: [['owlB-1', 'owlB-2', 'owlB-3']], far: [0.3, 0.8], pan: 0.8, cluster: 0 },
  ghost: { groups: [['ghostA-1', 'ghostA-2'], ['ghostB-1', 'ghostB-2'], ['ghostC-1', 'ghostC-2']],
    far: [0.2, 0.6], pan: 0.9, cluster: 0, inTurn: true },
  water: { groups: [['lap-1', 'lap-2', 'lap-3'], ['trickle-1', 'trickle-2', 'trickle-3']],
    far: [0.1, 0.4], pan: 0.5, cluster: 0.2 },
};

/** dB added to every bed and one-shot below: the one knob for the whole home sound (the tables hold the balance). */
export const MASTER_DB = 8;

/** Every play's random ranges (the same in the game): dB spread, pitch, how far. */
export const RANDOM = { spreadDb: 8, pitch: 0.03, clusterGapS: [1.2, 4.5] };

/**
 * A bed row.
 * @param {string} pool the pool's name
 * @param {number} db level
 * @returns {object} the row
 */
const bed = (pool, db) => ({ pool, db });
/**
 * A one-shot row.
 * @param {number} db level
 * @param {number[]} gap the game's gap, seconds, the least and the most
 * @param {object} more once: play at most this many times in a stretch
 * @returns {object} the row
 */
const shot = (db, gap, more = {}) => ({ db, gap, ...more });

/** The seven homes. */
export const HOMES = {
  caravan: {
    day: { beds: [bed('field-day', -28), bed('game-wind', -39)], shots: {
      birds: shot(-24, [14, 30]), dog: shot(-23, [50, 110]), voice: shot(-22, [30, 70]),
      car: shot(-14, [18, 40]), police: shot(-13, [200, 420]) } },
    night: { beds: [bed('camp-night', -30), bed('game-wind', -41), bed('crickets', -46)], shots: {
      owlA: shot(-24, [200, 400]), voice: shot(-27, [60, 120]), car: shot(-19, [50, 100]),
      dog: shot(-27, [120, 240]) } },
  },
  flat: {
    day: { beds: [bed('estate-day', -28)], shots: {
      door: shot(-23, [30, 70]), voice: shot(-25, [30, 70]), car: shot(-18, [18, 40]) } },
    night: { beds: [bed('estate-night', -31), bed('crickets', -46)], shots: {
      door: shot(-27, [90, 180]), voice: shot(-29, [60, 120]), car: shot(-22, [50, 100]) } },
  },
  terraced: {
    day: { beds: [bed('street-day', -29)], shots: {
      birds: shot(-26, [14, 30]), dog: shot(-25, [60, 120]), mower: shot(-28, [90, 180]),
      voice: shot(-29, [40, 80]), car: shot(-25, [60, 110]) } },
    night: { beds: [bed('street-night', -33), bed('crickets', -44)], shots: {
      voice: shot(-33, [90, 180]), dog: shot(-29, [150, 300]), car: shot(-29, [120, 220]) } },
  },
  semi: {
    day: { beds: [bed('suburb-day', -29.5)], shots: {
      birds: shot(-27, [14, 30]), dog: shot(-27, [70, 140]), mower: shot(-30, [100, 200]),
      voice: shot(-35, [60, 120]), car: shot(-33, [120, 200]) } },
    night: { beds: [bed('suburb-night', -38), bed('crickets', -42)], shots: {
      voice: shot(-38, [120, 240]), car: shot(-33, [150, 260]) } },
  },
  detached: {
    day: { beds: [bed('garden-day', -29)], shots: { birds: shot(-27.5, [14, 30]) } },
    night: { beds: [bed('garden-night', -41), bed('crickets', -40.5)], shots: {} },
  },
  mansion: {
    day: { beds: [bed('formal-day', -33.2), bed('fountain', -36.2)], shots: {
      birds: shot(-28, [16, 34]), gravel: shot(-28, [50, 100]) } },
    night: { beds: [bed('formal-night', -43), bed('fountain', -44), bed('crickets', -39.5)], shots: {
      gravel: shot(-31, [100, 200]) } },
  },
  castle: {
    day: { beds: [bed('hill-day', -34.5), bed('game-wind', -46), bed('moat', -38.5)], shots: {
      crow: shot(-30, [25, 60]), water: shot(-33, [12, 30]) } },
    night: { beds: [bed('hill-night', -40), bed('game-wind', -46), bed('moat', -43),
      bed('crickets', -39)], shots: {
      owlB: shot(-24, [70, 140]), ghost: shot(-32, [100, 200]), water: shot(-36, [12, 30]) } },
  },
};
