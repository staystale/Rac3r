// _n54qw.mjs <level> <rank> - the blend over one flying lap: share of the lap at each blend value, lap time
import { driveLaps, ownerRows, RIVAL_RANKS } from './_n54lib.mjs';
const [level, rank] = process.argv.slice(2);
const row = ownerRows()[0], bins = new Array(11).fill(0); let n = 0, cornerShare = 0;
const res = driveLaps(row, level, RIVAL_RANKS.find((r) => r.rank === rank).from, 3, (car, drv, input, q, done) => {
  if (done !== 2) return; bins[Math.round((drv.state.qw ?? 0) * 10)]++; n++; });
console.log(level, rank, 'lap', res.times.map((t) => t.toFixed(1)).join(' '), 'qw share by tenth', bins.map((b) => Math.round(100 * b / n)).join(' '));
