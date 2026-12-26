// _shots.mjs - pictures of the warehouse mock: CHECK_PORT=8195 node tools/scratch/warehousemock/_shots.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../../lib/browser.mjs';
const OUT = new URL('./pics/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [width, height, tag] of [[390, 660, 'tall'], [844, 390, 'wide']]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await context.newPage();
    page.on('pageerror', (error) => console.log('PAGE ERROR', String(error)));
    page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
    await page.goto(server.url + '/tools/scratch/warehousemock/index.html?realtyres=1&tyrebrand=1');
    await page.waitForFunction('window.__ready', null, { timeout: 90000 });
    const shot = async (name) => { await page.waitForTimeout(300); await page.screenshot({ path: OUT + `${name}-${tag}.png` }); console.log(name, tag, 'middle px', await page.evaluate('window.__mid')); };
    await shot('1-all-top');
    await page.evaluate(() => mock.scrollTo(mock.L().bays[0].y * 3 - 6));
    await shot('2-all-dry');
    await page.evaluate(() => mock.scrollTo(mock.L().bays[2].y * 3 - 6));
    await shot('2b-all-scrolled');
    await page.evaluate(() => mock.jump('gravel'));
    await shot('3-class-gravel');
    await page.evaluate(() => { const bay = mock.BAYS.find((b) => b.id === 'gravel'); const car = mock.CARS[mock.st.car]; mock.pickTyre(bay.tyres.find((t) => mock.fits(t, car) && t.price <= mock.st.money)); });
    await shot('4-tyre-picked');
    await page.evaluate(() => mock.pickTyre(mock.TYRES.find((t) => t.id === 'ag-lug')));
    await shot('5-tyre-nofit');
    await page.evaluate(() => { mock.state({ used: null, pick: null }); mock.jump('dry'); mock.scrollTo(0); mock.pickUsed(mock.USED[0]); });
    await shot('6-used-today');
    await page.evaluate(() => { mock.state({ used: null, pick: null }); mock.jump('dry'); mock.state({ brand: 'kum' }); mock.pickTyre(mock.TYRES.find((t) => t.id === 'semi-slick')); });
    await shot('7-dry-brand-kum');
    await context.close();
  }
} finally { await browser.close(); server.stop(); }
