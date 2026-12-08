// _trafficgone.mjs - THE TRAFFIC'S STUCK / DAMAGED REMOVAL, MEASURED (scratch, 12-08, ?trafficgone). The real
// highway, the player on ?autopilot, the sim stepped by hand (determinism.mjs). Two parts:
//  NATURAL   RUN_S s (default 300) of driving: the traffic's counters - cars put back (recycled), deleted
//            (gone), removed for standing stuck (stuckOut) and of them on screen (stuckSeen) - and the
//            live count each second (the density).
//  INJECTED  every 10 s a car ahead is stopped: even-numbered a SLIGHTLY damaged car on the verge, odd
//            a WRECK (badly damaged, in the carriageway); per car: whether it was seen leaving, and
//            the time it stood before it went (s; null = still there at the end).
// [LEVEL=highway] [RUN_S=300] [INJECT=1] [RAC3R_QUERY] [CHECK_PORT]   node tools/scratch/_trafficgone.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'highway', RUN_S = Number(process.env.RUN_S || 300);
const INJECT = process.env.INJECT !== '0';
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();

/** Page side: one frame's bookkeeping. */
async function tick() {
  const log = window.__tg, game = window.__game, traffic = game.traffic, rt = log.rt;
  log.t += 1 / 60;
  const view = game.renderer, onScreen = (car) => {
    const sx = view.toScreenX(car.x), sy = view.toScreenY(car.y);
    return sx > -20 && sx < view.W + 20 && sy > -20 && sy < view.H + 20;
  };
  if (Math.floor(log.t) !== log.lastSec) {
    log.lastSec = Math.floor(log.t);
    log.live.push(traffic.cars.length);
  }
  // injected cars: seen on screen last frame; gone when no live slot holds the car
  for (const one of log.inj) {
    if (one.out != null) continue;
    const slot = traffic.list.find((entry) => entry.car === one.car && !entry.parked);
    if (!slot) { one.out = log.t; one.seenAtOut = one.seen; continue; }
    one.seen = onScreen(one.car);
    if (one.seen) one.everSeen = true;
  }
  if (INJECT && log.t > 15 && log.t - log.lastInject >= 10) {
    log.lastInject = log.t;
    const q = game.level._hw.q, playerS = q.s;
    const wreck = log.inj.length % 2 === 1;
    const slot = traffic.list.find((entry) => !entry.parked && (entry.dir ?? 1) > 0 && entry.s > playerS + 80
      && entry.s < playerS + 220 && !entry.police && !entry.broke && !log.inj.some((one) => one.car === entry.car));
    if (slot) {
      const geo = game.level._hw.geo, off = wreck ? slot.off : geo.ownR + 2.5;
      const pose = rt.roadPose(game.level, slot.s, off);
      Object.assign(slot.car, { x: pose.x, y: pose.y, vx: 0, vy: 0, yawRate: 0 });
      slot.kin = false; slot.phys = true;
      if (!slot.car.dmg) rt.damageInit(slot.car);
      slot.car.dmg = wreck ? [0.9, 0.9, 0.9, 0.9] : [0.12, 0.05, 0, 0];
      if (wreck) slot.wreck = true;
      log.inj.push({ car: slot.car, kind: wreck ? 'wreck' : 'slight', at: log.t, out: null, seen: false, everSeen: false });
    }
  }
}

const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, LEVEL_ID, errors, SKIP);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((seed) => window.__rt.seed(seed), 1);
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'hatch-rwd', ai: 0, traffic: 1, aiCars: 'class' }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(async () => {
    const hw = await import('/src/highway.ts'), damage = await import('/src/damage.ts');
    window.__tg = { t: 0, lastSec: -1, live: [], inj: [], lastInject: 0,
      rt: { roadPose: hw.roadPose, damageInit: damage.damageInit } };
  });
  await page.evaluate(`window.__tgTick = ${tick.toString()}; window.INJECT = ${INJECT};`);
  const frames = RUN_S * 60;
  for (let done = 0; done < frames; done += 600) {
    await page.evaluate(async (count) => { for (let i = 0; i < count; i++) { window.__rt.step(1); await window.__tgTick(); } }, Math.min(600, frames - done));
  }
  const out = await page.evaluate(() => ({ stats: window.__game.traffic.stats(), live: window.__tg.live,
    inj: window.__tg.inj.map((one) => ({ kind: one.kind, at: +one.at.toFixed(1), out: one.out == null ? null : +one.out.toFixed(1),
      stood: one.out == null ? null : +(one.out - one.at).toFixed(1), seenLeaving: one.seenAtOut ?? null, everSeen: one.everSeen })) }));
  const mean = out.live.reduce((sum, value) => sum + value, 0) / Math.max(1, out.live.length);
  console.log('NATURAL ' + JSON.stringify({ runS: RUN_S, ...out.stats, liveMean: +mean.toFixed(1), liveMin: Math.min(...out.live), liveMax: Math.max(...out.live) }));
  for (const one of out.inj) console.log('INJECTED ' + JSON.stringify(one));
  console.log('errors ' + (errors.slice(0, 2).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop();
}
