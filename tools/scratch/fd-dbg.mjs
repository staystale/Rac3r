// fd-dbg.mjs - why a determinism page does not load: prints its page errors and console errors
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism } from '../lib/determinism.mjs';
const srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (err) => console.log('PAGEERROR', String(err).slice(0, 400)));
page.on('console', (msg) => { if (msg.type() === 'error') console.log('CONSOLE', msg.text().slice(0, 300)); });
await page.addInitScript(installDeterminism);
try { await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${process.env.LEVEL || 'sillystone'}&noaudio=1&autopilot=1${process.env.RAC3R_QUERY || ''}`, 'window.__rt'); console.log('LOADED'); } catch (error) { console.log('FAILED', String(error).slice(0, 200)); }
await browser.close(); srv.stop(); process.exit(0);
