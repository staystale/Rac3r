// tools/scratch/_tcfixshots.mjs - TEST CENTRE before / after pictures at 390x844 (a phone, portrait).
// node tools/scratch/_tcfixshots.mjs <outdir> <tag>    (CHECK_PORT=..; take a browser slot first)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const [out, tag] = [process.argv[2], process.argv[3] || 'after'];
mkdirSync(out, { recursive: true });
// name, x, y, heading rad
const SPOTS = [
  ['roundabout-top', 6, -152, -1.5708], ['roundabout-east', 188, 8, 3.1416],
  ['roundabout-bottom', -6, 152, 1.5708], ['roundabout-west', -188, -8, 0],
  ['roundabout-centre', -22, 0, 0], ['mini', -246, 3, 3.1416], ['junction-forecourt', -100, -150, -1.5708],
  ['carpark-a', -110, -58.8, 0], ['carpark-b', 57, -133.5, 0], ['supermarket', 140, -90.5, 0],
];
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2 })).newPage();
let errors = 0;
page.on('pageerror', (err) => { errors++; console.log('PAGEERROR', err.message); });
await page.goto(srv.url + '/?pc=1&guide=0&menu=0&tcmap=1&level=testcentre');
await page.waitForFunction('window.__game', null, { timeout: 60000 });
await page.mouse.click(195, 420);
await page.waitForTimeout(3000);
for (const [name, x, y, head] of SPOTS) {
  await page.evaluate(([px, py, hd]) => {
    const car = window.__game.car; car.x = px; car.y = py; car.heading = hd; car.vx = 0; car.vy = 0;
    window.__game.renderer.snap(car);
  }, [x, y, head]);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${tag}-${name}.png` });
}
console.log('page errors', errors);
await browser.close();
srv.stop();
