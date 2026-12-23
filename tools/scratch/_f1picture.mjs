// _f1picture.mjs - the F1 car's own picture (render/cars.ts paintCarPicture, what the race draws)
// at enlargements 1-4, wheels straight and steered: counts the half-transparent pixels (a line
// smeared over two pixels) and saves each picture x(8 / enlarge). node tools/scratch/_f1picture.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const CARS = ['f1t-honder', 'track-rwd'];
const OUT = new URL('./f1picture/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const id of CARS) {
  const page = await (await browser.newContext({ viewport: { width: 520, height: 300 } })).newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?pc=1&car=${id}`);
  await page.waitForFunction('window.__game', null, { timeout: 120000 });
  await page.keyboard.press('x');
  await page.waitForTimeout(2000);
  for (const steer of [0, 0.4]) for (const enlarge of [1, 2, 3, 4]) {
    const out = await page.evaluate(([e, delta]) => {
      const game = window.__game, car = game.car;
      car.delta = delta;
      const picture = game.renderer.paintCarPicture(car, e);
      const canvas = picture.canvas, ctx = canvas.getContext('2d');
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let partial = 0;
      for (let at = 3; at < data.length; at += 4) if (data[at] > 8 && data[at] < 240) partial++;
      const big = document.createElement('canvas');
      big.width = canvas.width * 8 / e;
      big.height = canvas.height * 8 / e;
      const bctx = big.getContext('2d');
      bctx.imageSmoothingEnabled = false;
      bctx.fillStyle = '#80848a';
      bctx.fillRect(0, 0, big.width, big.height);
      bctx.drawImage(canvas, 0, 0, big.width, big.height);
      return { partial, size: [canvas.width, canvas.height], url: big.toDataURL() };
    }, [enlarge, steer]);
    writeFileSync(`${OUT}${id}-e${enlarge}-s${steer}.png`, Buffer.from(out.url.split(',')[1],
      'base64'));
    console.log(id, 'steer', steer, 'enlarge', enlarge, 'picture', out.size.join('x'),
      'half-transparent px', out.partial);
  }
  await page.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
