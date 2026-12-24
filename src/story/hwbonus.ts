// story/hwbonus.ts - THE TIME BONUS on a solo Story highway run (?hwbonus; owner 12-24): a target
// time per run (story/highwayrun.ts targetOf), and a bonus on the pay for beating it. No DOM:
// node tests it (tools/storysavecheck.mjs).

// the tiers, best first: finishing in at most this share of the target time (or, for the last
// row, under the target) earns this share of the run's pay on top
export const BONUS_TIERS: { within: number; isInclusive: boolean; share: number }[] = [
  { within: 0.8, isInclusive: true, share: 1 },
  { within: 0.9, isInclusive: true, share: 0.5 },
  { within: 1, isInclusive: false, share: 0.25 },
];

/**
 * The bonus for a finish time.
 * @param pay the run's pay, pounds
 * @param timeS the finish time from the green, seconds (0: not timed)
 * @param targetS the target time, seconds (0: none)
 * @returns whole pounds, 0 when the target was not beaten
 */
export function bonusOf(pay: number, timeS: number, targetS: number): number {
  if (!(timeS > 0) || !(targetS > 0)) return 0;
  const tier = BONUS_TIERS.find((each) => (each.isInclusive ? timeS <= each.within * targetS
    : timeS < each.within * targetS));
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
