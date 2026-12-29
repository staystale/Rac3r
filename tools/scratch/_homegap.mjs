// _homegap.mjs - how wide the TYRE RACK's view must be at each home: metres from cars to stacks
process.env.HOMEBUY = '1'; process.env.CARSTLE = '1';
const { allScenes } = await import('../../src/world/levels/homes/scene.ts');
const { parkInYard } = await import('../../src/story/yardpark.ts');
for (const scene of allScenes()) for (const [cars, sets] of [[2, 6], [4, 10]]) {
  const stood = parkInYard(Array.from({ length: cars }, (u, i) => ({ lengthM: 4.2, widthM: 1.8, key: 'c' + i, uses: i })), scene.yard()).filter(Boolean);
  const rack = scene.rack(sets), all = [...stood.map((c) => [c.x, c.y]), ...rack];
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const near = Math.min(...stood.flatMap((c) => rack.map((r) => Math.hypot(c.x - r[0], c.y - r[1]))));
  console.log(scene.id.padEnd(9), cars, 'cars', sets, 'sets: view', (Math.max(...xs) - Math.min(...xs) + 4).toFixed(0), 'x', (Math.max(...ys) - Math.min(...ys) + 4).toFixed(0), 'm, nearest car to a stack', near.toFixed(0), 'm');
}
