// _floorshots.mjs - pictures of the warehouse floor's lettering and bays (no game): top, WET and
// others, at 390x660 and 844x340; and the tyre contact sheet. TAG=before|after names the files.
// CHECK_PORT=8195 node tools/scratch/warehousemock/_floorshots.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../../lib/browser.mjs';

const OUT = new URL('./pics/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const tag = process.env.TAG || 'after';
const PAGE = '/tools/scratch/warehousemock/floor.html?realtyres=1&tyrebrand=1&tyrescreens=1'
  + (process.env.EXTRA || '');
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [width, height, name] of [[390, 660, 'tall'], [844, 340, 'wide']]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
      hasTouch: true, deviceScaleFactor: 2 });
    const page = await context.newPage();
    page.on('pageerror', (error) => console.log('PAGE ERROR', String(error)));
    await page.goto(server.url + PAGE);
    await page.waitForFunction('window.__ready', null, { timeout: 300000 });
    for (const bay of ['top', 'wet', 'gravel', 'mud', 'mix']) {
      await page.evaluate((id) => {
        const floor = window.floor, layout = floor.layout();
        const place = layout.bays.find((each) => each.def.id === id);
        const unit = floor.box.scrollHeight / layout.height;
        floor.box.scrollTop = id === 'top' ? 0 : (place.y - 6) * unit;
      }, bay);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${OUT}floor-${tag}-${bay}-${name}.png` });
    }
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 760, height: 1500 },
    deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.goto(server.url + PAGE + '&sheet=1');
  await page.waitForFunction('window.__ready', null, { timeout: 300000 });
  console.log('tyres with no brand or tread look:', JSON.stringify(await page.evaluate(
    'window.__sheetBad')));
  console.log('tyres whose warehouse stack differs from the rack\'s own (pixels):', JSON.stringify(
    await page.evaluate('window.__sheetDiff')));
  await page.screenshot({ path: `${OUT}tyre-sheet-${tag}.png` });
} finally {
  await browser.close();
  server.stop();
}
