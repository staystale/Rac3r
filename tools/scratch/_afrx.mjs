// _afrx.mjs - worker AF scratch: racecheck case C on the fake clock (fast). node _afrx.mjs [mode: 0|1|2] [extraQuery] [level]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, installDriver } from '../lib/determinism.mjs';
const mode = Number(process.argv[2] ?? 2), extra = process.argv[3] || '', lv = process.argv[4] || 'slidden-hill';
const srv = await startServer(); const b = await launchBrowser(); const errs = [];
try {
  const page = await openPage(b, srv.url, lv, errs, '&skip=world,ground,car' + extra);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((lv) => window.__game.launch(lv, 'rally-4x4', { rx: true }), lv);
  await page.waitForTimeout(400);
  await page.evaluate(installDriver); await page.evaluate((f) => { window.__fixwheel = f; }, process.env.FIXW === '1');
  let jumped = 0;
  for (let n = 0; n < 190; n++) {
    const s = await page.evaluate(async ([mode, jumped]) => {
      const J = await import("/src/world/joker.ts"); const D = await import("/src/damage.ts"); const put = (g) => { if (window.__fixwheel) D.repair(g.car); const lane = J.jokerLane(g.level), gt = g.level.joker.gate, sp = J.laneSpot(lane, gt.x, gt.y), po = J.lanePose(lane, Math.max(0, sp.along - 8)); g.car.x = po.x; g.car.y = po.y; g.car.heading = po.heading; g.car.vx = 14 * Math.cos(po.heading); g.car.vy = 14 * Math.sin(po.heading); };
      window.__rt.step(120);
      const g = window.__game, r = g.race; let j = jumped;
      if (mode >= 1 && j === 0 && g.lap.lap === 2) { put(g); j = 1; }
      if (mode === 2 && j === 1 && g.lap.lap === 3) { put(g); j = 2; }
      if (Math.hypot(g.car.vx, g.car.vy) < 1 && r.t > 5 && !window.__dumped) { window.__dumped = 1; window.__dump = { wheelOff: g.car.wheelOff, roll: g.car.roll && g.car.roll.phase, z: g.car.z, bill: g.car.dmgBill, gear: g.car.gear, rpm: g.car.rpm, yaw: g.car.yawRate, hdg: g.car.heading, stuck: g.car._stuck, t: r.t }; }
      return { wo: !!(g.car.wheelOff||[]).some(Boolean), j, lap: g.lap.lap, t: +r.t.toFixed(1), done: r.done, jokers: r.jokers, gj: g.jokers, pen: r.penalty, total: r.total, prog: Math.round(g.car._prog || 0), x: Math.round(g.car.x), y: Math.round(g.car.y), v: Math.round(Math.hypot(g.car.vx, g.car.vy)) };
    }, [mode, jumped]);
    jumped = s.j; if (n % 3 === 0 || s.done) console.log(JSON.stringify(s));
    if (s.done) break;
  }
  console.log('DBG', JSON.stringify(await page.evaluate(async () => { const g = window.__game, J = await import('/src/world/joker.ts'); const lane = J.jokerLane(g.level), sp = J.laneSpot(lane, g.car.x, g.car.y); const Q = await import('/src/world/subtrack.ts').catch(() => null); return { h: g.car.heading, sp, lw: lane.width, trackD: g.trackD, keys: Object.keys(g).filter((k) => /stuck|rec|reset|prog/i.test(k)), gate: g.level.joker.gate, laneLen: lane.pts.length, total: g.level.subtrack.totalDist }; })));console.log('errors', errs);
} finally { await b.close(); srv.stop(); }
