// _flowdbg.mjs - ?flowtraffic debug (scratch): one highway racer's driver state once a second.
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, 'highway', errors,
    '&skip=world,ground,car&autopilot=1' + extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10); });
  await page.evaluate((value) => window.__rt.seed(value), +(process.env.SEED || 1));
  await page.evaluate(launchLevel, ['highway', { car: 'hatch-rwd', ai: 5, traffic: 1.5,
    road: process.env.ROAD || 'motorway' }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate((pick) => { globalThis.__AI_WHY = 1; window.__pick = pick; },
    +(process.env.PICK || 0));
  const from = +(process.env.FROM || 15), to = +(process.env.TO || 40);
  for (let sec = 0; sec < to; sec++) {
    const row = await page.evaluate(() => {
      window.__rt.step(60);
      const entry = window.__game.ai[+(window.__pick || 0)], st = entry.drv.state;
      if (!window.__keys) { window.__keys = 1; return { keys: Object.keys(entry.drv), sk: Object.keys(st).join(",") }; }
      const pts = st.path.pts, pt = pts[st.i ?? 0], car = entry.car;
      const lat = (car.x - pt.x) * -Math.sin(pt.h) + (car.y - pt.y) * Math.cos(pt.h);
      return { v: Math.round(Math.hypot(car.vx, car.vy) * 3.6), plan: Math.round(st.vPlan * 3.6),
        why: st.followWhy, lanes: (st.path.lanes || entry.drv.lanes || null),
        laneLat: st.laneLat?.toFixed(2), gapBase: st.gapBase?.toFixed(2), dodge: st.dodge.toFixed(2),
        lat: lat.toFixed(2), opt: st.optionOn || '-', t: Math.round(st.t), walled: +(st.walledS || 0).toFixed(1), note: st.boxedNote ? { gap: Math.round(st.boxedNote.gap), bv: Math.round(st.boxedNote.v * 3.6), freeAt: st.boxedNote.freeAt, bestGap: Math.round(st.boxedNote.bestGap), bestAt: st.boxedNote.bestAt, room: st.boxedNote.room, p: st.boxedNote.picked && Math.round(st.boxedNote.picked.total), r: st.boxedNote.roomiest && Math.round(st.boxedNote.roomiest.total), own: st.boxedNote.ownBlocked } : null };
    });
    if (sec >= from || row.keys) console.log(JSON.stringify(row));
  }
  console.log(errors.length ? 'ERR ' + errors[0] : 'errors none');
} finally {
  await browser.close();
  server.stop();
}
