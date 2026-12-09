// _trafficrigs.mjs - THE HIGHWAY'S LORRIES, MEASURED (scratch, 12-08, ?hwlorries). The real highway, the
// player on ?autopilot, the sim stepped by hand (determinism.mjs). Per road (ROAD=motorway|interstate|
// dual|walled|twisty, SCENERY=canyon for the Deaf Valley roads):
//  SHARE   RUN_S s (default 300): rigs put on the road (rigsMade), refused for room, the vehicles put on
//          (placed + recycled), the live rigs a second (mean, max), the rigs' highest speed (km/h), the lane
//          a rig was in (share in lane 0), the longest a traffic vehicle stood still on the road (s), the
//          trailers by choice.
//  ROLL    (ROLL=1) one live rig rolled (roll.ts startRoll on its trailer) and 4 s on: the load pieces lost,
//          the loose objects thrown (cones debris), the tanker's litres left, pin free.
// [ROAD=motorway] [RUN_S=300] [ROLL=1] [RAC3R_QUERY="&hwlorries=1&cargo=1&cargomore=1&cargospill=1&cargoloose=1"]
//   CHECK_PORT=8099 node tools/scratch/_trafficrigs.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const ROAD = process.env.ROAD || 'motorway', RUN_S = Number(process.env.RUN_S || 300);
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();

/** Page side: one frame's bookkeeping. */
async function tick() {
  const log = window.__tr, game = window.__game, traffic = game.traffic;
  log.t += 1 / 60;
  if (Math.floor(log.t) !== log.lastSec) {
    log.lastSec = Math.floor(log.t);
    const rigs = traffic.list.filter((slot) => !slot.parked && slot.rig);
    log.rigCount.push(rigs.length);
    for (const slot of rigs) {
      log.maxKmh = Math.max(log.maxKmh, Math.hypot(slot.car.vx, slot.car.vy) * 3.6);
      log.lane0 += slot.lane === 0 ? 1 : 0;
      log.rigSecs++;
      const kind = slot.car.trailer ? (slot.car.trailer.spec.cargo || 'curtain') : 'none';
      if (!log.seenRig.has(slot.car)) { log.seenRig.add(slot.car); log.kinds[kind] = (log.kinds[kind] || 0) + 1; }
    }
    for (const slot of traffic.list) {
      if (slot.parked || slot.broke || slot.police) continue;
      const still = Math.hypot(slot.car.vx, slot.car.vy) < 1;
      const was = log.still.get(slot.car) ?? 0;
      log.still.set(slot.car, still ? was + 1 : 0);
      log.maxStill = Math.max(log.maxStill, still ? was + 1 : 0);
    }
  }
}

const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, 'highway', errors, SKIP);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((seed) => window.__rt.seed(seed), 3);
  await page.evaluate(launchLevel, ['highway', { car: 'hatch-rwd', ai: 0, traffic: 1, road: ROAD, scenery: process.env.SCENERY || undefined, aiCars: 'class' }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => {
    window.__tr = { t: 0, lastSec: -1, rigCount: [], maxKmh: 0, lane0: 0, rigSecs: 0, seenRig: new Set(), kinds: {}, still: new Map(), maxStill: 0 };
  });
  await page.evaluate(`window.__trTick = ${tick.toString()};`);
  const frames = RUN_S * 60;
  for (let done = 0; done < frames; done += 600) {
    await page.evaluate(async (count) => { for (let i = 0; i < count; i++) { window.__rt.step(1); await window.__trTick(); } }, Math.min(600, frames - done));
  }
  const out = await page.evaluate(() => ({ stats: window.__game.traffic.stats(), tr: { ...window.__tr, seenRig: undefined, still: undefined } }));
  const mean = out.tr.rigCount.reduce((sum, value) => sum + value, 0) / Math.max(1, out.tr.rigCount.length);
  const joins = out.stats.placed + out.stats.recycled;
  console.log('SHARE ' + JSON.stringify({ road: ROAD + (process.env.SCENERY ? '/' + process.env.SCENERY : ''), runS: RUN_S, joins, rigsMade: out.stats.rigsMade, rigsRefused: out.stats.rigsRefused,
    shareOfJoins: +(out.stats.rigsMade / Math.max(1, joins)).toFixed(3), liveRigsMean: +mean.toFixed(2), liveRigsMax: Math.max(0, ...out.tr.rigCount),
    maxRigKmh: +out.tr.maxKmh.toFixed(1), rigInLane0: +(out.tr.lane0 / Math.max(1, out.tr.rigSecs)).toFixed(2), longestStillS: out.tr.maxStill, kinds: out.tr.kinds }));
  if (process.env.ROLL === '1') {
    const rolled = await page.evaluate(async () => {
      const game = window.__game, roll = await import('/src/roll.ts');
      const slot = game.traffic.list.find((entry) => !entry.parked && entry.rig && entry.car.trailer && entry.car.trailer.load);
      if (!slot) return { error: 'no loaded rig live' };
      const trailer = slot.car.trailer, before = { pieces: trailer.load.pieces.length, lost: trailer.load.lost, litres: trailer.litres ?? null, cargo: trailer.spec.cargo };
      trailer.pinFree = true;
      trailer.vy = 8; trailer.vx = 0;
      roll.startRoll(trailer, 1, 7);
      for (let i = 0; i < 240; i++) { window.__rt.step(1); await window.__trTick(); }
      return { before, after: { lost: trailer.load.lost, broken: trailer.load.broken, litres: trailer.litres ?? null, out: trailer.load.out.length, rolling: !!trailer.roll }, cargo: trailer.spec.cargo };
    });
    console.log('ROLL ' + JSON.stringify(rolled));
  }
  console.log('errors ' + (errors.slice(0, 2).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop();
}
