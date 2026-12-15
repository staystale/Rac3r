process.env.MUGELLO = '1';
const { MUGELLO_SPEC } = await import('../../src/world/levels/mugello-venue.ts');
const { venueBuild } = await import('../../src/world/venue.ts');
for (const minR of [3, 5, 6, 8, 10]) {
  const b = venueBuild({ ...MUGELLO_SPEC, minR });
  console.log(minR, b.loops.gp.totalDist.toFixed(1));
}
