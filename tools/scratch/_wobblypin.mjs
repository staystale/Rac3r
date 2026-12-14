// _wobblypin.mjs - WHY A TOWING RIG'S PIN BREAKS (Old Wobbly): 5 AI Scanyahs with trailers (?aitrailers),
// the demo driver on the player, the sim stepped by hand with a fake clock. Needs the two probe hooks in
// physics/trailer.ts stepTrailer (globalThis.__pinLog(car, trailer, loadShare, dt)) and contact.ts
// carContacts (globalThis.__contactLog(first, second)); they are not in the repo. Per pin that breaks
// (a load share over 1): the previous STEPS steps of its load share (the joint's impulse in one step over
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
    const ids = new Map(), rings = new Map(), ages = new Map(), events = [], met = new Map();
    let stepNo = 0, peak = 0, hist = new Array(20).fill(0);
    const label = (body) => {
      const rig = rigs.findIndex((car) => car === body || car.trailer === body);
      if (rig >= 0) return (rigs[rig] === body ? 'cab' : 'trailer') + rig;
      return 'traffic';
    };
    let frameContacts = [], lastFrameContacts = [];
    globalThis.__contactLog = (first, second) => {
      for (const body of [first, second]) {
        const list = met.get(body) || [];
        list.push(1);
        met.set(body, list);
      }
      frameContacts.push(`${label(first)}(${Math.hypot(first.vx, first.vy) * 3.6 | 0} km/h)+${label(second)}(${Math.hypot(second.vx, second.vy) * 3.6 | 0} km/h)`);
    };
    globalThis.__pinLog = (car, trailer, share, dt) => {
      stepNo++;
      const rig = rigs.indexOf(car);
      const ring = rings.get(trailer) || []; rings.set(trailer, ring);
      const age = (ages.get(trailer) || 0) + 1; ages.set(trailer, age);
      const wrapped = Math.atan2(Math.sin(trailer.heading - car.heading), Math.cos(trailer.heading - car.heading));
      const contacts = [...(met.get(car) || []), ...(met.get(trailer) || [])];
      met.delete(car); met.delete(trailer);
      // (the pin gap before the joint's impulses: the cab's fifth wheel 0.5 m ahead of its rear axle,
      // the trailer's kingpin lf ahead of its middle - as physics/trailer.ts tractorPin / trailerPin)
      const along = -(car.spec.lr - 0.5), gapX = car.x + Math.cos(car.heading) * along
        - trailer.x - Math.cos(trailer.heading) * trailer.spec.lf, gapY = car.y + Math.sin(car.heading) * along
        - trailer.y - Math.sin(trailer.heading) * trailer.spec.lf;
      ring.push({ step: stepNo, rig, age, pinGapM: +Math.hypot(gapX, gapY).toFixed(2), share: +share.toFixed(3), hitchDeg: +(wrapped * 57.3).toFixed(1),
        cabKmh: +(Math.hypot(car.vx, car.vy) * 3.6).toFixed(1), trailerKmh: +(Math.hypot(trailer.vx, trailer.vy) * 3.6).toFixed(1),
        cabYaw: +car.yawRate.toFixed(2), trlYaw: +trailer.yawRate.toFixed(2), dvx: +(car.vx - trailer.vx).toFixed(2), dvy: +(car.vy - trailer.vy).toFixed(2), slopeLat: +(car.slopeLat || 0).toFixed(2), slopeLong: +(car.slopeLong || 0).toFixed(2),
        trlSlopeLat: +(trailer.slopeLat || 0).toFixed(2), zvF: +(car.zvF || 0).toFixed(2), zvR: +(car.zvR || 0).toFixed(2),
        air: +(car.air || 0).toFixed(2), contacts: contacts.length ? contacts.length + ':' + [...new Set(contacts)].join('/') : '-', surf: car.surface && car.surface.id,
        roll: car.roll ? car.roll.phase : '-', trlRoll: trailer.roll ? trailer.roll.phase : '-' });
      if (ring.length > steps) ring.shift();
      peak = Math.max(peak, share);
      hist[Math.min(19, Math.floor(share * 10))]++;
      // (a load share over 1 is the step the pin breaks in)
      if (share > 1) events.push({ rig, lastSteps: ring.slice(-2) });
    };
    // (a frame at a time: each rig's cab, one sample a frame, the last TAIL kept for each break)
    const tail = new Map(), dumps = [], TAIL = 24;
    let seen = 0;
    for (let frame = 0; frame < 60 * seconds; frame++) {
      lastFrameContacts = frameContacts; frameContacts = [];
      window.__rt.step(1);
      rigs.forEach((car, rig) => {
        const list = tail.get(rig) || []; tail.set(rig, list);
        const trl = car.trailer;
        list.push({ f: frame, x: +car.x.toFixed(1), y: +car.y.toFixed(1), kmh: +(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0),
          head: +car.heading.toFixed(2), yaw: +car.yawRate.toFixed(2), roll: car.roll ? car.roll.phase : '-',
          trl: !trl ? 'none' : trl.pinFree ? 'FREE' : 'on', trlKmh: trl ? +(Math.hypot(trl.vx, trl.vy) * 3.6).toFixed(0) : -1,
          trlRoll: trl && trl.roll ? trl.roll.phase : '-', hitch: trl ? +(((trl.heading - car.heading + 3 * Math.PI) % (2 * Math.PI) - Math.PI) * 57.3).toFixed(0) : 0,
          pinGap: trl ? +(trl.pinGap || 0).toFixed(2) : 0, tid: trl ? ids.get(trl) ?? (ids.set(trl, ids.size), ids.get(trl)) : -1 });
        if (list.length > TAIL) list.shift();
      });
      if (events.length > seen) {
        for (let n = seen; n < events.length; n++) dumps.push({ rig: events[n].rig, frame, contactsThisFrame: [...new Set(frameContacts)], contactsBefore: [...new Set(lastFrameContacts)], tail: tail.get(events[n].rig).slice(-3) });
        seen = events.length;
      }
    }
    return { dumps, events: events.map((event) => ({ rig: event.rig, lastSteps: event.lastSteps })), peakShareOfAll: +peak.toFixed(3),
      histogramShareTenths: hist, pinFreeNow: rigs.map((car) => (car.trailer ? !!car.trailer.pinFree : null)),
      timeS: +(window.__game.raceTime || 0).toFixed(1) };
  }, [SECONDS, STEPS]);
  console.log(JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{'));
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
