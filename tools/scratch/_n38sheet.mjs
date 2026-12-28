// _n38sheet.mjs - the symbol sheet of the clear cards: every symbol of menu/symbols.ts at the card's
// size and at twice that, named, on the menu's dark. CHECK_PORT=8191 OUT=C:/path node tools/scratch/_n38sheet.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'n38out';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const context = await browser.newContext({ viewport: { width: 700, height: 560 }, deviceScaleFactor: 2 });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?menu=1&loadscreen=0&storyevents=1`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.evaluate(async () => {
  const { SYMBOL_NAMES, makeSymbol } = await import('/src/menu/symbols.ts');
  document.body.innerHTML = '';
  const sheet = document.createElement('div');
  sheet.style.cssText = 'position:fixed;inset:0;background:#0c0b10;color:#f6eee6;display:grid;'
    + 'grid-template-columns:repeat(5,1fr);gap:14px;padding:14px;z-index:99;'
    + 'font:16px R3Small,monospace;align-content:start';
  for (const name of SYMBOL_NAMES) {
    const cell = document.createElement('div');
    cell.style.cssText = 'display:flex;flex-direction:column;gap:6px;align-items:center;'
      + 'background:#17141b;padding:8px';
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px;align-items:flex-end';
    row.appendChild(makeSymbol(name, 3));
    row.appendChild(makeSymbol(name, 6));
    cell.appendChild(row);
    cell.appendChild(document.createTextNode(name.toUpperCase()));
    sheet.appendChild(cell);
  }
  document.body.appendChild(sheet);
});
await page.waitForTimeout(500);
await page.screenshot({ path: OUT + '/symbol-sheet.png' });
console.log('page errors:', errors.length);
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
