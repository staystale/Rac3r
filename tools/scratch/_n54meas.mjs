// _n54meas.mjs <case> [laps 3] [ranks, comma] - one AI driver alone per rank in the owner's car: flying laps' mean time,
// seconds with the car's middle past the road edge, spins; one json line. Cases are below. The switches come from the env.
import fs from 'node:fs';
import { driveLaps, RIVAL_RANKS, prepLevel } from './_n54lib.mjs';
const DIRS = ['C:/Users/Admin/Desktop/G/_ailaps1229b/new', 'C:/Users/Admin/Desktop/G/_n37-laps', 'C:/Users/Admin/Desktop/G/_ailaps1229b/laps'];
const rowFrom = (level, car) => {
  let best = null;
  for (const dir of DIRS) for (const name of fs.readdirSync(dir).filter((one) => one.startsWith(`${level}_${car}_`) && one.endsWith('.json'))) {
    const lap = JSON.parse(fs.readFileSync(`${dir}/${name}`, 'utf8'));
    if (!best || lap.time < best.time) best = lap;
  }
  return best;
};
const CASES = {
  'croughed-evo9': ['croughed', 'lanced-evo9'], 'croughed-coarsa': ['croughed', 'coarsa-c'],
  thruston: ['thruston', 'hatch-rwd-btcc'], 'brands-indy': ['brands-snatch-indy', 'wrz-awd'],
  'snotterton-100': ['snotterton-100', 'hatch-rwd'], dongington: ['dongington', 'em3-e46'],
  'oulton-fosters': ['oultonpork-fosters', 'lanced-evo9', 'croughed'],
};
const [caseName, lapsArg = '3', rankArg = 'ALL'] = process.argv.slice(2);
const [level, car, source] = CASES[caseName];
const row = { ...rowFrom(source || level, car), };
const lv = prepLevel(level), half = lv.width / 2;
const out = { case: caseName, level, car, ranks: {} };
for (const { rank, from } of RIVAL_RANKS) {
  if (rankArg !== 'ALL' && !rankArg.split(',').includes(rank)) continue;
  let offT = 0, spins = 0, spinning = false, lastT = 0;
  const res = driveLaps({ ...row, level }, level, from, +lapsArg, (carNow, drv, input, q, done) => {
    if (done >= +lapsArg) return;
    if (isFinite(q.dist) && q.dist > half) offT += 1 / 120;
    const speed = Math.hypot(carNow.vx, carNow.vy);
    if (speed > 4) {
      let angle = Math.atan2(carNow.vy, carNow.vx) - carNow.heading; angle = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
      if (!spinning && angle > 1.3) { spinning = true; spins++; } else if (spinning && angle < 0.6) spinning = false;
    }
  }, +(process.env.SEED || 0));
  const times = res.times;
  out.ranks[rank] = { times: times.map((t) => +t.toFixed(2)), mean: +(times.reduce((a, b) => a + b, 0) / Math.max(1, times.length)).toFixed(2),
    off: +(offT / Math.max(1, times.length)).toFixed(2), spins };
}
console.log(JSON.stringify(out));
