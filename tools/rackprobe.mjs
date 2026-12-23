// rackprobe.mjs - the home rack's stack sprite (?realtyres) at a few screen scales, enlarged 8x:
// the sprite's size in device px and what is painted. OUT=<file.png> node tools/rackprobe.mjs
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const out = process.env.OUT || 'rackprobe.png';
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await page.goto(server.url + '/?touch=1&guide=0&menu=0&noaudio=1&realtyres=1');
  await page.waitForFunction('window.__game', null, { timeout: 120000 });
  const result = await page.evaluate(async () => {
    const sprites = await import('/src/render/tyresprite.ts');
    const make = (key, size, paint) => {
      const element = document.createElement('canvas');
      element.width = element.height = size;
      paint(element.getContext('2d'), size);
      return { c: element, size };
    };
    const scales = [0.8, 1.22, 1.8, 2.5];
    const sheet = document.createElement('canvas');
    sheet.width = 4 * 60; sheet.height = 60;
    const g = sheet.getContext('2d');
    g.fillStyle = '#b8b4aa'; g.fillRect(0, 0, sheet.width, sheet.height);
    const sizes = scales.map((scale, index) => {
      const sprite = sprites.roundStackSprite(make, { wear: 0.4875, brand: '#9aa0aa', tread: 'road', tyres: 4, rack: 0 }, scale);
      g.drawImage(sprite.c, index * 60 + 4, 4);
      return `${scale}: ${sprite.size}px`;
    });
    const big = document.createElement('canvas');
    big.width = sheet.width * 8; big.height = sheet.height * 8;
    const bg = big.getContext('2d');
    bg.imageSmoothingEnabled = false;
    bg.drawImage(sheet, 0, 0, big.width, big.height);
    return { sizes, url: big.toDataURL() };
  });
  console.log(result.sizes.join(' | '));
  fs.writeFileSync(out, Buffer.from(result.url.split(',')[1], 'base64'));
  console.log('saved', out);
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
