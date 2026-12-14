// _wrc2build.mjs <id>: builds a stage headless: counts, AI line time, grade after flattenHairpinRise
const id = process.argv[2]; process.env[id.toUpperCase()] = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { lineRun } = await import('../../src/ai/line.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const { fitClimbRoad } = await import('../../src/world/levels/climbcurves.ts');
const { flattenHairpinRise } = await import('../../src/world/levels/hairpinrise.ts');
const venue = await import(`../../src/world/levels/venues/${id}.ts`);
const t0 = performance.now(); setLevel(id); const level = world.LEVEL, ms = performance.now() - t0;
const run = lineRun(level, makeCar('rally-4x4').spec, 1, Infinity, level.stage.finish);
console.log(id, 'build', ms.toFixed(0), 'ms; km', (level.stage.finish / 1000).toFixed(2), 'props', level.props.length, 'cones', level.cones.length, 'solids', level.solids.length, 'AI line', run.t.toFixed(0), 's');
const U = id.toUpperCase(), f = fitClimbRoad(venue[U + '_ROAD'], venue[U + '_RISE']), road = f.road;
const flat = flattenHairpinRise(road, f.rises);
const dist = [0]; for (let i = 1; i < road.length; i++) dist.push(dist[i-1] + Math.hypot(road[i][0]-road[i-1][0], road[i][1]-road[i-1][1]));
for (const W of [10, 30]) for (const [name, r] of [['raw', f.rises], ['flattened', flat]]) {
  let max = 0, over = 0, over20 = 0; const STEP = 2;
  for (let i = 0; i < road.length; i++) { let j = i; while (j < road.length - 1 && dist[j] - dist[i] < W) j++; if (dist[j]-dist[i] < W*0.9) break; const g = Math.abs(r[j]-r[i])/(dist[j]-dist[i])*100; max = Math.max(max, g); if (g > 15) over += STEP; if (g > 20) over20 += STEP; }
  console.log(`grade over ${W} m ${name}: max ${max.toFixed(1)} %, m over 15 %: ${over}, over 20 %: ${over20}`);
}
