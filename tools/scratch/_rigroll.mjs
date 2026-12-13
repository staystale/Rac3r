// _rigroll.mjs - WHAT A ROLLING RIG WAS DOING (scratch, ?aitrailers): every AI rig of a field; when
// a cab starts to roll or tip (car.roll set), the last LEAD_S s of its steps are printed: speed, the
// profile there and ahead, vPlan and the target after the caps, follow cap flag, the pedals, the cab's
// and trailer's sideways g and the hitch angle. TRAILER=box SEED=1 AI=5 RUN_S=120 LEAD_S=2
// CHECK_PORT=8092 node tools/scratch/_rigroll.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

async function trace([frames, lead, every]) {
  const game = window.__game, line = await import('/src/ai/line.ts');
  const rigs = game.ai.map((entry, who) => ({ who, car: entry.car, drv: entry.drv, last: {}, ring: [], wasRoll: false }));
  for (const rig of rigs) { const orig = rig.drv.drive; rig.drv.drive = (...args) => { rig.last = orig(...args); return rig.last; }; }
  const out = [];
  const fine = rigs.map(() => []);
  let greenAt = -1;
  for (let frame = 0; frame < frames; frame++) {
    window.__rt.step(1);
    if (greenAt < 0 && game.start && game.start.green) greenAt = frame;
    if (greenAt < 0) continue;
    for (const rig of rigs) {
      const { car, drv } = rig, st = drv.state, tr = car.trailer, speed = Math.hypot(car.vx, car.vy);
      if (frame % every === 0 && st.path && st.i != null) {
        const prof = line.profileOf(st.path, car.spec);
        const hitch = tr ? Math.atan2(Math.sin(tr.heading - car.heading), Math.cos(tr.heading - car.heading)) * 57.3 : 0;
        rig.ring.push(`${((frame - greenAt) / 60).toFixed(2)} p${Math.round(car._prog ?? 0)} v${speed.toFixed(1)} prof${prof[st.i].toFixed(1)} vPlan${(st.vPlan ?? 0).toFixed(1)} vT${(st.vT ?? 0).toFixed(1)} ${st.follow ? 'FOLLOW' : '-'} thr${(rig.last.throttle ?? 0).toFixed(2)} brk${(rig.last.brake ?? 0).toFixed(2)} cabG${((car.t?.ay ?? 0) / 9.81).toFixed(2)} trG${tr ? ((tr.t?.ay ?? 0) / 9.81).toFixed(2) : '-'} h${hitch.toFixed(0)} R${Math.round(st.path.pts[st.i].R)} dod${(st.dodge ?? 0).toFixed(1)} steer${(car.delta * 57.3).toFixed(0)}`);
        if (rig.ring.length > lead * 60 / every) rig.ring.shift();
      }
      const sin = Math.sin(car.heading), cos = Math.cos(car.heading), vLat = -car.vx * sin + car.vy * cos;
      let near = 99, nearWho = '';
      for (const other of [game.car, game.car.trailer, ...game.ai.flatMap((entry) => [entry.car, entry.car.trailer])]) {
        if (!other || other === car || other === tr) continue;
        const gap = Math.hypot(other.x - car.x, other.y - car.y); if (gap < near) { near = gap; const along = (other.x - car.x) * cos + (other.y - car.y) * sin; nearWho = `${other.spec.cargo || other.spec.len > 10 ? 'T' : 'C'}@${along.toFixed(1)}m v${Math.hypot(other.vx, other.vy).toFixed(1)}`; }
      }
      const buf = fine[rig.who];
      buf.push(`f${frame - greenAt} ph${car.roll?.phase ?? '-'} slip${(vLat / Math.max(1, speed)).toFixed(2)} air${(car.air ?? 0).toFixed(2)} z${(car.z ?? 0).toFixed(2)} hits${car.dmgHits ?? 0} trhits${tr?.dmgHits ?? 0} pin${tr?.pinFree ? 'FREE' : 'ok'} near${near.toFixed(1)}${nearWho} surf${car.surface?.id ?? '?'} yaw${(car.yawRate ?? 0).toFixed(2)} trph${tr?.roll?.phase ?? "-"} trpull${(tr?._tipPull ?? 0).toFixed(2)} trpeak${(tr?._tipPeak ?? 0).toFixed(2)} trayG${((tr?.t?.ay ?? 0) / 9.81).toFixed(2)} trvl${tr ? Math.hypot(tr.vx, tr.vy).toFixed(1) : "-"} trz${(tr?.z ?? 0).toFixed(2)} tracc${tr ? ((tr.vx * Math.cos(tr.heading) + tr.vy * Math.sin(tr.heading))).toFixed(1) : "-"}`);
      if (buf.length > 24) buf.shift();
      const rolling = !!(car.roll && car.roll.phase);
      if (rolling && !rig.wasRoll) out.push(`ROLL rig${rig.who} phase ${car.roll.phase} at ${((frame - greenAt) / 60).toFixed(1)}s\n  ` + rig.ring.filter((_, k, arr) => k % 3 === 0 || k > arr.length - 4).join('\n  ') + '\n  -- last frames:\n  ' + fine[rig.who].join('\n  '));
      const trTip = tr?.roll?.phase === 'tipping';
      if (trTip && !rig.wasTip) out.push(`TRAILER TIPS rig${rig.who} at ${((frame - greenAt) / 60).toFixed(2)}s pull${(tr._tipPull ?? 0).toFixed(2)} peak${(tr._tipPeak ?? 0).toFixed(2)} tip${((tr.spec.tipPoint ?? 0)).toFixed(2)}\n  ` + rig.ring.filter((_, k) => k % 2 === 0).join('\n  ') + '\n  -- frames:\n  ' + fine[rig.who].slice(-8).join('\n  '));
      if (!trTip && rig.wasTip) out.push(`TRAILER DOWN rig${rig.who} at ${((frame - greenAt) / 60).toFixed(2)}s`);
      rig.wasTip = trTip;
      rig.wasRoll = rolling;
    }
  }
  return out;
}
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const trailer = process.env.TRAILER || 'box';
  const page = await openPage(browser, server.url, process.env.LEVEL || 'thruston', errors,
    '&skip=world,ground,car&autopilot=1&aitrailers=1');
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((value) => window.__rt.seed(value), Number(process.env.SEED || 1));
  await page.evaluate(launchLevel, [process.env.LEVEL || 'thruston', { car: 'scanyah-r450', ai: Number(process.env.AI || 5), diff: 2, aiCars: 'same',
    traffic: 0, ...(trailer !== 'curtain' ? { trailer } : {}) }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(5));
  const out = await page.evaluate(trace, [Number(process.env.RUN_S || 120) * 60, Number(process.env.LEAD_S || 2), 6]);
  console.log(out.join('\n'));
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none'));
} finally { await browser.close(); server.stop?.(); }
