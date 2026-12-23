// _f1line.mjs - the F1-08 cars and the Formula Won, drawn big: the game picture and the raw
// sprite (no wheels, no arms) of each, to find a pale line between body and front wheels.
// node tools/scratch/_f1line.mjs [outdir]
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const IDS = ['f1t-honder', 'f1t-rossa', 'f1t-indya', 'f1t-freeari', 'track-rwd'];
const OUT = process.argv[2] || new URL('./f1line/', import.meta.url).pathname
  .replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const id of IDS) {
  const context = await browser.newContext({ viewport: { width: 520, height: 300 },
    deviceScaleFactor: 3 });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(id + ': ' + err));
  await page.goto(`${server.url}/?pc=1&car=${id}`);
  await page.waitForFunction('window.__game', null, { timeout: 120000 });
  await page.keyboard.press('x');
  await page.waitForTimeout(2300);
  await page.evaluate(() => {
    const game = window.__game, car = game.car;
    Object.assign(car, { x: -20, y: -10, heading: 0, vx: 0, vy: 0, delta: 0 });
    game.renderer.snap(car);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}game-${id}.png`,
    clip: { x: 160, y: 90, width: 200, height: 120 } });
  await page.evaluate(() => { window.__game.car.delta = 0.35; });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}steer-${id}.png`,
    clip: { x: 160, y: 90, width: 200, height: 120 } });
  const raw = await page.evaluate(async ([carId, wheels]) => {
    const { spec } = await import('/src/cars.ts');
    const sprite = window.__game.renderer[wheels ? 'pixelCarWithWheels' : 'pixelCar'](spec(carId)),
      scale = 8;
    const canvas = document.createElement('canvas');
    canvas.width = sprite.c.width * scale;
    canvas.height = sprite.c.height * scale;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#7f9f62';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(sprite.c, 0, 0, canvas.width, canvas.height);
    const data = sprite.c.getContext('2d').getImageData(0, 0, sprite.c.width, sprite.c.height);
    const pale = [];
    for (let row = 0; row < data.height; row++) {
      let count = 0;
      for (let col = 0; col < data.width; col++) {
        const at = (row * data.width + col) * 4;
        if (data.data[at + 3] && data.data[at] > 200 && data.data[at + 1] > 200
          && data.data[at + 2] > 200) count++;
      }
      pale.push(count);
    }
    return { url: canvas.toDataURL(), size: [sprite.c.width, sprite.c.height], pale };
  }, [id, false]);
  writeFileSync(`${OUT}raw-${id}.png`, Buffer.from(raw.url.split(',')[1], 'base64'));
  const composite = await page.evaluate(async ([carId]) => {
    const { spec } = await import('/src/cars.ts');
    const sprite = window.__game.renderer.pixelCarWithWheels(spec(carId)), scale = 8;
    const canvas = document.createElement('canvas');
    canvas.width = sprite.c.width * scale;
    canvas.height = sprite.c.height * scale;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#7f9f62';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(sprite.c, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL();
  }, [id]);
  writeFileSync(`${OUT}wheels-${id}.png`, Buffer.from(composite.split(',')[1], 'base64'));
  console.log(id, 'sprite', raw.size.join('x'), 'pale px per row', raw.pale.join(','));
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
