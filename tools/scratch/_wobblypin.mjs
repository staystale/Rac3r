// _wobblypin.mjs - WHY A TOWING RIG'S PIN BREAKS (Old Wobbly): 5 AI Scanyahs with trailers (?aitrailers),
// the demo driver on the player, the sim stepped by hand with a fake clock. Needs the two probe hooks in
// physics/trailer.ts stepTrailer (globalThis.__pinLog(car, trailer, loadShare, dt)) and contact.ts
// carContacts (globalThis.__contactLog(first, second)); they are not in the repo. Per pin that breaks
// (pinFree false -> true): the previous STEPS steps of its load share (the joint's impulse in one step over
// the break threshold PIN_BREAK_DV x the trailer's mass: >1 breaks), the hitch angle, speeds, the ground's
// slope, the height rates, the contacts met since the last step.
// LEVEL=oldwobbly SECONDS=40 STEPS=12 CHECK_PORT=8192 node tools/scratch/_wobblypin.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL_ID = process.env.LEVEL || 'oldwobbly', SECONDS = Number(process.env.SECONDS || 40);
const STEPS = Number(process.env.STEPS || 12);
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, LEVEL_ID, errors,
    '&skip=world,ground,car&autopilot=1&cargomore=1&cargoloose=1&aitrailers=1');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(() => window.__rt.seed(1));
  await page.evaluate(launchLevel, [LEVEL_ID, { car: 'scanyah-r450', ai: 5, diff: 2, aiCars: 'same',
    traffic: 0, trailer: 'curtain' }]);
  await page.waitForTimeout(SETTLE_MS);
  const out = await page.evaluate(async ([seconds, steps]) => {
    const game = window.__game;
    const rigs = [game.car, ...game.ai.map((entry) => entry.car)];
    const rings = new Map(), freed = new Map(), events = [], met = new Map();
    let stepNo = 0, peak = 0, hist = new Array(20).fill(0);
    globalThis.__contactLog = (first, second) => {
      for (const body of [first, second]) {
        const list = met.get(body) || [];
        list.push((body === first ? second : first) === undefined ? '?' : (second.trailer === first || first.trailer === second ? 'own' : 'other'));
        met.set(body, list);
      }
    };
    globalThis.__pinLog = (car, trailer, share, dt) => {
      stepNo++;
      const rig = rigs.indexOf(car);
      const ring = rings.get(car) || []; rings.set(car, ring);
      const wrapped = Math.atan2(Math.sin(trailer.heading - car.heading), Math.cos(trailer.heading - car.heading));
      const contacts = [...(met.get(car) || []), ...(met.get(trailer) || [])];
      met.delete(car); met.delete(trailer);
      ring.push({ step: stepNo, rig, share: +share.toFixed(3), hitchDeg: +(wrapped * 57.3).toFixed(1),
        cabKmh: +(Math.hypot(car.vx, car.vy) * 3.6).toFixed(1), trailerKmh: +(Math.hypot(trailer.vx, trailer.vy) * 3.6).toFixed(1),
        cabYaw: +car.yawRate.toFixed(2), slopeLat: +(car.slopeLat || 0).toFixed(2), slopeLong: +(car.slopeLong || 0).toFixed(2),
        trlSlopeLat: +(trailer.slopeLat || 0).toFixed(2), zvF: +(car.zvF || 0).toFixed(2), zvR: +(car.zvR || 0).toFixed(2),
        air: +(car.air || 0).toFixed(2), contacts: contacts.join(',') || '-', surf: car.surface && car.surface.id,
        roll: car.roll ? car.roll.phase : '-', trlRoll: trailer.roll ? trailer.roll.phase : '-' });
      if (ring.length > steps) ring.shift();
      peak = Math.max(peak, share);
      hist[Math.min(19, Math.floor(share * 10))]++;
      if (trailer.pinFree && !freed.get(car)) {
        freed.set(car, true);
        events.push({ rig, atS: +(stepNo / 120 / 5).toFixed(1), lastSteps: ring.slice() });
      }
    };
    window.__rt.step(60 * seconds);
    return { events: events.map((event) => ({ rig: event.rig, lastSteps: event.lastSteps })), peakShareOfAll: +peak.toFixed(3),
      histogramShareTenths: hist, pinFreeNow: rigs.map((car) => (car.trailer ? !!car.trailer.pinFree : null)),
      timeS: +(window.__game.raceTime || 0).toFixed(1) };
  }, [SECONDS, STEPS]);
  console.log(JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{'));
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
