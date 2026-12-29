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
import { liveriesOf, typesOfField } from '../rivallooks.ts';
import type { RivalLook, RivalScene, RivalType } from '../rivallooks.ts';
import { FIX } from '../core/fixes.ts';
import type { AiFront } from '../game/aiupgrades.ts';
import type { AiTune, KindDials } from '../ai/tune.ts';
import { withStyle } from './packstyle.ts';
import type { PackStyle } from './packstyle.ts';
import type { OwnedCar } from './save.ts';

// a rival is built to at most this share over your figure (about 1 % of a lap)
const OVER_FIGURE = 1.1;
// the drivers of a group stand this far apart on the climb, each way
const GROUP_SPREAD = 0.04;
// a driver's own scatter (AiTune.spread), as the blended fields use
const OWN_SPREAD = 0.25;

/** A challenge's field. */
export interface ChallengeField {
  tune: AiTune; front: AiFront; types: RivalType[]; nums: number[];
}

/**
 * How the race looks at a rival's type (game/grid.ts rivalTypeOf): ?ranklooks gives it a rank.
 * @param type the type dealt
 * @returns the look
 */
const lookOf = (type: RivalType): RivalLook => (!FIX.ranklooks ? type : type === 'rookie' ? 'ROOKIE'
  : type === 'amateur' ? 'AMATEUR' : 'PRO');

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
 * @param setup.scene where it is raced, for the rivals' sponsors (rivallooks.ts sceneOf)
 * @param setup.yours your car's body colour (the rivals keep clear of it)
 * @param setup.isNumbered the cars wear race numbers (not on the highway)
 * @param setup.seed picks the one model the rivals drive (the challenge's number)
 * @param setup.styles the challenger's pack style (story/packstyle.ts challengeStyles), none by default
 * @returns the dials, the cars' rule and the look of each
 */
export function challengeField(rank: Rank, rivals: number, car: OwnedCar,
  setup: { diff: number; rep: number; ground: Ground; bands: string[]; pool?: string[];
    seed: number; names: string[]; scene: RivalScene; yours: string; isNumbered: boolean;
    styles?: readonly PackStyle[] }):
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
  const types = typesOfField(Array(rivals).fill(lookOfRank(rank)), []);
  // (the look and the number of each rival are fixed here and told to the race, as the names are)
  const liveries = FIX.rivallooks ? liveriesOf(names.slice(0, rivals).map((name, place) => ({ name,
    carId: roadIdOf(choice), scene: setup.scene, type: lookOf(types[place]) })), setup.yours)
    : undefined;
  const nums = Array.from({ length: rivals }, (unused, place) => 2 + (seed + place * 17) % 97);
  const styled = withStyle(kinds, rivals, setup.styles ?? []);
  return { tune: { ...streetTune(diff, rep), kinds: styled },
    front: { ...rule, pool, names, ...(liveries ? { liveries } : {}),
      nums, aims: Array(rivals).fill(figure) }, types,
    nums: setup.isNumbered ? nums : nums.map(() => 0) };
}
