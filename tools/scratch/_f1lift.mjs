// _f1lift.mjs - the F1 team cars and the Formula Won as the GARAGE LIFT draws them (menu/widgets.ts
// drawLift on the car with its wheels: render/cars.ts pixelCarWithWheels), 360 x 150 as the garage
// makes it, shown at the phone's dpr 3. node tools/scratch/_f1lift.mjs [out dir]
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const IDS = ['f1t-honder', 'f1t-rossa', 'f1t-indya', 'f1t-freeari', 'track-rwd'];
const OUT = process.argv[2] || new URL('./f1lift/', import.meta.url).pathname
  .replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?pc=1`);
await page.waitForFunction('window.__game', null, { timeout: 120000 });
await page.waitForTimeout(1500);
for (const id of IDS) {
  const url = await page.evaluate(async (carId) => {
    const { spec } = await import('/src/cars.ts');
    const { drawLift } = await import('/src/menu/widgets.ts');
    const sprite = window.__game.renderer.pixelCarWithWheels(spec(carId));
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 150;
    drawLift(canvas, sprite);
    // (the garage shows the canvas pixelated at the pane's width: x3 here, the phone's dpr)
    const big = document.createElement('canvas');
    big.width = 1080;
    big.height = 450;
    const ctx = big.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(canvas, 0, 0, 1080, 450);
    return big.toDataURL();
  }, id);
  writeFileSync(`${OUT}lift-${id}.png`, Buffer.from(url.split(',')[1], 'base64'));
  console.log('lift', id);
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
