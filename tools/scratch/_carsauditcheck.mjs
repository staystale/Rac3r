// _carsauditcheck.mjs - the audit page checked headless at a phone and a wide size: page errors, every image loaded,
// a screenshot of each.   node tools/scratch/_carsauditcheck.mjs <page dir> <out dir> [port]
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
const [ROOT, OUT, PORT = '8095'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const server = http.createServer((req, res) => {
  const file = ROOT + (req.url === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(file)) { res.statusCode = 404; res.end(); return; }
  res.setHeader('content-type', file.endsWith('.html') ? 'text/html' : file.endsWith('.png') ? 'image/png' : 'text/plain');
  res.end(readFileSync(file));
}).listen(Number(PORT));
const browser = await chromium.launch({ channel: 'msedge' });
try {
  for (const [name, width, height] of [['phone', 390, 844], ['wide', 1100, 800]]) {
    const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`http://localhost:${PORT}/`);
    await page.waitForLoadState('load');
    const result = await page.evaluate(() => {
      const images = [...document.images];
      return { images: images.length, broken: images.filter((img) => !img.naturalWidth).length,
        overflowX: document.documentElement.scrollWidth > innerWidth + 1, cards: document.querySelectorAll('.card').length,
        rows: document.querySelectorAll('tr').length };
    });
    await page.screenshot({ path: `${OUT}/audit-${name}.png`, fullPage: false });
    await page.screenshot({ path: `${OUT}/audit-${name}-full.png`, fullPage: true });
    console.log(name, JSON.stringify(result), 'page errors:', errors.length ? errors.join('|') : 'none');
  }
} finally { await browser.close(); server.close(); }
