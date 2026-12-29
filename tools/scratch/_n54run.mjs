// _n54run.mjs <level> <rank|ALL> [laps 3] - owner's Croughed car alone, flying laps per rank (LB_SHARE overrides the share)
import { driveLaps, ownerRows, RIVAL_RANKS } from './_n54lib.mjs';
const [levelId, rankArg = 'ALL', lapsArg = '3'] = process.argv.slice(2);
const row = ownerRows().find((r) => r.level === levelId) ?? ownerRows()[0];
for (const { rank, from } of RIVAL_RANKS) {
  if (rankArg !== 'ALL' && rank !== rankArg) continue;
  const began = performance.now();
  const res = driveLaps(row, levelId, from, +lapsArg, null);
  console.log(rank.padEnd(9), res.times.map((x) => x.toFixed(2)).join(' '), 'share', res.traits.linkShare ?? '-', ((performance.now() - began) / 1000).toFixed(1) + 's');
}
