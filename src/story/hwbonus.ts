// story/hwbonus.ts - THE TIME BONUS on a solo Story highway run (?hwbonus; owner 12-24): a target
// time per run (story/highwayrun.ts targetOf), and a bonus on the pay for beating it. No DOM:
// node tests it (tools/storysavecheck.mjs).

// the tiers, best first: finishing in at most this share of the target time (or, for the last
// row, under the target) earns this share of the run's pay on top
export const BONUS_TIERS: { grade: string; within: number; isInclusive: boolean;
  share: number }[] = [
  { grade: 'A', within: 0.8, isInclusive: true, share: 1 },
  { grade: 'B', within: 0.9, isInclusive: true, share: 0.5 },
  { grade: 'C', within: 1, isInclusive: false, share: 0.25 },
];
// the grade of a finish that did not beat the target (it still gets the run's pay)
const SLOW_GRADE = 'D';

/**
 * The tier a finish time earns.
 * @param timeS the finish time from the green, seconds (0: not timed)
 * @param targetS the target time, seconds (0: none)
 * @returns the tier's place in BONUS_TIERS, -1 when the target was not beaten
 */
const tierAt = (timeS: number, targetS: number): number => (timeS > 0 && targetS > 0
  ? BONUS_TIERS.findIndex((each) => (each.isInclusive ? timeS <= each.within * targetS
    : timeS < each.within * targetS)) : -1);

/**
 * The grade of a finished run by its time, and what the next grade up takes.
 * @param timeS the finish time from the green, seconds (0: not timed)
 * @param targetS the target time, seconds (0: none)
 * @returns the grade ('' when the run is not timed), the next one up and its time ('' and 0 at
 *   the top)
 */
export function gradeOf(timeS: number, targetS: number):
{ grade: string; next: string; nextS: number } {
  if (!(timeS > 0) || !(targetS > 0)) return { grade: '', next: '', nextS: 0 };
  const tier = tierAt(timeS, targetS);
  const above = BONUS_TIERS[tier < 0 ? BONUS_TIERS.length - 1 : tier - 1];
  return { grade: BONUS_TIERS[tier]?.grade ?? SLOW_GRADE, next: above?.grade ?? '',
    nextS: above ? above.within * targetS : 0 };
}

/**
 * The bonus for a finish time.
 * @param pay the run's pay, pounds
 * @param timeS the finish time from the green, seconds (0: not timed)
 * @param targetS the target time, seconds (0: none)
 * @returns whole pounds, 0 when the target was not beaten
 */
export function bonusOf(pay: number, timeS: number, targetS: number): number {
  const tier = BONUS_TIERS[tierAt(timeS, targetS)];
  return tier ? Math.round(pay * tier.share) : 0;
}

/**
 * A time as m:ss.
 * @param seconds whole seconds
 * @returns the text
 */
export function clockText(seconds: number): string {
  const whole = Math.round(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}
