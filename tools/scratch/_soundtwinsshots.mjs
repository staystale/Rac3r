// _soundtwinsshots.mjs: ?soundtwins=1 shots and measurements in the real game (844x390): the lightning (night and day, a frame
// held on the strong step), the gold BEST blink, a pit stop (the wheel gun's flash, the repair on its sound, the fuel ramping, the
// jack's lift, the stop's total time vs the flag off) and the Dakar gate's two poles blinking.
//   node tools/scratch/_soundtwinsshots.mjs <outdir> <part: light|best|pit|gate|all> [on|off]     (CHECK_PORT sets the port)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const [OUT = 'tools/scratch/out/twins', PART = 'all', MODE = 'on'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const FLAGS = (MODE === 'on' ? '&soundtwins=1' : '') + '&dakar=1&pitstops=1';
const srv = await startServer(); process.on('exit', srv.stop);
const browser = await launchBrowser();
const errors = [];
async function open(level, car, launch = {}, extra = '') {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${level}: ${e.message}`));
  await page.goto(`${srv.url}/?touch=1&guide=0&rules=0&menu=1&loadscreen=0${FLAGS}${extra}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 }); await page.waitForTimeout(1500);
  await page.evaluate(([lv, c, opts]) => window.__game.launch(lv, c, opts), [level, car, launch]);
  await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld, null, { timeout: 60000 }); await page.waitForTimeout(5500);
  return page;
}
const shot = (page, name) => page.screenshot({ path: `${OUT}/${name}-${MODE}.png` });
// hold the clock at a moment since a wall-clock event (the page's performance.now returns this fixed)
const freeze = (page, plus) => page.evaluate((add) => { const t = window.__t0 ?? (window.__t0 = performance.now()); performance.now = () => t + add; return t; }, plus);

if (PART === 'light' || PART === 'all') {
  for (const [name, time] of [['light-day', 12], ['light-night', 23]]) {
    const page = await open('goodwoody', 'hatch-rwd', { weather: { mode: 'heavy', season: 2 }, time });
    await page.waitForTimeout(2500);
    await shot(page, name + '-before');
    await page.evaluate(async () => { const d = await import('/src/world/daylight.ts'); window.__t1 = performance.now(); d.startLightning(window.__t1); const t1 = window.__t1; performance.now = () => t1 + 40; });
    await page.waitForTimeout(400);
    await shot(page, name + '-bolt');
    await page.evaluate(() => { const t1 = window.__t1; performance.now = () => t1 + 160; });   // the gap between the two steps
    await page.waitForTimeout(400); await shot(page, name + '-gap');
    await page.evaluate(() => { const t1 = window.__t1; performance.now = () => t1 + 250; });   // the second, weaker step
    await page.waitForTimeout(400); await shot(page, name + '-bolt2');
    console.log(name, await page.evaluate(async () => { const d = await import('/src/world/daylight.ts'); return `darkness ${d.DAYLIGHT.darkness.toFixed(2)} level@40ms ${d.lightningLevel(window.__t1 + 40)} @160 ${d.lightningLevel(window.__t1 + 160)} @250 ${d.lightningLevel(window.__t1 + 250)} @500 ${d.lightningLevel(window.__t1 + 500)}`; }));
    await page.context().close();
  }
}
if (PART === 'best' || PART === 'all') {
  const page = await open('goodwoody', 'hatch-rwd', { ai: 0 });
  await page.evaluate(() => { const g = window.__game; g.lap.bestTime = 71.234; g.bestFlashAt = performance.now(); });
  await shot(page, 'best-before-flash');
  for (const [name, add] of [['best-gold', 80], ['best-white', 240], ['best-gold2', 400], ['best-done', 1700]]) {
    await page.evaluate((a) => { const t = window.__game.bestFlashAt; performance.now = () => t + a; }, add);
    await page.waitForTimeout(350); await shot(page, name);
  }
  await page.context().close();
}
if (PART === 'pit' || PART === 'all') {
  const page = await open('brands-snatch', 'track-rwd', { ai: 3, laps: 5, pits: true });
  const put = (pose) => page.evaluate((one) => { const car = window.__game.car; Object.assign(car, { x: one.x, y: one.y, heading: one.heading, vx: 0, vy: 0, yawRate: 0 }); car._p = null; }, pose);
  const box = await page.evaluate(async () => (await import('/src/game/pitstop.ts')).myBox());
  await page.evaluate(() => { window.__game.car.dmg = [0.6, 0.3, 0.2, 0.5]; });
  await put({ x: box.x, y: box.y, heading: box.heading });
  await page.waitForTimeout(900);
  await page.locator('#menu button', { hasText: '▶' }).first().click();
  await page.locator('#menu button', { hasText: 'REPAIR' }).first().click();
  const before = await page.evaluate(() => { const c = window.__game.car; return { dmg: c.dmg.reduce((a, b) => a + b, 0).toFixed(2), tyreWear: (c.tyreWear || [0]).map((v) => v.toFixed(2)).join('/') }; });
  const t0 = Date.now();
  await page.locator('#menu button', { hasText: 'CONFIRM' }).first().click();
  const log = []; let flashShot = false, midShot = false;
  while (Date.now() - t0 < 14000) {
    const s = await page.evaluate(() => { const g = window.__game, c = g.car; return { dmg: c.dmg.reduce((a, b) => a + b, 0).toFixed(2), lift: (c.pitLift || 0).toFixed(2), wheels: g.pitWheels ? g.pitWheels.wheels.map((w) => (w ? 1 : 0)).join('') : '-', go: !!g.pitGo, wear: (c.tyreWear || [0])[0].toFixed(2) }; });
    log.push(`${((Date.now() - t0) / 1000).toFixed(1)}s dmg ${s.dmg} lift ${s.lift} wheels ${s.wheels} wear ${s.wear}${s.go ? ' GO' : ''}`);
    if (!midShot && Date.now() - t0 > 900) { midShot = true; await shot(page, 'pit-mid'); }
    if (!flashShot && s.wheels !== '-') { flashShot = true; await shot(page, 'pit-wheelgun'); }
    if (s.go) { await shot(page, 'pit-go'); break; }
    await page.waitForTimeout(150);
  }
  console.log('pit before:', JSON.stringify(before), '; total hold', ((Date.now() - t0) / 1000).toFixed(1), 's');
  console.log(log.filter((_, i) => i % 2 === 0).join('\n'));
  await page.context().close();
}
if (PART === 'gate' || PART === 'all') {
  const page = await open('dakar-1', 'hatch-rwd', { ai: 0 });
  const info = await page.evaluate(() => { const gate = window.__game.level.dakar.gates[1], nx = -Math.sin(gate.heading), ny = Math.cos(gate.heading);
    const c = window.__game.car; Object.assign(c, { x: gate.x - Math.cos(gate.heading) * 8, y: gate.y - Math.sin(gate.heading) * 8, heading: gate.heading, vx: 22 * Math.cos(gate.heading), vy: 22 * Math.sin(gate.heading), yawRate: 0 }); c._p = null;
    return { ends: [[gate.x - nx * gate.half, gate.y - ny * gate.half], [gate.x + nx * gate.half, gate.y + ny * gate.half]] }; });
  let blinkShots = 0;
  for (let i = 0; i < 40 && blinkShots < 2; i++) {
    const b = await page.evaluate(async (ends) => { const g = await import('/src/game/gates.ts'); return [g.gatePoleBlink(ends[0][0], ends[0][1]), g.gatePoleBlink(ends[1][0], ends[1][1]), g.gatePoleBlink(0, 0)]; }, info.ends);
    if (b[0] !== null) { await shot(page, 'gate-blink' + blinkShots); blinkShots++; console.log('gate blink step', JSON.stringify(b)); await page.waitForTimeout(110); } else await page.waitForTimeout(40);
  }
  console.log('gate shots', blinkShots);
  await page.context().close();
}
await browser.close();
console.log(errors.length ? 'ERRORS ' + errors.join(' | ') : 'no page errors');
process.exit(0);
