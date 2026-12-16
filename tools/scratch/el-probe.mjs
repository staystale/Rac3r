// el-probe.mjs - what the page exposes (camera, ppm) for the view test. node tools/scratch/el-probe.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(srv.url + '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&level=testcentre&tcbusy=1&tcrules=1');
await page.waitForFunction('window.__game', null, { timeout: 60000 });
await page.mouse.click(422, 195);
await page.waitForTimeout(2000);
console.log(await page.evaluate(() => { const g = window.__game; const r = g.renderer; return JSON.stringify({ gk: Object.keys(g), rk: Object.keys(r), cam: r.cam && Object.keys(r.cam), ppm: r.PPMz?.() ?? r.ppm, W: r.view?.W, H: r.view?.H, car: [g.car.x, g.car.y] }); }));
await browser.close(); srv.stop(); process.exit(0);
