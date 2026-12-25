// n25-shots.mjs - the real game's pictures of a drift level at 844x390: the entry (the spawn), each
// zone (the car placed 25 m before the apex, looking along the road), the start line and the whole
// map. LEVEL=mayhem-drift OUT=<dir> node tools/scratch/n25-shots.mjs (CHECK_PORT from pc-run.sh)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const LEVEL = process.env.LEVEL, OUT = process.env.OUT;
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const context = await browser.newContext({ viewport: { width: 844, height: 390 },
  deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (err) => errors.push(String(err)));
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
await page.goto(`${server.url}/?pc=1&guide=0&menu=0&rules=0&loadscreen=0&moredrift=1`);
await page.waitForFunction('window.__game', null, { timeout: 170000 }).catch((err) => {
  console.log('no game:', errors.join(' | '), String(err).slice(0, 80));
  throw err;
});
await page.mouse.click(400, 200);
await page.waitForTimeout(2500);
await page.evaluate((id) => window.__game.launch(id, 'drift-s13', { ai: 0 }), LEVEL);
await page.waitForTimeout(2500);
await page.mouse.click(400, 200);
await page.waitForTimeout(1500);
const place = async (name, dist, back, side) => {
  await page.evaluate(async ([distance, behind, offset]) => {
    const game = window.__game, veh = await import('/src/vehicle.ts');
    const sub = game.level.subtrack, total = sub.totalDist;
    const at = ((distance - behind) % total + total) % total;
    const pt = sub.pts.find((item) => item.dist >= at) || sub.pts[0];
    veh.reset(game.car, pt.x + pt.nx * offset, pt.y + pt.ny * offset, pt.heading);
    game.renderer.snap(game.car);
  }, [dist, back, side]);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${LEVEL}_${name}.png` });
};
const info = await page.evaluate(() => ({ lap: window.__game.level.subtrack.totalDist,
  zones: window.__game.level.drift.zones.map((zone) => zone.at) }));
await place('entry', info.lap, 10, 0);
await place('line', info.lap, -25 + 0, 0);
for (let i = 0; i < info.zones.length; i++) await place(`zone${i + 1}`, info.zones[i], 28, 0);
const url = await page.evaluate(() => window.__game.renderer.thumbnail(960).toDataURL());
writeFileSync(`${OUT}/${LEVEL}_map.png`, Buffer.from(url.split(',')[1], 'base64'));
console.log(LEVEL, JSON.stringify(info), 'errors:', errors.length ? errors.slice(0, 5).join(' | ') : 'none');
await browser.close();
server.stop();
