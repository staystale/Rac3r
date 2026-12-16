import fs from 'fs';
for (const l of fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean)) {
  const d = JSON.parse(l);
  console.log(d.entry, d.seed, JSON.stringify(d.target), 'cars', d.roamCars, 'mov', JSON.stringify(d.movingAfter120), 'park', d.parkedMean, 'st10', d.stuck10, 'st60', d.stuck60, 'worst', d.worstStill, 'contacts', d.contacts, 'pb', d.putBacks, 'yields', d.yields, 'holds', d.holds, d.holdS, 'ms', d.msTick, 'max', d.maxTickMs, 'slow', d.slowTicks, d.slowest, 'wall', d.wallS);
}
