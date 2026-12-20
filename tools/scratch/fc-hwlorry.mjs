// fc-hwlorry.mjs - THE LORRIES THE PLAYER SEES, MEASURED (?hwlorries dial). The real highway, the
// autopilot held at 100 km/h, a fake clock stepped 100 ms a frame (the sim's 12-step cap). Per road
// (ROAD=motorway|interstate|dual|walled|twisty) and TRAFFIC (0..1.5): every 0.5 s the moving
// traffic vehicles (a rig counts once) ON SCREEN (within VIEW m of you) and ON THE ROAD (within
// ROAD_M), and how many are rigs; the rigs put on and refused; rigs overlapping another vehicle
// the step after they join; the longest a vehicle stood still; real ms per sim second.
// [ROAD=motorway] [TRAFFIC=0.6] [SECONDS=240] [Q="&hwlorries=5"] CHECK_PORT=8196 node tools/scratch/fc-hwlorry.mjs
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const ROAD = process.env.ROAD || 'motorway', TRAFFIC = Number(process.env.TRAFFIC || 0.6),
  SECONDS = Number(process.env.SECONDS || 240), VIEW = 90, ROAD_M = 300;

/** Page side: a fake clock and rAF queue stepped by the script, a frame 100 ms. */
function installFastClock() {
  let clock = 1000, seed = 7, nextId = 1, queue = [];
  const real = performance.now.bind(performance);
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  performance.now = () => clock;
  Date.now = () => 1.7e12 + clock;
  window.requestAnimationFrame = (callback) => { queue.push({ id: nextId, callback }); return nextId++; };
  window.cancelAnimationFrame = (id) => { queue = queue.filter((entry) => entry.id !== id); };
  window.__real = real;
  window.__rt = { step: (count) => { for (let i = 0; i < count; i++) { clock += 100; const run = queue; queue = []; for (const e of run) e.callback(clock); } } };
}

/** Page side: one sample of the traffic round the player. */
function sample(args) {
  const [view, roadM] = args, game = window.__game, you = game.car, log = window.__log;
  const frame = window.__roadFrame(game.level, you.x, you.y, log.hint);
  if (!frame) return;
  log.hint = frame.s;
  const bodies = game.traffic.cars;
  for (const slot of game.traffic.list) {
    if (slot.parked) continue;
    if (slot.rig) {
      // (a rig's cab or trailer within 3.2 m of another vehicle's middle: overlapping)
      const trailer = slot.car.trailer;
      for (const other of bodies) {
        if (other === slot.car || other === trailer) continue;
        const near = Math.hypot(other.x - slot.car.x, other.y - slot.car.y) < 3.2
          || (trailer && Math.hypot(other.x - trailer.x, other.y - trailer.y) < 3.2);
        if (near) log.overlaps++;
      }
    }
    const car = slot.car, speed = Math.hypot(car.vx, car.vy);
    if (speed < 3) { log.still.set(car, (log.still.get(car) || 0) + 0.5); log.maxStill = Math.max(log.maxStill, log.still.get(car)); continue; }
    log.still.set(car, 0);
    const dist = Math.hypot(car.x - you.x, car.y - you.y);
    // (the game's own screen test: the cab, or the trailer's middle)
    const trailer = slot.rig ? slot.car.trailer : null;
    if (window.__onScreen(car.x, car.y) || (trailer && window.__onScreen(trailer.x, trailer.y))) {
      log.screen++;
      if (slot.rig) log.screenRigs++;
    }
    if (dist < roadM) { log.road++; if (slot.rig) log.roadRigs++; }
    if (dist < view) {
      log.seen++;
      if (slot.rig) { log.seenRigs++; if (!log.rigIds.has(car)) log.rigIds.add(car); }
    }
  }
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const errors = [];
  let page = null;
  // (a loaded machine can miss the page's 30 s ready limit: up to 4 tries)
  for (let attempt = 0; attempt < 4 && !page; attempt++) {
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const tryPage = await ctx.newPage();
    tryPage.on('pageerror', (err) => errors.push(String(err)));
    await tryPage.addInitScript(installFastClock);
    try {
      await gotoGame(tryPage, `${server.url}/?touch=1&guide=0&rules=0&loadscreen=0&tapgate=0&level=highway&noaudio=1`
        + `&skip=world,ground,car&autopilot=100${process.env.Q || ''}`, 'window.__rt');
      page = tryPage;
    } catch {
      await ctx.close();
    }
  }
  await page.waitForTimeout(300);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(5); });
  await page.evaluate(([road, traffic]) => window.__game.launch('highway', 'hatch-rwd', { ai: 0, traffic, road }), [ROAD, TRAFFIC]);
  await page.waitForTimeout(300);
  await page.evaluate(async () => {
    const hw = await import('/src/highway.ts'), contact = await import('/src/contact.ts');
    window.__roadFrame = hw.roadFrame;
    window.__contact = contact;
    window.__onScreen = (await import('/src/game/session.ts')).onScreen;
    window.__log = { hint: null, seen: 0, seenRigs: 0, screen: 0, screenRigs: 0, road: 0, roadRigs: 0, rigIds: new Set(), still: new Map(), maxStill: 0, samples: 0, overlaps: 0, rigMs: 0 };
  });
  // (the first 10 s the grid settles: not counted)
  await page.evaluate(() => window.__rt.step(100));
  const before = await page.evaluate(() => ({ ...window.__game.traffic.stats(), t: window.__real() }));
  for (let done = 0; done < SECONDS * 10; done += 50) {
    await page.evaluate(([view, roadM]) => {
      for (let i = 0; i < 50; i++) {
        window.__rt.step(1);
        if (i % 5 === 0) {
          window.__log.samples++;
          window.__sampleFn([view, roadM]);
        }
      }
    }, [VIEW, ROAD_M]).catch(async () => {
      await page.evaluate(`window.__sampleFn = ${sample.toString()};`);
      await page.evaluate(([view, roadM]) => { for (let i = 0; i < 50; i++) { window.__rt.step(1); if (i % 5 === 0) { window.__log.samples++; window.__sampleFn([view, roadM]); } } }, [VIEW, ROAD_M]);
    });
  }
  const out = await page.evaluate((before) => {
    const log = window.__log, stats = window.__game.traffic.stats();
    return { screen: log.screen, screenRigs: log.screenRigs, seen: log.seen, seenRigs: log.seenRigs, road: log.road, roadRigs: log.roadRigs, samples: log.samples,
      distinctRigs: log.rigIds.size, overlaps: log.overlaps, maxStill: log.maxStill,
      made: stats.rigsMade - before.rigsMade, refused: stats.rigsRefused - before.rigsRefused,
      joins: stats.placed + stats.recycled - before.placed - before.recycled, wall: window.__real() - before.t };
  }, before);
  const pct = (part, whole) => (whole ? +(100 * part / whole).toFixed(2) : 0);
  console.log(JSON.stringify({ road: ROAD, traffic: TRAFFIC, q: process.env.Q || '', seconds: SECONDS,
    onScreenShare: pct(out.screenRigs, out.screen), meanOnScreen: +(out.screen / out.samples).toFixed(1), seenShare: pct(out.seenRigs, out.seen), roadShare: pct(out.roadRigs, out.road),
    meanSeen: +(out.seen / out.samples).toFixed(1), meanRoad: +(out.road / out.samples).toFixed(1),
    rigsMade: out.made, rigsRefused: out.refused, joins: out.joins, madeShareOfJoins: pct(out.made, out.joins),
    distinctRigsSeen: out.distinctRigs, rigOverlapSamples: out.overlaps, longestStillS: out.maxStill, wallMsPerSimSecond: +(out.wall / SECONDS).toFixed(1) }));
  console.log('errors ' + (errors.slice(0, 2).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
