import * as L from '../../src/lab.ts';
const { ARDS_LEGS } = await import('../../src/missions/ardsdata.ts');
const { ardsConeSpots } = await import('../../src/missions/ardscones.ts');
for (const leg of ARDS_LEGS) {
  L.setLevel(leg.levelId);
  const lv = L.LEVEL, spots = ardsConeSpots(lv);
  const near = lv.cones.filter((c) => c.kind === 'cone' && spots.some((s) => Math.hypot(c.x - s.x, c.y - s.y) < 25)).length;
  const kinds = {}; for (const c of lv.cones) kinds[c.kind] = (kinds[c.kind] || 0) + 1;
  console.log(leg.id, leg.levelId, 'ards cones', spots.length, 'level cones', lv.cones.length, JSON.stringify(kinds), 'level cones within 25 m of an ards cone:', near);
}
