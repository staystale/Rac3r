// _fmload.mjs - foreman's page-load check: page errors at both sizes for each query given.
// CHECK_PORT=8097 node tools/scratch/_fmload.mjs "" "&soundtest=1" ...
import { startServer, launchBrowser } from '../lib/browser.mjs';
const queries = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
for (const query of queries.length ? queries : ['']) for (const [W, H] of [[844, 390], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true,
    hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1${query}`);
  await page.waitForFunction('window.__game', null, { timeout: 120000 }).catch(() => errors.push('no __game'));
  await page.waitForTimeout(4000);
  console.log(`${W}x${H} [${query}] page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  bad += errors.length;
  await context.close();
}
await browser.close();
await server.close?.();
process.exit(bad ? 1 : 0);
