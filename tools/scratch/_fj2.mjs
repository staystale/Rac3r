import { FUDJI_SPEC } from '../../src/world/levels/fudji-drift.ts';
import { venueBuild } from '../../src/world/venue.ts';
import { autoKerbs } from '../../src/world/subtrack.ts';
import { querySubtrack } from '../../src/world/tyrewall.ts';
const b = venueBuild(FUDJI_SPEC), sub = b.loops.drift;
console.log('scale', b.scale, 'lap', sub.totalDist.toFixed(1));
const at = (x, y) => querySubtrack(sub, x * b.scale, y * b.scale).trackDist.toFixed(0);
console.log('node118', at(-75.3, 638.4), 'node24', at(366.6, -67.3));
for (const maxR of [85, 170]) {
  const k = autoKerbs(sub, { maxR, exitR: 0, width: 2.0, minTurn: 20, mergeGap: 12 });
  console.log(maxR, JSON.stringify(k.map((c) => [c.startDist.toFixed(0), c.endDist.toFixed(0), c.side, (c.radius ?? c.r ?? '').toString().slice(0, 5)])));
}
