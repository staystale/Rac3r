// _bentparts.mjs - the thrown wishbone / shaft / rod pictures at tear 0, 0.7, 1.0 (drawnBit), 12x.
// CHECK_PORT=8091 node tools/scratch/_bentparts.mjs [outpng]
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/bentarms2/thrown-parts.png';
const srv = await startServer(); const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
page.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1&bentarms=1');
const png = await page.evaluate(async () => {
  const parts = await import('/src/render/carparts.ts');
  const spec = { id: 'hatch-rwd' };
  const sheet = document.createElement('canvas'); sheet.width = 3 * 160; sheet.height = 3 * 80;
  const g = sheet.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#4a4c52';
  g.fillRect(0, 0, sheet.width, sheet.height);
  ['wishbone', 'shaft', 'rod'].forEach((kind, row) => [0, 0.7, 1].forEach((tear, col) => {
    const c = parts.drawnBit({ ...spec }, kind, 0, tear);
    g.drawImage(c, col * 160 + 10, row * 80 + 10, c.width * 8, c.height * 8);
  }));
  return sheet.toDataURL('image/png');
});
writeFileSync(out, Buffer.from(png.split(',')[1], 'base64'));
await browser.close(); srv.stop();
