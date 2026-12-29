// _allon.mjs - loads the page with every switch on and says what stops it (page errors, console, time).
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const fixes = fs.readFileSync(new URL('../../src/core/fixes.ts', import.meta.url), 'utf8');
const every = [...fixes.matchAll(/^\s+([a-z0-9]+): atLoad\('/gm)].map((found) => found[1]);
const drop = new Set((process.argv[2] || '').split(',').filter(Boolean));
process.env.CHECK_PORT = '8391';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
page.on('pageerror', (err) => console.log('PAGE ERROR', err.stack || String(err)));
page.on('console', (line) => line.type() === 'error' && console.log('CONSOLE', line.text()));
page.on('requestfailed', (sent) => console.log('FAILED', sent.url().replace(server.url, '')));
const began = Date.now();
const query = every.filter((name) => !drop.has(name)).map((name) => `${name}=1`).join('&');
console.log('switches', every.length, 'address', query.length);
await page.goto(`${server.url}/?pc=1&${query}`);
const ready = await page.waitForFunction('window.__game', null, { timeout: 60000 })
  .then(() => 'READY', () => 'NOT READY');
console.log(ready, Date.now() - began, 'ms');
await browser.close();
process.exit(0);
