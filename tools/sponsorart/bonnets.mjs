// tools/sponsorart/bonnets.mjs - EVERY BRAND'S STICKER ON THE REAL HATCH BONNET, in the real game's
// car sprite (render/carsprite.ts, render/stickers.ts), one page load: the sprite of each brand is
// asked for, its bonnet cut out and turned so the car points down the screen, the way the stickers stand upright, each brand's name under
// its tile. node tools/sponsorart/bonnets.mjs [out.png] [brand,brand...]
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { SPONSOR_BRANDS } from '../../src/sponsors.ts';

const OUT = process.argv[2] || 'tools/scratch/sponsor-bonnets.png';
const IDS = process.argv[3] ? process.argv[3].split(',') : SPONSOR_BRANDS.map((brand) => brand.id);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&car=hatch-rwd&stickers=1`);
await page.waitForFunction('window.__game && window.__game.car && window.__game.renderer', null,
  { timeout: 180000 });
await page.waitForTimeout(2000);
// (the game loads approved brands only; the sheet also shows those waiting for approval)
await page.evaluate(async () => {
  const sponsors = await import('/src/sponsors.ts');
  for (const brand of sponsors.SPONSOR_BRANDS) brand.approved = true;
  await sponsors.loadSponsorArt({ stickers: true });
});
const dataUrl = await page.evaluate(({ ids, scale, cols }) => {
  const game = window.__game, base = game.car.spec;
  // the part of the sprite from the bonnet's shut line forward, all its width (art px)
  const cut = { x: 40, width: 33, height: 33 };
  const tile = { width: cut.height * scale, height: cut.width * scale + 18 };
  const rows = Math.ceil(ids.length / cols);
  const sheet = document.createElement('canvas');
  sheet.width = cols * tile.width;
  sheet.height = rows * tile.height;
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = '#3b4350';
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.imageSmoothingEnabled = false;
  ctx.font = '12px monospace';
  ids.forEach((id, index) => {
    const sprite = game.renderer.pixelCar({ ...base, looks: (base.looks || '') + ',sticker:' + id + ',' });
    const ox = (index % cols) * tile.width, oy = Math.floor(index / cols) * tile.height;
    ctx.save();
    // the car points DOWN the screen (a sticker's bottom is towards the nose, so it stands upright
    // this way): the sprite's front (+x) goes down, its +y to the left
    ctx.translate(ox + cut.height * scale, oy);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(sprite.c, cut.x, 0, cut.width, cut.height, 0, 0, cut.width * scale, cut.height * scale);
    ctx.restore();
    ctx.fillStyle = '#f2f2ee';
    ctx.fillText(id, ox + 4, oy + tile.height - 4);
  });
  return sheet.toDataURL('image/png');
}, { ids: IDS, scale: 6, cols: 7 });
writeFileSync(OUT, Buffer.from(dataUrl.split(',')[1], 'base64'));
console.log('wrote', OUT, IDS.length, 'brands; page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
process.exit(errors.length ? 1 : 0);
