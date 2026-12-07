// _cargomont.mjs - the cargo pictures on one sheet (scratch): node tools/scratch/_cargomont.mjs <out.png> <dir> <ids>
import fs from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
const [out, dir, ids] = process.argv.slice(2);
const browser = await chromium.launch({ channel: process.env.CHECK_BROWSER ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 1700, height: 900 } });
const cells = ids.split(',').map((id) => `<div style="display:inline-block;margin:4px;color:#fff;font:13px sans-serif">${id}<br><img src="${pathToFileURL(resolve(dir, id + '.png')).href}" width="560"></div>`).join('');
fs.writeFileSync('tools/scratch/out/_cm.html', `<body style="background:#222;margin:0">${cells}</body>`);
await page.goto(pathToFileURL(resolve('tools/scratch/out/_cm.html')).href);
await page.waitForTimeout(800);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
