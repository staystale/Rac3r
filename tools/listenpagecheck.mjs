import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { chromium } from 'playwright';
const ROOT = process.argv[2], PORT = Number(process.argv[3] || 8096);
const server = http.createServer((req, res) => {
  const file = ROOT + (req.url === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(file)) { res.statusCode = 404; res.end(); return; }
  res.setHeader('content-type', file.endsWith('.html') ? 'text/html' : 'audio/wav');
  res.end(readFileSync(file));
}).listen(PORT);
const browser = await chromium.launch({ channel: 'msedge', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errs = [];
page.on('pageerror', (err) => errs.push(err.message));
await page.goto(`http://localhost:${PORT}/`);
const buttons = page.locator('.opt button');
const count = await buttons.count();
let bad = 0;
for (let i = 0; i < count; i++) {
  await buttons.nth(i).click();
  await page.waitForTimeout(500);
  const status = await page.locator('#status').textContent();
  const ok = /playing|done/.test(status);
  if (!ok) bad++;
  console.log((ok ? 'ok   ' : 'FAIL ') + i + ' ' + status);
}
await page.screenshot({ path: 'tools/scratch/out/listenpage.png' });
console.log(`buttons ${count}, bad ${bad}, page errors ${errs.length}`);
await browser.close(); server.close();
