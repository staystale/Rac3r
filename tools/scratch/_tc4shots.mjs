// _tc4shots.mjs - TEST CENTRE round 4 phone pictures (390x844): node tools/scratch/_tc4shots.mjs <outdir> <tag> [spotsfile.json]
// extra link settings through RAC3R_QUERY ("&tcmissions2=1&tcexaminer=1"); SPOTS: [name,x,y,headingRad,night?]
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
const [out, tag, spotsFile] = [process.argv[2], process.argv[3] || 'x', process.argv[4]];
mkdirSync(out, { recursive: true });
const SPOTS = spotsFile ? JSON.parse(readFileSync(spotsFile, 'utf8')) : [
  ['t-day', -150, -60, -1.5708, 0], ['t-night', -150, -60, -1.5708, 0.8], ['t-south', -150, -30, 1.5708, 0.8]];
const srv = await startServer();
const browser = await launchBrowser();
let errors = 0;
for (const night of [...new Set(SPOTS.map((s) => s[4] || 0))]) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true })).newPage();
  page.on('pageerror', (err) => { errors++; console.log('PAGEERROR', err.message); });
  await page.goto(srv.url + '/?pc=1&guide=0&menu=0&tcmap=1&level=testcentre' + (night ? `&night=${night}` : '') + extraQuery());
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(195, 420);
  await page.waitForTimeout(3000);
  for (const [name, x, y, head] of SPOTS.filter((s) => (s[4] || 0) === night)) {
    await page.evaluate(([px, py, hd]) => {
      const car = window.__game.car; car.x = px; car.y = py; car.heading = hd; car.vx = 0; car.vy = 0;
      window.__game.renderer.snap(car);
    }, [x, y, head]);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${tag}-${name}.png` });
    if (name === 't-night') console.log(await page.evaluate(() => JSON.stringify(Object.keys(window.__game))));
  }
}
console.log('page errors', errors);
await browser.close();
srv.stop();
process.exit(0);
