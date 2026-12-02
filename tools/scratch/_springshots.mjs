// _springshots.mjs (scratch) - THE SPRINGS' COLOURS (?springcolours): the Saxo in the lab with
// its front-left wheel torn off (its strut left on the car) at its stock SUSPENSION and each level
// above, at the game's zoom, at 844x390 and 390x844; and each level's thrown strut as the crash
// draws it (carparts.ts bitDrawing, x6). One sheet a size.
//   CHECK_PORT=<port> node tools/scratch/_springshots.mjs <outdir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/springs'] = process.argv.slice(2);
const CAR = 'saxo-vtr', LEVELS = [null, 5, 6, 7, 8, 9, 10], CROP = [150, 84], RAW_SCALE = 6;
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();

/**
 * Photographs the car at every level at one size.
 * @param {number} width px
 * @param {number} height px
 * @returns {Promise<string[][]>} [label, game shot, thrown strut] rows
 */
async function shootSize(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  const page = await context.newPage(), errors = [], shots = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1`
    + '&upgradelooks=1&springcolours=1');
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(2300);
  for (const level of LEVELS) {
    const strut = await page.evaluate(async ([carId, suspension, scale]) => {
      const game = window.__game;
      const { looksOf } = await import('/src/upgradelooks.ts');
      const { levelsOf } = await import('/src/carlevels.ts');
      const { bitDrawing } = await import('/src/render/carparts.ts');
      if (game.car.spec.id !== carId) game.selectCar(carId);
      const car = game.car;
      car.spec.looks = looksOf(carId, levelsOf(carId, suspension ? { suspension } : null));
      car.wheelOff = [true, false, false, false];
      car.suspOff = [0, 0, 0, 0];
      car.x = -20; car.y = -10; car.heading = 0; car.vx = 0; car.vy = 0; car.delta = 0;
      game.renderer.snap(car);
      const flat = bitDrawing(car.spec, 'strut').canvas, canvas = document.createElement('canvas');
      canvas.width = flat.width * scale;
      canvas.height = flat.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#7f9f62';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(flat, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL().split(',')[1];
    }, [CAR, level, RAW_SCALE]);
    await page.waitForTimeout(500);
    const [cropW, cropH] = CROP;
    const clip = { x: (width - cropW) / 2, y: (height - cropH) / 2, width: cropW, height: cropH };
    shots.push([`SUSPENSION ${level ?? 'stock (4)'}`, (await page.screenshot({ clip }))
      .toString('base64'), strut]);
  }
  console.log(`${width}x${height} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  await context.close();
  return shots;
}

try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const shots = await shootSize(width, height);
    const html = '<body style="margin:0;background:#1b1d22;color:#e8e8ee;font:600 14px system-ui;'
      + 'display:flex;flex-wrap:wrap;width:1900px">' + shots.map(([label, b64, strut]) =>
      `<figure style="margin:6px"><img src="data:image/png;base64,${b64}" width="300"><br>`
      + `<img src="data:image/png;base64,${strut}" style="image-rendering:pixelated" width="200">`
      + `<figcaption>${label}</figcaption></figure>`).join('') + '</body>';
    writeFileSync(`${OUT}/sheet-${width}x${height}.html`, html);
    const page = await browser.newPage({ viewport: { width: 1900, height: 600 } });
    await page.setContent(html);
    await page.screenshot({ path: `${OUT}/sheet-${width}x${height}.png`, fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
  if (server.stop) server.stop();
  else server.child?.kill();
}
