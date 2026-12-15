// cn-solids.mjs - solids and barriers near the cone apron (to choose a crash target)
import { buildTestCentre } from '../../src/world/levels/testcentre.ts';
const level = buildTestCentre();
const near = level.solids.map((one) => ({ x: one.x, y: one.y, kind: one.kind, d: Math.hypot(one.x - 110, one.y - 117) }))
  .sort((a, b) => a.d - b.d).slice(0, 6);
console.log(JSON.stringify(near));
console.log('barriers', (level.barriers || []).length);
