// homesoundhomes.mjs - what each Story home sounds like, day and night, as DATA for the mixing plan
// (docs/specs/home-sounds.md): which bed pools run (dB under a stem's -23 LUFS), which one-shot
// kinds play, how far apart (seconds, the GAME's gaps) and how loud. Order: caravan, flat,
// terraced, semi, detached, mansion, castle. Day steps go down or stay level from the caravan to
// the mansion; the voices and cars fade out up the ladder; crickets grow at night.

/**
 * The one-shot kinds: groups of takes and the random ranges every play uses. dry: played as
 * recorded (no dulling or echo, only the level and a left-right place vary); spread: dB range.
 */
export const KINDS = {
  chirp: { groups: [['chirp-1', 'chirp-2', 'chirp-3', 'chirp-4', 'chirp-5']], far: [0.3, 0.8],
    pan: 0.85, cluster: 0 },
  song: { groups: [['song-1', 'song-2', 'song-3']], far: [0.2, 0.6], pan: 0.85, cluster: 0 },
  dog: { groups: [['dogA-1', 'dogA-2', 'dogA-3', 'dogA-4'], ['dogB-1', 'dogB-2', 'dogB-3', 'dogB-4']],
    far: [0, 0], pan: 0.9, cluster: 0, dry: true, spread: 10 },
  voice: { groups: [['voice-1', 'voice-2', 'voice-3', 'voice-4', 'voice-5']], far: [0, 0], pan: 0.7,
    cluster: 0, dry: true },
  car: { groups: [['car-1', 'car-2', 'car-3']], far: [0, 0], pan: 0.9, sweep: true, cluster: 0,
    dry: true },
  police: { groups: [['police-1']], far: [0, 0], pan: 0.9, sweep: true, cluster: 0, dry: true },
  door: { groups: [['door-1', 'door-2', 'door-3', 'door-4']], far: [0, 0], pan: 0.8, cluster: 0.2,
    dry: true },
  mower: { groups: [['mower-1', 'mower-2', 'mower-3']], far: [0, 0.3], pan: 0.8, cluster: 0 },
  crow: { groups: [['crow-1', 'crow-2', 'crow-3', 'crow-4', 'crow-5']], far: [0.3, 0.8], pan: 0.9,
    cluster: 0.3 },
  owlA: { groups: [['owlA-1', 'owlA-2']], far: [0, 0], pan: 0.8, cluster: 0, dry: true },
  owlB: { groups: [['owlB-1', 'owlB-2', 'owlB-3']], far: [0, 0], pan: 0.8, cluster: 0, dry: true },
  ghost: { groups: [['ghost-1', 'ghost-2', 'ghost-3', 'ghost-4', 'ghost-5', 'ghost-6']],
    far: [0, 0], pan: 0.9, cluster: 0, dry: true },
  water: { groups: [['lap-1', 'lap-2', 'lap-3'], ['trickle-1', 'trickle-2', 'trickle-3']],
    far: [0, 0.3], pan: 0.5, cluster: 0.2 },
};

/** dB added to every bed and one-shot below: the one knob for the whole home sound (the tables hold the balance). */
export const MASTER_DB = 8;

/** Every play's random ranges (the same in the game): dB spread, pitch, how far. */
export const RANDOM = { spreadDb: 8, pitch: 0.02, clusterGapS: [1.2, 4.5] };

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
    day: { beds: [bed('field-day', -30.7), bed('game-wind', -39)], shots: {
      chirp: shot(-37, [120, 300]), dog: shot(-23, [40, 120]), voice: shot(-25, [30, 70]),
      car: shot(-14, [18, 40]), police: shot(-13, [200, 420]) } },
    night: { beds: [bed('field-night', -32.7), bed('game-wind', -41), bed('crickets', -46)], shots: {
      owlA: shot(-24, [200, 400]), voice: shot(-26.5, [60, 120]), car: shot(-19, [50, 100]),
      dog: shot(-27, [40, 120]) } },
  },
  flat: {
    day: { beds: [bed('estate-day', -33.1)], shots: {
      chirp: shot(-37, [120, 300]), door: shot(-23, [30, 70]), voice: shot(-27.5, [30, 70]),
      car: shot(-18, [18, 40]) } },
    night: { beds: [bed('estate-night', -36.1), bed('crickets', -46)], shots: {
      door: shot(-27, [90, 180]), voice: shot(-28.7, [60, 120]), car: shot(-22, [50, 100]) } },
  },
  terraced: {
    day: { beds: [bed('street-day', -29.9)], shots: {
      chirp: shot(-37, [120, 300]), dog: shot(-25, [40, 120]), mower: shot(-28, [90, 180]),
      voice: shot(-25, [40, 80]), car: shot(-25, [60, 110]) } },
    night: { beds: [bed('street-night', -33.9), bed('crickets', -44)], shots: {
      voice: shot(-31.2, [90, 180]), dog: shot(-29, [40, 120]), car: shot(-29, [120, 220]) } },
  },
  semi: {
    day: { beds: [bed('suburb-day', -32.4)], shots: {
      chirp: shot(-31, [40, 100]), dog: shot(-27, [40, 120]), mower: shot(-30, [100, 200]),
      voice: shot(-29.5, [60, 120]), car: shot(-33, [120, 200]) } },
    night: { beds: [bed('suburb-night', -40.9), bed('crickets', -42)], shots: {
      voice: shot(-33.2, [120, 240]), car: shot(-33, [150, 260]) } },
  },
  detached: {
    day: { beds: [bed('garden-day', -37.9)], shots: {} },
    night: { beds: [bed('garden-night', -43.9), bed('crickets', -40.5)], shots: {} },
  },
  mansion: {
    day: { beds: [bed('formal-day', -41.3), bed('fountain', -44.3)], shots: {
      song: shot(-31, [20, 45]) } },
    night: { beds: [bed('formal-night', -51.3), bed('fountain', -52), bed('crickets', -39.5)], shots: {} },
  },
  castle: {
    day: { beds: [bed('hill-day', -35.4), bed('game-wind', -46), bed('moat', -39.4)], shots: {
      crow: shot(-30, [25, 60]), water: shot(-33, [12, 30]) } },
    night: { beds: [bed('hill-night', -40.9), bed('game-wind', -46), bed('moat', -43.9),
      bed('crickets', -39)], shots: {
      owlB: shot(-24, [70, 140]), ghost: shot(-32, [100, 200]), water: shot(-36, [12, 30]) } },
  },
};

// the game's table = the table above with the owner's changes after listening (round 3): every
// bird 3 dB down (songs, chirps and the beds that hold birdsong), crickets 2 dB down, talk 4 dB up
// (on the phone-filtered level), and no played car or police clips (the real cars sound: the
// game's engine and siren voices)
const BIRD_BEDS = new Set(['garden-day', 'formal-day', 'suburb-day']);
const DROPPED_KINDS = new Set(['car', 'police']);
// the game's ids of the homes
const GAME_IDS = { terraced: 'terrace', castle: 'carstle' };

/**
 * The table the game uses.
 * @returns {object} homes by the game's ids, each {day, night}
 */
export function gameTable() {
  const out = {};
  for (const [home, times] of Object.entries(HOMES)) {
    const entry = {};
    for (const when of ['day', 'night']) {
      const beds = times[when].beds.map((row) => ({ pool: row.pool, db: row.db
        + (BIRD_BEDS.has(row.pool) ? -3 : 0) + (row.pool === 'crickets' ? -2 : 0) }));
      const shots = {};
      for (const [kind, row] of Object.entries(times[when].shots)) {
        if (DROPPED_KINDS.has(kind)) continue;
        const db = row.db + (kind === 'chirp' || kind === 'song' ? -3 : 0) + (kind === 'voice' ? 4 : 0);
        shots[kind] = { db, gap: row.gap };
      }
      entry[when] = { beds, shots };
    }
    out[GAME_IDS[home] ?? home] = entry;
  }
  return out;
}
