// _boottime.mjs - HOW LONG THE GAME TAKES TO START (scratch): a fresh page at phone-ish CPU (CDP x4),
// from opening the link to window.__game, to the menu drawn (first 30 frames after), per query.
// The queries are the owner's link and that link with one switch at a time taken off.
// node tools/scratch/_boottime.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const FULL = 'story=1&storyhub=1&storybank=1&storymoney=1&flylive=1&flogger=1&licacc=1&hwnonum=1'
  + '&sponsorboards=1&testgrounds2=1&wideline=1&albertpark=1&indcancel=1&compassfinish=1&tracks=1'
  + '&linevary=1&hwcards=1&tcmissions2=1&tcexaminer=1&tclayout4=1&dakarvoice=1&pitsall=1'
  + '&interlagos=1&redbullring=1&imola=1&zandvoort=1&montreal=1&raceownstats=1&fluidcool=1'
  + '&saltsplit=1&stagesigns=1&trackdressing=1&tyrebrand=1&fieldbase=1&soundvariants=1'
  + '&codriverreact=1';
const without = (name) => FULL.split('&').filter((part) => !part.startsWith(name + '=')).join('&');
const CASES = process.env.TOP ? [['full', FULL]] : [['plain', ''], ['full', FULL],
  ['-soundvariants', without('soundvariants')], ['-codriverreact', without('codriverreact')],
  ['-flylive', without('flylive')]];
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const [name, query] of CASES) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const errors = [];
    let bytes = 0, files = 0, soundBytes = 0;
    const sizes = [];
    page.on('response', async (response) => {
      const body = await response.body().catch(() => null);
      if (!body) return;
      bytes += body.length; files++;
      sizes.push([body.length, response.url().replace(server.url, '')]);
      if (/\/assets\/sound\//.test(response.url())) soundBytes += body.length;
    });
    page.on('pageerror', (error) => errors.push(error.message));
    const start = Date.now();
    await page.goto(`${server.url}/?${query}`, { timeout: 180000 });
    const gameMs = await page.waitForFunction('window.__game', null, { timeout: 180000 })
      .then(() => Date.now() - start).catch(() => -1);
    const drawnMs = await page.evaluate(() => new Promise((done) => {
      let frames = 0;
      const tick = () => (++frames >= 30 ? done(performance.now()) : requestAnimationFrame(tick));
      requestAnimationFrame(tick);
    })).then(() => Date.now() - start).catch(() => -1);
    console.log(JSON.stringify({ name, gameMs, drawnMs, files, mb: +(bytes / 1e6).toFixed(1),
      soundMb: +(soundBytes / 1e6).toFixed(1), errors: errors.slice(0, 2) }));
    if (process.env.TOP) {
      const byDir = {};
      for (const [size, url] of sizes) {
        const dir = url.split('?')[0].split('/').slice(0, 3).join('/');
        byDir[dir] = (byDir[dir] || 0) + size;
      }
      console.log('TOP', JSON.stringify(Object.entries(byDir).sort((a, b) => b[1] - a[1]).slice(0, 12)
        .map(([dir, size]) => [dir, +(size / 1e6).toFixed(2)])));
      console.log('BIG', JSON.stringify(sizes.sort((a, b) => b[0] - a[0]).slice(0, 12)
        .map(([size, url]) => [url, +(size / 1e6).toFixed(2)])));
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
