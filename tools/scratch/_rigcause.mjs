// _rigcause.mjs - WHY A LONE RIG RUNS OVER ITS PLAN (scratch, ?aitrailers): one AI rig and the
// player; every 3rd step while its progress is in [FROM, TO]: speed, the speed plan at its place
// (the profile), the plan after the look-ahead (vT before caps = vPlan), the target after the
// follow cap, the pedals, the cab's and the trailer's sideways acceleration, the hitch angle.
// TRAILER=box SEED=1 FROM=280 TO=380 RUN_S=70 CHECK_PORT=8092 node tools/scratch/_rigcause.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

async function trace([frames, from, to, every]) {
  const game = window.__game, line = await import('/src/ai/line.ts');
  const car = game.ai[0].car, drv = game.ai[0].drv;
  let last = { throttle: 0, brake: 0, steer: 0 };
  const orig = drv.drive;
  drv.drive = (...args) => { last = orig(...args); return last; };
  const rows = [];
  let greenAt = -1;
  for (let frame = 0; frame < frames; frame++) {
    window.__rt.step(1);
    if (greenAt < 0 && game.start && game.start.green) greenAt = frame;
    if (greenAt < 0 || frame % every) continue;
    const prog = car._prog ?? 0;
    if (prog < from || prog > to) continue;
    const st = drv.state, tr = car.trailer, speed = Math.hypot(car.vx, car.vy);
    const prof = line.profileOf(st.path, car.spec);
    const near = prof[st.i];
    let ahead = Infinity;
    const span = Math.round((3 + speed * 0.25) / st.path.sp);
    for (let k = 0; k <= span; k++) ahead = Math.min(ahead, prof[(st.i + k) % st.path.n]);
    const hitch = tr ? Math.atan2(Math.sin(tr.heading - car.heading), Math.cos(tr.heading - car.heading)) * 57.3 : 0;
    rows.push([((frame - greenAt) / 60).toFixed(2), Math.round(prog), speed.toFixed(1),
      near.toFixed(1), ahead.toFixed(1), (st.vPlan ?? 0).toFixed(1), (st.vT ?? 0).toFixed(1),
      st.follow ? 'F' : '-', (last.throttle ?? 0).toFixed(2), (last.brake ?? 0).toFixed(2),
      ((car.t?.ay ?? 0) / 9.81).toFixed(2), tr ? ((tr.t?.ay ?? 0) / 9.81).toFixed(2) : '-',
      hitch.toFixed(0), Math.round(st.path.pts[st.i].R), st.zoneFF?.toFixed(2) ?? '-',
      (st.dodge ?? 0).toFixed(1)].join(' '));
  }
  return rows;
}
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const trailer = process.env.TRAILER || 'box';
  const page = await openPage(browser, server.url, 'thruston', errors,
    '&skip=world,ground,car&autopilot=1&aitrailers=1');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((value) => window.__rt.seed(value), Number(process.env.SEED || 1));
  await page.evaluate(launchLevel, ['thruston', { car: 'scanyah-r450', ai: 1, diff: 2, aiCars: 'same',
    traffic: 0, ...(trailer !== 'curtain' ? { trailer } : {}) }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(5));
  const rows = await page.evaluate(trace, [Number(process.env.RUN_S || 70) * 60,
    Number(process.env.FROM || 280), Number(process.env.TO || 380), Number(process.env.EVERY || 3)]);
  console.log('t prog v profNear profAhead vPlan vT follow thr brk cabG trG hitch R zoneFF dodge');
  console.log(rows.join('\n'));
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally { await browser.close(); server.stop?.(); }
