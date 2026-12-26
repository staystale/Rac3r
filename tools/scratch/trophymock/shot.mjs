// shot.mjs - pictures of the mock pages. CHECK_PORT=8194 node tools/scratch/trophymock/shot.mjs [page...]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../../lib/browser.mjs';

const OUT = new URL('./pics/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const JOBS = [
  ['sheet1', 'sheet.html?part=a', 1000, 1200, 1], ['sheet2', 'sheet.html?part=b', 1000, 1200, 1], ['sheet-diamond', 'sheet.html?part=d', 1000, 1200, 1], ['sheet-diamond2', 'sheet.html?part=e', 1000, 1200, 1], ['sheet-frames', 'sheet.html?part=f', 1000, 600, 1], ['sheet-side', 'sheet.html?part=s', 1000, 800, 1], ['sheet-small', 'sheet.html?part=m', 1000, 1200, 1], ['sheet-types', 'sheet.html?part=t', 1000, 1200, 1], ['sheet-gray', 'sheet.html?part=a&gray', 1000, 1200, 1],
  ['cabinet-390x660', 'cabinet.html', 390, 660, 2], ['cabinet-844x390', 'cabinet.html', 844, 390, 2],
  ['hillcard-390x660', 'hillcard.html', 390, 660, 2], ['hillcard-844x390', 'hillcard.html', 844, 390, 2],
];
const want = process.argv.slice(2);
const server = await startServer(), browser = await launchBrowser();
try {
  for (const [name, page, width, height, dsf] of JOBS) {
    if (want.length && !want.includes(name)) continue;
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dsf });
    const tab = await ctx.newPage();
    tab.on('pageerror', (err) => console.log('PAGE ERROR', name, String(err)));
    tab.on('console', (msg) => { if (msg.type() === 'error') console.log('CONSOLE', name, msg.text()); });
    await tab.goto(`${server.url}/tools/scratch/trophymock/${page}`);
    await tab.waitForFunction('document.title==="ready"', null, { timeout: 30000 });
    await tab.waitForTimeout(500);
    if (name.startsWith('sheet')) await (await tab.$('#o')).screenshot({ path: OUT + name + '.png' });
    else await tab.screenshot({ path: OUT + name + '.png' });
    await ctx.close();
    console.log('ok', name);
  }
} finally { await browser.close(); server.stop(); }
