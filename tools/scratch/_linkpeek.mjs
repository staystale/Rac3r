// _linkpeek.mjs - what the phone link shows on a first visit, every 20 s: the page's words, the
// game's state, errors, a picture.  RAC3R_QUERY=... CHECK_PORT=8197 node tools/scratch/_linkpeek.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./linkwalk/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const context = await browser.newContext({ viewport: { width: 390, height: 660 }, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
page.on('console', (msg) => { if (msg.type() === 'error') console.log('CONSOLE', msg.text().slice(0, 200)); });
page.on('requestfailed', (req) => console.log('FAILED', req.url().slice(-80)));
await page.goto(`${server.url}/?${extraQuery().replace(/^&/, '')}`);
for (let i = 1; i <= 9; i++) {
  await page.waitForTimeout(20000);
  console.log(i * 20, 's', await page.evaluate(() => JSON.stringify({ words: document.body.innerText.replace(/\s+/g, ' ').slice(0, 220),
    game: !!window.__game, mode: window.__game?.mode, menu: !!window.__game?.menu,
    buttons: [...document.querySelectorAll('button')].filter((el) => el.offsetParent).map((el) => el.innerText).slice(0, 8) })));
  await page.screenshot({ path: `${OUT}peek-${i}.png`, timeout: 60000 }).catch((err) => console.log('no picture', String(err).slice(0, 80)));
}
await browser.close(); server.stop(); process.exit(0);
