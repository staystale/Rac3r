process.env.HOCKENHEIM = '1';
const { HOCKENHEIM_SPEC } = await import('../../src/world/levels/hockenheim-venue.ts');
const { venueBuild } = await import('../../src/world/venue.ts');
for (const minR of [3, 5, 6, 8, 10]) {
  const b = venueBuild({ ...HOCKENHEIM_SPEC, minR });
  console.log(minR, b.loops.gp.totalDist.toFixed(1));
}
