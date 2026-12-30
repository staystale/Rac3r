// _n63alloc.mjs - BYTES THE TRAFFIC STEP ALLOCATES with 0 and with 250 standing yard cars (?homegarage):
// the player drives past the field, 20,000 steps of 1/120 s, heapUsed after a forced collection at the
// start and at the end (no collection in between is forced: the numbers are what the steps made).
// node --expose-gc tools/scratch/_n63alloc.mjs [cars 250] [steps 20000]
import { createTraffic } from '../../src/traffic.ts';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';

const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6);
const STEPS = Number(process.argv[3] || 20000), DT = 1 / 120;
/** Bytes a run of steps made, for a count of standing cars and a view that shows all or none. */
function measure(count, isViewAll) {
  const traffic = createTraffic({ rnd: () => 0.5 });
  const stands = Array.from({ length: count }, (unused, i) => ({ livery: null, bay: {
    x: (i % 25) * 3 - 36, y: 10 + Math.floor(i / 25) * 7.5, heading: -Math.PI / 2, len: 0, wid: 0,
    kind: 'forward', lot: 'home', carId: POOL[(i * 7) % POOL.length].id } }));
  traffic.parkYard(stands);
  const player = { x: -60, y: 60, vx: 18, vy: -3, heading: 0, yawRate: 0 };
  const visible = isViewAll ? () => true : () => false;
  globalThis.gc();
  const before = process.memoryUsage().heapUsed;
  for (let step = 0; step < STEPS; step++) {
    player.x += player.vx * DT;
    player.y += player.vy * DT;
    if (player.x > 80) { player.x = -60; player.y = 60; }
    traffic.step(DT, { player, others: [], visible });
  }
  const used = process.memoryUsage().heapUsed - before;
  return { used, awake: traffic.cars.length, standing: traffic.standing.length };
}
for (const [label, count, all] of [['0 cars', 0, true], ['250, none in view', 250, false],
  ['250, all in view', 250, true]]) {
  const result = measure(count, all);
  console.log(`${label.padEnd(20)} heap change over ${STEPS} steps: ${(result.used / 1048576).toFixed(2)} MB `
    + `= ${(result.used / STEPS).toFixed(1)} bytes a step (awake ${result.awake}, drawn-only ${result.standing})`);
}

// the allocation sampling profile of a run: all that was allocated, collected or not, and the top
// places (CDP HeapProfiler.startSampling)
if (process.argv.includes('--profile')) {
  const { Session } = await import('node:inspector');
  const session = new Session();
  session.connect();
  const send = (method, params) => new Promise((done, fail) => session.post(method, params,
    (err, out) => (err ? fail(err) : done(out))));
  for (const [label, count, all] of [['0 cars', 0, true], ['250 in view', 250, true]]) {
    await send('HeapProfiler.startSampling', { samplingInterval: 256,
      includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
    measure(count, all);
    const { profile } = await send('HeapProfiler.stopSampling');
    const places = new Map();
    let total = 0;
    const walk = (node) => {
      const frame = node.callFrame;
      const key = frame.functionName + ' ' + frame.url.split('/').slice(-2).join('/') + ':' + (frame.lineNumber + 1);
      places.set(key, (places.get(key) || 0) + node.selfSize);
      total += node.selfSize;
      node.children.forEach(walk);
    };
    walk(profile.head);
    console.log(label + ': sampled allocation ' + (total / 1048576).toFixed(1) + ' MB over ' + STEPS + ' steps; top five:');
    [...places].sort((one, two) => two[1] - one[1]).slice(0, 5).forEach(([place, bytes]) =>
      console.log('  ' + (bytes / 1048576).toFixed(2) + ' MB  ' + place));
  }
}
