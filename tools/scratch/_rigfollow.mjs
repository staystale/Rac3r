// _rigfollow.mjs - ?rigfollow: WHAT AN AI RIG'S TRAILER DOES when its cab is put back, removed or
// replaced (scratch). A field of AI Scanyahs towing (you a towing Scanyah, 4 AI, aiCars 'same'); each
// path of game/ai.ts is forced on one rig, its trailer read straight after ("now": before the next
// step) and 3 s later ("later"): the same trailer object, its place behind the cab (backM, sideM), the
// hitch angle, the gap cab to trailer, the load aboard, whether it is in the field's list
// (aiTrailers) and drawn (a rig of the field, near its cab). SHOT=dir also takes 844x390 photos of the
// first path (before / after) with the camera on that rig.
// [LEVELS=thruston,oldwobbly,highway] [SHOT=dir] CHECK_PORT=8190 RAC3R_QUERY=rigfollow=1 node tools/scratch/_rigfollow.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVELS = (process.env.LEVELS || 'thruston,oldwobbly,highway').split(',');
const SHOT = process.env.SHOT || '';
if (SHOT) mkdirSync(SHOT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  for (const levelId of LEVELS) {
    const page = await openPage(browser, server.url, levelId, errors,
      '&skip=ground&cargoloose=1' + extraQuery());
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate((seed) => window.__rt.seed(seed), Number(process.env.SEED || 1));
    await page.evaluate(launchLevel, [levelId, { car: 'scanyah-r450', ai: 4, diff: 2, aiCars: 'same',
      traffic: levelId === 'highway' ? 120 : 0, trailer: 'flatbed-pallets' }]);
    await page.waitForTimeout(SETTLE_MS);
    // (the page side: the paths, each on its own rig)
    const rows = await page.evaluate(async () => {
      const game = window.__game, ai = await import('/src/game/ai.ts'),
        rigstep = await import('/src/game/rigstep.ts'), roll = await import('/src/roll.ts');
      const run = (frames) => window.__rt.step(frames);
      const out = [];
      const read = (entry, old) => {
        const car = entry.car, trailer = car.trailer;
        if (!trailer) return { trailer: 'NONE' };
        const dx = trailer.x - car.x, dy = trailer.y - car.y, cos = Math.cos(car.heading),
          sin = Math.sin(car.heading);
        const hitch = Math.atan2(Math.sin(trailer.heading - car.heading), Math.cos(trailer.heading - car.heading));
        return { same: trailer === old, backM: +(-(dx * cos + dy * sin)).toFixed(1),
          sideM: +(-dx * sin + dy * cos).toFixed(1), hitchDeg: +(hitch * 57.3).toFixed(0),
          gapM: +Math.hypot(dx, dy).toFixed(1),
          pieces: trailer.load ? trailer.load.pieces.length - trailer.load.lost : -1,
          inField: rigstep.aiTrailers().includes(trailer),
          dmg: +Math.max(...(Array.isArray(trailer.dmg) ? trailer.dmg : [0])).toFixed(2), pinFree: !!trailer.pinFree };
      };
      const drawn = (entry) => game.ai.includes(entry) && !!entry.car.trailer
        && Math.hypot(entry.car.trailer.x - entry.car.x, entry.car.trailer.y - entry.car.y) < 30;
      run(60 * 8);
      const abuse = (car) => { car.trailer.heading = car.heading + 1.2;
        if (car.trailer.load) car.trailer.load.lost = 2; };
      const paths = {
        'aiReset(entry,true)': (e) => ai.aiReset(e, true),
        'aiReset(entry,false)': (e) => ai.aiReset(e, false),
        'aiReset no _lastOn': (e) => { e.car._lastOn = null; ai.aiReset(e, false); },
        'recoverAI': (e) => { ai.recoverAI(e); },
        'injured (stepAIInjury)': (e) => { e.car.dmg = [1, 1, 1, 1]; e.hurtWait = 0; e.hurtT = 1; ai.stepAIInjury(e, 0.02); },
        'overturned (roll still)': (e) => { roll.startRoll(e.car, 1, 1); run(60 * 8); },
        'pin broken then reset': (e) => { e.car.trailer.pinFree = true; e.car.trailer.x -= 6; ai.aiReset(e, true); },
      };
      let slot = 0;
      for (const [name, fire] of Object.entries(paths)) {
        const entry = game.ai[slot++ % game.ai.length];
        if (!entry || !entry.car.trailer) { out.push({ path: name, note: 'no rig' }); continue; }
        run(30);
        const old = entry.car.trailer;
        abuse(entry.car);
        const before = read(entry, old);
        let err = '';
        try { fire(entry); } catch (e) { err = String(e); }
        const now = read(entry, old), nowDrawn = drawn(entry);
        run(60 * 3);
        out.push({ path: name, before, now, nowDrawn, later: read(entry, old), laterDrawn: drawn(entry), err });
      }
      // (the highway's TRAFFIC rigs: a broken cab mended, a stood one deleted out of view)
      const rigSlots = () => game.traffic.list.filter((slot) => !slot.parked && slot.rig);
      for (let frames = 0; frames < 60 * 40 && rigSlots().length < 2; frames += 60) run(60);
      const rigs = rigSlots();
      const gap = (slot) => { const trailer = slot.car.trailer; return trailer
        ? +Math.hypot(trailer.x - slot.car.x, trailer.y - slot.car.y).toFixed(1) : 'NONE'; };
      if (rigs[0]) {
        const slot = rigs[0], trailer = slot.car.trailer;
        slot.car.x = NaN;
        run(3);
        out.push({ path: 'traffic rig: NaN cab mended (mendBroken)', cabKept: !slot.parked && game.traffic.cars.includes(slot.car),
          sameTrailer: slot.car.trailer === trailer, gapM: gap(slot), trailerInTraffic: game.traffic.cars.includes(slot.car.trailer) });
      }
      if (rigs[1]) {
        const slot = rigs[1], trailer = slot.car.trailer;
        slot.stuckGoT = 99;
        run(3);
        out.push({ path: 'traffic rig: stood still out of view (deleted)', slotParked: slot.parked,
          cabInTraffic: game.traffic.cars.includes(slot.car), trailerInTraffic: game.traffic.cars.includes(trailer) });
      }
      if (!rigs.length) out.push({ path: 'traffic rigs', note: 'none made in 40 s' });
      return out;
    });
    console.log('== ' + levelId);
    for (const row of rows) console.log(JSON.stringify(row));
    await page.context().close();
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally {
  await browser.close();
  server.stop?.();
}
