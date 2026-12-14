// tools/scratch/_tcshots.mjs - photographs the TEST CENTRE: the whole map and chosen spots at
// 844x390 and 390x844. node tools/scratch/_tcshots.mjs <outdir> [spotName,...]  (CHECK_PORT=...)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';
const out = process.argv[2];
const only = (process.argv[3] || '').split(',').filter(Boolean);
mkdirSync(out, { recursive: true });
// name, x, y, speed m/s (a moving car zooms the view out), heading rad
const SPOTS = [
  ['office', -150, -120], ['roundabout-centre', -24, 0], ['roundabout-ring-top', -40, -167],
  ['roundabout-west', -190, 20], ['carpark-a', -110, -59], ['carpark-b', 57, -134],
  ['supermarket', 140, -109], ['park-street', 60, 62], ['skidpan', -100, 76], ['hill', 57, 2],
  ['cones', 45, 100], ['zebra', -60, 0], ['residential', -255, -100], ['elm-road', -255, 60],
  ['dual', 248, -60], ['slip', 232, -10], ['mini', -250, 0], ['start-line', -78, -167],
];
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
let errors = 0;
for (const [label, width, height] of [['wide', 844, 390], ['tall', 390, 844]]) {
  const page = await (await browser.newContext({ viewport: { width, height },
    deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', (err) => { errors++; console.log('PAGEERROR', err.message); });
  await page.goto(srv.url + '/?pc=1&guide=0&menu=0&tcmap=1&level=testcentre');
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(width / 2, height / 2);
  await page.waitForTimeout(3000);
  if (label === 'wide') {
    const url = await page.evaluate(() => {
      window.__game.selectLevel(window.__game.level.id);
      return window.__game.renderer.thumbnail(1400).toDataURL();
    });
    (await import('node:fs')).writeFileSync(out + '/overview.png',
      Buffer.from(url.split(',')[1], 'base64'));
  }
  for (const [name, x, y, speed = 0, heading = 0] of SPOTS) {
    if (only.length && !only.includes(name)) continue;
    await page.evaluate(([px, py, mps, head]) => {
      const car = window.__game.car; car.x = px; car.y = py; car.heading = head;
      car.vx = Math.cos(head) * mps; car.vy = Math.sin(head) * mps; window.__game.renderer.snap(car);
    }, [x, y, speed, heading]);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${out}/${name}-${label}.png` });
  }
  await page.close();
}
console.log('page errors', errors);
await browser.close();
srv.stop();
