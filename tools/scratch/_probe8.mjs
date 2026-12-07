// _probe8.mjs - what the page says on load with the car's switch (scratch): console errors.
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser();
const page = await browser.newPage();
page.on('pageerror', (err) => console.log('PAGEERROR', String(err).slice(0, 300)));
page.on('console', (msg) => { if (msg.type() === 'error') console.log('CONSOLE', msg.text().slice(0, 300)); });
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1`
  + `&level=thruston&autopilot=1${extraQuery()}`);
await page.waitForTimeout(8000);
console.log('game', await page.evaluate(() => !!window.__game), 'rt', await page.evaluate(() => !!window.__rt));
await browser.close(); server.stop();
process.exit(0);
