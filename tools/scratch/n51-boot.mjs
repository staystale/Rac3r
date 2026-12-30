// n51-boot.mjs - WHY DOES THE PAGE NOT REACH ITS MENU (scratch): loads the fly link and prints the
// page's state every 5 s with the errors it logged. node tools/scratch/n51-boot.mjs [extra query]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const extra = process.argv[2] ? `&${process.argv[2]}` : '';
const server = await startServer();
const browser = await launchBrowser({ args: [] });
try {
  const context = await browser.newContext({ viewport: { width: 440, height: 746 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push('PAGEERROR ' + String(err).slice(0, 300)));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 200)); });
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&flylive=1&flyfields=1&flysharp=1`
    + '&flyjoin=1&flywarm=1&menu=1&level=croughed&loadscreen=0&night=0&hubcar=hatch-rwd&tapgate=0'
    + extra);
  for (let tick = 0; tick < 24; tick++) {
    await page.waitForTimeout(5000);
    console.log(tick * 5 + ' s ' + JSON.stringify(await page.evaluate(() => ({
      game: !!window.__game, menu: !!(window.__game && window.__game.menu),
      boot: document.getElementById('bootbar')?.className ?? null,
      body: document.body.innerText.slice(0, 80).replace(/\s+/g, ' ') }))) + ' ' + errors.length);
  }
  console.log(errors.slice(0, 8).join('\n'));
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
