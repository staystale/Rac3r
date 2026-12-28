// story/challengefield.ts - THE RIVALS OF A CHALLENGE (?challenges): drivers of the challenge's
// rank (their place on the climb, story/ranks.ts RIVAL_RANKS, as the graded fields use it) in cars
// as quick as yours: each car is built up to YOUR car's figure (story/carpace.ts) from the cars of
// your class, never past your own ENGINE and BODY levels or out of the event's class. So it is
// harder by skill only. Same ground, same limits for both sides.
import { RIVAL_RANKS, lookOfRank } from './ranks.ts';
import type { Rank } from './ranks.ts';
import { climbDials } from './careerramp.ts';
import { paceFigure } from './carpace.ts';
import type { Ground } from './carpace.ts';
import { streetTune } from './streetrace.ts';
import { carRangeOf } from '../game/aiupgrades.ts';
import { classMates } from '../carclass.ts';
import { roadIdOf } from '../raceversions.ts';
import { specAt } from '../seriesspec.ts';
import { typesOfField } from '../rivallooks.ts';
import type { RivalType } from '../rivallooks.ts';
import type { AiFront } from '../game/aiupgrades.ts';
import type { AiTune, KindDials } from '../ai/tune.ts';
import type { OwnedCar } from './save.ts';

// a rival is built to at most this share over your figure (about 1 % of a lap)
const OVER_FIGURE = 1.1;
// the drivers of a group stand this far apart on the climb, each way
const GROUP_SPREAD = 0.04;
// a driver's own scatter (AiTune.spread), as the blended fields use
const OWN_SPREAD = 0.25;

/** A challenge's field. */
export interface ChallengeField { tune: AiTune; front: AiFront; types: RivalType[] }

/**
 * Where on the climb a rank's drivers ride: the middle of its stretch (the top rank's is past its
 * start).
 * @param rank the rank
 * @returns a point 0..2 on the climb
 */
export function climbOfRank(rank: Rank): number {
  const index = RIVAL_RANKS.findIndex((row) => row.rank === rank);
  const from = RIVAL_RANKS[index].from, upto = RIVAL_RANKS[index + 1]?.from ?? 2;
  return from + (upto - from) / 2;
}

/**
 * The field of a challenge.
 * @param rank the rivals' rank
 * @param rivals how many
 * @param car your car (its levels are the limit for both sides)
 * @param setup the difficulty (0..4), your rep, the ground and the event's classes
 * @param setup.diff the difficulty, 0..4
 * @param setup.rep your rep
 * @param setup.ground the ground it is raced on
 * @param setup.bands the classes no rival's build leaves
 * @param setup.pool the cars to deal from (none: your class's)
 * @param setup.names the rivals' names by place (the race deals them as the card tells them)
 * @param setup.seed picks the one model the rivals drive (the challenge's number)
 * @returns the dials, the cars' rule and the look of each
 */
export function challengeField(rank: Rank, rivals: number, car: OwnedCar,
  setup: { diff: number; rep: number; ground: Ground; bands: string[]; pool?: string[];
    seed: number; names: string[] }):
  ChallengeField {
  const { diff, rep, ground, bands, seed, names } = setup, centre = climbOfRank(rank);
  const kwPerTonne = specAt(car.carId, car.levels)?.kwPerTonne ?? 0;
  const figure = paceFigure(roadIdOf(car.carId), kwPerTonne, ground);
  const { engine, body } = car.levels;
  const mates = setup.pool?.length ? setup.pool : classMates(car.carId, car.levels);
  const rule: AiFront = { slots: [], quick: [], pick: [], engine, body, restEngine: engine,
    restBody: body, bands, ground };
  const kept = mates.filter((entry) => (carRangeOf(rule, entry)?.[0] ?? 0) <= figure * OVER_FIGURE);
  // (one model for the whole field, steady for the challenge: the card shows the car dealt)
  const choice = (kept.length ? kept : mates)[seed % (kept.length || mates.length)];
  const pool = [choice];
  const kinds = Array.from({ length: rivals }, (unused, place): KindDials => ({
    own: { ...climbDials(diff, centre + GROUP_SPREAD * (place - (rivals - 1) / 2)),
      spread: OWN_SPREAD } }));
  return { tune: { ...streetTune(diff, rep), kinds },
    front: { ...rule, pool, names, aims: Array(rivals).fill(figure) },
    types: typesOfField(Array(rivals).fill(lookOfRank(rank)), []) };
}
