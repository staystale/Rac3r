// _cloudsheet.mjs - the cloud fly's clouds (game/transitclouds.ts) painted at several screen sizes
// on one sheet, over grass: per size the BANK (whole), the BROKEN tile and a LOW join band.
// node tools/scratch/_cloudsheet.mjs -> tools/scratch/cloudsheet.png
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const SIZES = [[390, 844], [844, 390], [440, 746], [360, 640], [768, 1024], [1024, 768]];
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext()).newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(server.url + '/index.html?menu=0&loadscreen=0', { timeout: 60000 });
  const data = await page.evaluate(async (sizes) => {
    const clouds = await import('/src/game/transitclouds.ts');
    const px = clouds.CLOUD_PX, scale = 0.5, pad = 16;
    const tiles = [];
    for (const [width, height] of sizes) {
      const screen = { width, height };
      tiles.push({ label: `${width}x${height} bank`, canvas:
        clouds.paintBank(screen, 0.7 * height, 1.15 * height) });
      tiles.push({ label: 'broken', canvas: clouds.paintBroken({ width, height: height * 2 },
        screen) });
      tiles.push({ label: 'low band', canvas: clouds.paintLow({ width: 936, height: 900 },
        [450], 170 * 2.6) });
    }
    const columns = 3, cellW = Math.max(...tiles.map((t) => t.canvas.width * px * scale));
    const rowsH = [];
    for (let i = 0; i < tiles.length; i += columns) {
      rowsH.push(Math.max(...tiles.slice(i, i + columns).map((t) => t.canvas.height * px * scale)));
    }
    const sheet = document.createElement('canvas');
    sheet.width = columns * (cellW + pad) + pad;
    sheet.height = rowsH.reduce((sum, h) => sum + h + pad + 16, pad);
    const c2d = sheet.getContext('2d');
    c2d.fillStyle = '#222';
    c2d.fillRect(0, 0, sheet.width, sheet.height);
    c2d.imageSmoothingEnabled = false;
    let top = pad;
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i], left = pad + (i % columns) * (cellW + pad);
      const w = tile.canvas.width * px * scale, h = tile.canvas.height * px * scale;
      c2d.fillStyle = '#7e9c5e';
      c2d.fillRect(left, top + 16, w, h);
      c2d.drawImage(tile.canvas, left, top + 16, w, h);
      c2d.fillStyle = '#fc0';
      c2d.font = '13px monospace';
      c2d.fillText(tile.label, left, top + 12);
      if (i % columns === columns - 1) top += rowsH[Math.floor(i / columns)] + pad + 16;
    }
    return sheet.toDataURL('image/png');
  }, SIZES);
  writeFileSync(new URL('./cloudsheet.png', import.meta.url), Buffer.from(data.split(',')[1],
    'base64'));
  console.log('cloudsheet written; page errors:', errors.length ? errors.join(' / ') : 'none');
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
