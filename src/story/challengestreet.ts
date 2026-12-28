// story/challengestreet.ts - A STREET CHALLENGE AS A STREET RACE (?challenges): the existing street
// race path, made by hand: a short road, 1 to 3 rivals, no entry fee, one paid place, the rep
// ladder of a challenge. It pays and settles as any street race (story/streetrace.ts payStreet).
import { seededRandom } from './storyday.ts';
import { NAME_MAX, codeOf, pickRoadScenery } from './highwayrun.ts';
import { hashOf, moneyOfChallenge } from './challenge.ts';
import type { ChallengeDef } from './challenge.ts';
import { climbOfRank } from './challengefield.ts';
import { RIVAL_RANKS } from './ranks.ts';
import type { StreetVersion } from './streetrace.ts';
import type { StorySave } from './save.ts';

// the road's length: the first rank's, and what each rank adds, km
const KM_FIRST = 3, KM_PER_RANK = 1;
const TRAFFIC = 0.3, LITTER = 0.3;

/**
 * The street challenge as a street race.
 * @param def the challenge
 * @param save the save
 * @param hour the game hour now
 * @returns the race
 */
export function streetChallengeOf(def: ChallengeDef, save: StorySave, hour: number):
StreetVersion {
  const key = 1e9 + hashOf(def.id) % 1e8, random = seededRandom(hashOf(def.id));
  const { road, scenery } = pickRoadScenery(random, Math.max(save.rep, def.openRep));
  const length = KM_FIRST + KM_PER_RANK * RIVAL_RANKS.findIndex((row) => row.rank === def.rank);
  const money = moneyOfChallenge(save, def), field = def.rivals + 1;
  return { isFirst: false, key, expires: 0, name: 'CHALLENGE'.slice(0, NAME_MAX), mood: '',
    finishCode: codeOf(length), km: length, road, scenery, traffic: TRAFFIC, litter: LITTER,
    isNight: hour >= 22 || hour < 5, hour, style: '', pay: money.prize, rep: money.rep,
    street: true, rivals: def.rivals, paidKind: 'top3', paidPlaces: 1, ladder: [money.prize],
    fee: 0, tier: def.rank, spec: '', specIndex: -1, skill: climbOfRank(def.rank) / 2,
    rampRep: Math.max(save.rep, def.openRep),
    repLadder: [money.rep, ...Array(field - 1).fill(money.lossRep)], challenge: def.id };
}
