// cj-tcmsmoke.mjs - smoke: launch mission 1 in the real game, report state, picture.
import { startServer, launchBrowser } from '../lib/browser.mjs';
const out = process.argv[2];
const srv = await startServer();
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err).slice(0, 200)));
page.on('console', (msg) => { if (msg.type() === 'error') errors.push('console: ' + msg.text().slice(0, 200)); });
await page.goto(`${srv.url}/?pc=1&guide=0&rules=0&menu=1&tcmap=1&tcmissions=1&tctraffic=1&parkedsys=1&tclicence=1&tcpark=1&level=testcentre`);
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.mouse.click(400, 200);
await page.waitForTimeout(2000);
await page.evaluate(() => window.__game.launch('testcentre', 'kiya-pickanto', { mission: 'tc1' }));
await page.waitForTimeout(5000);
const info = await page.evaluate(() => { const g = window.__game; return { x: g.car.x, y: g.car.y, h: g.car.heading, id: g.car.spec.id, level: g.level.id,
  paint: g.level.paint.length, surfs: (g.car.wheelSurf || []).map((s) => s && s.id) }; });
console.log(JSON.stringify(info));
await page.screenshot({ path: out + '/cj-smoke.png' });
console.log('errors:', errors.join(' | ') || 'none');
await browser.close(); srv.stop();
