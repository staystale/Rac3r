// _gm3caps.mjs - what a traffic / litter setting means on the endless highway: the cars the traffic
// wants and has live, and the loose road objects, per road type, after the road is laid.
// node tools/scratch/_gm3caps.mjs <traffic> <litter>
import { startServer, launchBrowser } from '../lib/browser.mjs';
const traffic = process.argv[2] || '1.5', litter = process.argv[3] || '3';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=highway&noaudio=1`);
await page.waitForFunction('window.__game', null, { timeout: 120000 });
await page.waitForTimeout(1500);
for (const road of ['motorway', 'interstate', 'dual', 'walled', 'twisty']) {
  await page.evaluate((arg) => window.__game.launch('highway', 'saloon-rwd',
    { road: arg.road, ai: 0, traffic: +arg.traffic, litter: +arg.litter }), { road, traffic, litter });
  await page.waitForTimeout(4000);
  await page.evaluate(() => window.__rt && window.__rt.step && window.__rt.step(300));
  const out = await page.evaluate(() => { const g = window.__game;
    return { traffic: g.traffic.stats(), cones: (g.cones.list || []).length,
      density: g.level.litter }; });
  console.log(`${road.padEnd(10)} traffic ${traffic} litter ${litter}: want ${out.traffic.want} live `
    + `${out.traffic.live} | loose/cones list ${out.cones} | level.litter ${out.density}`);
}
console.log('page errors: ' + (errors.length ? errors.slice(0, 2).join(' | ') : 'none'));
await browser.close();
process.exit(0);
