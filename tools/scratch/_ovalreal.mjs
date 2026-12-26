// _ovalreal.mjs - the REAL Story event BUMPER TO BUMPER (stock-car, 12 cars) with the phone link's
// switches: every rival sampled each frame - place on the lap, plan across the road, and the rule
// that moved it - summed by corner. node tools/scratch/_ovalreal.mjs night|day [laps] [seconds]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { SWITCHES } from './_ovalswitches.mjs';
const [mode = 'night', laps = '6', secs = '240'] = process.argv.slice(2);
const { readFileSync } = await import('node:fs');
for (const name of SWITCHES.split(' ')) process.env[name.toUpperCase()] = '1';
const L = await import('../../src/lab.ts'); L.setLevel('stock-car');
const W = await import('../../src/world/worldweather.ts');
let at = 0; for (let t = 86400; t < 365 * 86400 && !at; t += 1800) { const w = W.weatherAt(t), h = t % 86400 / 3600; const night = h > 19 || h < 4;
  if (w.kind === 'dry' && (mode === 'night' ? night && w.trackC < -0.8 : w.trackC > 10.5 && w.wetness === 0 && h > 11 && h < 14)) { at = t; console.log(mode, 'clock', t, JSON.stringify(w)); } }
const LINK = SWITCHES.split(' ').map((n) => '&' + n + '=1').join('') + '&evlaps=' + laps + '&menu=1&loadscreen=0&guide=0';
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 420000);
const server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
try {
  const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
  const save = { v: 1, diff: 'game', money: 9000, rep: 60, licences: ['driving'], owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: LV }], done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await context.addInitScript(([arg, clock]) => { if (localStorage.getItem('carsim.story.v1')) return; localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg })); localStorage.setItem('carsim.clock.v1', String(clock)); }, [save, at]);
  const page = await context.newPage(); page.on('pageerror', (e) => console.log('PAGE ERROR', String(e)));
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 180000 }); await page.waitForTimeout(3000);
  const tap = async (words, wait = 1500) => { try { await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 40000, noWaitAfter: true }); } catch (e) { await page.screenshot({ path: 'ovalreal-stuck.png' }); console.log('STUCK', String(words), await page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 1500))); throw e; } await page.waitForTimeout(wait); };
  await tap(/^STORY$/); await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 }); await page.waitForTimeout(3500);
  await tap(/^EVENTS/); await tap(/STOCK CARS/); await tap(/BUMPER TO BUMPER/); await tap(/START ROUND 1/, 500);
  await page.waitForFunction(() => window.__game.mode === 'session' && window.__game.ai?.length > 8 && !document.querySelector('#menu')?.innerText, null, { timeout: 240000 });
  await page.waitForTimeout(1500);
  const res = await page.evaluate(async (secs) => {
    const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts'), { aiTraits } = await import('/src/ai/traits.ts');
    const { obstacleStep } = await import('/src/ai/driverObstacle.ts'), lab = await import('/src/lab.ts'), { WEATHER } = await import('/src/world/weather.ts'), { DAYLIGHT } = await import('/src/world/daylight.ts');
    const driver = createAIDriver(game.level, aiTraits(3, 0, 12, 99)); let still = 0, sim = 0;
    game.input.update = (dt) => { sim += dt; still = Math.hypot(game.car.vx, game.car.vy) < 1.5 && sim > 12 ? still + dt : 0; if (still > 5) { still = 0; game.reset(); } return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: game.ai.map((r) => r.car), hold: false }), reverse: 0, shiftUp: false, shiftDown: false }; };
    const { FIELD } = await import('/src/world/coverfield.ts'), field0 = { ...FIELD };
    const sub = lab.LEVEL.subtrack, total = sub.totalDist, half = total / 2, hw = sub.width / 2;
    const zone = (d) => (d >= 410 && d < 535 ? 'BL' : d >= 410 - half && d < 535 - half ? 'TR' : d >= 316 && d < 410 ? 'TL' : d >= 41 && d < 135 ? 'BR' : 'straight');
    const Z = {}, ev = [], per = new Map(); let last = performance.now(), run = 0, frames = 0; const t0 = last;
    const add = (z, k, v) => { z[k] = (z[k] || 0) + v; };
    return await new Promise((done) => { const tick = () => {
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; frames++;
      const cars = game.ai.map((e) => e.car), green = !game.start.on || game.start.green; if (green) run += dt;
      for (const e of game.ai) { const c = e.car, s = e.drv.state, q = lab.querySubtrack(sub, c.x, c.y); if (!isFinite(q.dist)) continue;
        const r = per.get(e) || { was: s.obst || 0, h: [], w: {}, laps: 0, d: q.trackDist }; per.set(e, r); if (r.d > total * 0.8 && q.trackDist < total * 0.2) r.laps++; r.d = q.trackDist;
        const z = Z[zone(q.trackDist)] ??= { T: 0 }, off = (q.side === 'left' ? 1 : -1) * q.dist, v = Math.hypot(c.vx, c.vy), hold = s.steerHold, lt = hold ? hold.latT : 0;
        add(z, 'T', dt); add(z, 'mv', v * dt); add(z, 'mlat', Math.abs(lt) * dt); if (c.brakeLight > 0.05) add(z, 'brk', dt); if (s.follow) add(z, 'W-' + (s.followWhy || '?'), dt); if (s.atk) add(z, 'atk', dt); if (s.cover) add(z, 'cover', dt); if (s.mist) add(z, 'mist', dt); if (s.lookHeld) add(z, 'look', dt); if (s.edgeReturn) add(z, 'edge', dt); add(z, 'S-' + (c.surface?.id || c.surface?.name), dt);
        const fired = (s.obst || 0) > r.was; const mark = (k, on) => { if (on) r.w[k] = now; };
        if (fired) { add(z, 'OBST', dt); if (hold && now - (r.ot ?? -9e9) > 700) { const line = s.path, idx = (p) => ((p % line.n) + line.n) % line.n; let best = null, bf = 1e9;
            for (const o of e.obs || []) { const f = (o.x - c.x) * Math.cos(c.heading) + (o.y - c.y) * Math.sin(c.heading); if (f >= bf) continue; if (obstacleStep({ line: { hw }, main: line, state: {}, traits: {} }, c, { obstacles: [o] }, line, hold.nearIdx, idx, v, e.drv.traits.prec ?? 0.5, hold.lineOff, lt, hw - 1.1, lt, 0.01) !== null) { best = o; bf = f; } }
            const p = best && lab.querySubtrack(sub, best.x, best.y); ev.push('OBST t ' + run.toFixed(1) + ' #' + c.num + ' ' + zone(q.trackDist) + ' d ' + q.trackDist.toFixed(0) + ' off ' + off.toFixed(1) + ' v ' + v.toFixed(1) + ' dodge ' + s.dodge.toFixed(1) + (best ? ' round ' + (best.fixed ? 'POST' : 'loose') + ' at d ' + p.trackDist.toFixed(0) + ' off ' + ((p.side === 'left' ? 1 : -1) * p.dist).toFixed(1) + ' ahead ' + bf.toFixed(0) : ' object not found')); add(z, best && Math.abs(p.dist) > hw + 0.5 ? 'nFALSE' : best ? 'nTRUE' : 'nUNK', 1); } r.ot = now; }
        r.was = s.obst || 0;
        mark('obst', fired); mark('hold', s.follow); mark('atk', s.atk); mark('cover', s.cover); mark('mist', s.mist); mark('look', s.lookHeld); mark('edge', s.edgeReturn);
        let near = null, nd = 1e9; for (const o of [...cars, game.car]) if (o !== c) { const g = Math.hypot(o.x - c.x, o.y - c.y); if (g < nd) { nd = g; near = o; } } mark('car', nd < 12);
        r.h.push([now, lt, off, c.heading]); while (r.h.length > 2 && now - r.h[0][0] > 750) r.h.shift();
        const sw = lt - r.h[0][1]; if (Math.abs(sw) > 1.5 && now - (r.sw ?? -9e9) > 2000) { r.sw = now; const k = ['obst', 'mist', 'atk', 'cover', 'hold', 'look', 'edge', 'car'].find((n) => now - (r.w[n] ?? -9e9) < 750) || 'none'; add(z, 'nSW', 1); add(z, 'nSW-' + k, 1); if (zone(q.trackDist) === 'BL') ev.push('SWERVE t ' + run.toFixed(1) + ' #' + c.num + ' d ' + q.trackDist.toFixed(0) + ' off ' + off.toFixed(1) + ' v ' + v.toFixed(1) + ' plan ' + r.h[0][1].toFixed(1) + '>' + lt.toFixed(1) + ' why ' + k + ' ' + (s.followWhy || '') + ' nearest car ' + nd.toFixed(0) + (near === game.car ? ' YOU' : '')); }
      }
      if (run < secs && (now - t0) < (secs + 60) * 1000) requestAnimationFrame(tick);
      else { const list = game.cones.list, on = list.filter((o) => { const q = lab.querySubtrack(sub, o.x, o.y); return q.dist < hw + 0.5; }).map((o) => { const q = lab.querySubtrack(sub, o.x, o.y); return o.kind + ' d ' + q.trackDist.toFixed(0) + ' off ' + ((q.side === 'left' ? 1 : -1) * q.dist).toFixed(1); });
        const line = game.ai[0].drv.state.path, shape = {}; for (const p of line.pts) { const c = shape[zone(p.dist)] ??= { off: [], R: 1e9 }; c.off.push(p.off); c.R = Math.min(c.R, p.R); }
        for (const k in shape) shape[k] = 'tightest R ' + shape[k].R.toFixed(0) + ' off ' + Math.min(...shape[k].off).toFixed(1) + '..' + Math.max(...shape[k].off).toFixed(1);
        done({ field0, field1: { ...FIELD }, shape, Z, ev, frames, run, on, laps: [...per.values()].map((r) => r.laps), w: { ...WEATHER }, dark: DAYLIGHT.darkness, n: game.ai.length, lvl: lab.LEVEL.id, cars: game.ai.map((e) => e.car.spec.id + ' ' + e.drv.traits.skill.toFixed(2)) }); } };
      requestAnimationFrame(tick); });
  }, +secs);
  console.log(res.lvl, 'rivals', res.n, 'run', res.run.toFixed(0), 's frames', res.frames, 'laps', res.laps.join(','), 'dark', res.dark, JSON.stringify(res.w)); console.log(res.cars.join(' | ')); console.log('LINE', JSON.stringify(res.shape)); console.log('FIELD start', JSON.stringify(res.field0), 'end', JSON.stringify(res.field1));
  for (const [k, z] of Object.entries(res.Z)) console.log('  ' + k.padEnd(9) + 'T ' + z.T.toFixed(0) + ' v ' + (z.mv / z.T).toFixed(2) + ' lat ' + (z.mlat / z.T).toFixed(2) + ' ' + Object.entries(z).filter(([a]) => !['T', 'mv', 'mlat'].includes(a)).sort().map(([a, b]) => a + ' ' + (a[0] === 'n' ? b : (100 * b / z.T).toFixed(1) + '%')).join(' '));
  console.log('OBJECTS ON THE ROAD at the end:', res.on.length, res.on.slice(0, 40).join('; ')); console.log(res.ev.slice(0, 220).join('\n'));
} finally { await Promise.race([browser.close(), new Promise((go) => setTimeout(go, 10000))]); server.stop(); }
process.exit(0);
