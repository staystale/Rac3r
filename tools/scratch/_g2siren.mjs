// _g2siren.mjs: renders the game's siren voice offline (generated vs baked loop) and compares levels.
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { wavBytes } from '../lib/dsp.mjs';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1', 'window.__sirenDemo');
  for (const rec of [false, true]) {
    const s = await page.evaluate((r) => window.__sirenDemo(r), rec);
    const R = 22050, win = (a, b) => { let e = 0; for (let i = Math.round(a * R); i < Math.round(b * R); i++) e += s[i] ** 2; return 10 * Math.log10(e / ((b - a) * R) + 1e-12); };
    let pk = 0; for (const v of s) pk = Math.max(pk, Math.abs(v));
    console.log(rec ? 'recording' : 'generated', 'len', (s.length / R).toFixed(1), 'peak', (20 * Math.log10(pk)).toFixed(1), 'rms dB at t=0-1', win(0, 1).toFixed(1), '3-4', win(3, 4).toFixed(1), '6.5-7.5 (beside)', win(6.5, 7.5).toFixed(1), '10-11', win(10, 11).toFixed(1), '13-14', win(13, 14).toFixed(1));
  }
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
