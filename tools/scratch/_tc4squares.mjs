// _tc4squares.mjs - what are the grey squares by the car on the service road? Photographs the spot, then
// again with the marks layer cleared and with the traffic cars moved away; lists what the game holds near.
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.goto(srv.url + '/?pc=1&guide=0&rules=0&menu=0&tcmap=1&level=testcentre&night=0.8' + extraQuery());
await page.waitForFunction('window.__game', null, { timeout: 60000 });
await page.mouse.click(195, 420);
await page.waitForTimeout(3000);
const put = (x, y, h) => page.evaluate(([px, py, hd]) => { const c = window.__game.car; c.x = px; c.y = py; c.heading = hd; c.vx = 0; c.vy = 0; window.__game.renderer.snap(c); }, [x, y, h]);
await put(-150, -27, -1.5708);
await page.waitForTimeout(1200);
await page.screenshot({ path: out + '/sq-1-asis.png' });
console.log(await page.evaluate(() => { const g = window.__game; const near = (o) => Math.hypot(o.x + 150, o.y + 27) < 12;
  return JSON.stringify({ stamps: g.marks.stamps, parked: g.traffic.parked.filter((p) => near(p.car || p)).length,
    roam: (g.traffic.cars || []).filter(near).map((c) => [c.x.toFixed(1), c.y.toFixed(1)]), ai: g.ai.length,
    cones: g.level.cones.filter(near).length, props: g.level.props.filter(near).map((p) => p.kind + ':' + (p.label || '')) }); }));
await page.evaluate(() => window.__game.marks.clear());
await page.waitForTimeout(800);
await page.screenshot({ path: out + '/sq-2-marksclear.png' });
await page.evaluate(() => { const g = window.__game; for (const c of g.traffic.cars || []) { c.x += 900; } });
await page.waitForTimeout(800);
await page.screenshot({ path: out + '/sq-3-nocars.png' });
// the owner's own way: restart mission 5, gas for 2 s, photograph
await page.evaluate(async () => { const E = await import('/src/missions/engine.ts'); E.setMission('tc5'); window.__game.restart(); });
await page.waitForTimeout(2500);
await page.screenshot({ path: out + '/sq-4-mission5start.png' });
console.log('stamps after restart', await page.evaluate(() => window.__game.marks.stamps));
await browser.close(); srv.stop(); process.exit(0);
