// _g2drive.mjs: whistle and dump-valve level against the engine, new bake vs the approved rec2 drive clips.
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { readWav } from '../lib/dsp.mjs';
const R = 22050, REC = 'C:/Users/Admin/Desktop/G/rac3r/_listen/rec2/';
const rms = (s, a, b) => { let e = 0; const i0 = Math.round(a * R), i1 = Math.round(b * R); for (let i = i0; i < i1; i++) e += s[i] ** 2; return Math.sqrt(e / (i1 - i0)); };
const db = (v) => 20 * Math.log10(v);
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await gotoGame(page, srv.url + '/?menu=1&guide=0&soundtest=1', 'window.__soundDemo');
  const full = await page.evaluate(() => window.__soundDemo('i4', 'M', 'drive'));
  const eng = await page.evaluate(() => window.__soundDemo('i4', 'M', 'engine'));
  const clips = { 'new bake': [full, 1], 'rec2 turbo-3-drive': [Array.from(readWav(readFileSync(REC + 'turbo-3-drive.wav'))), 0],
    'rec2 dumpvalve-1-drive': [Array.from(readWav(readFileSync(REC + 'dumpvalve-1-drive.wav'))), 0] };
  const idleEng = rms(eng, 0.1, 0.9);
  for (const [name, [s]] of Object.entries(clips)) {
    const k = idleEng / rms(s, 0.1, 0.9);   // the clip's own scale: idle is the engine alone
    const engWin = (a, b) => rms(eng, a, b);
    const extra = (a, b) => { const d = rms(s, a, b) * k, e = engWin(a, b); return Math.sqrt(Math.max(1e-12, d * d - e * e)); };
    console.log(name.padEnd(24), 'whistle vs engine 5-6.5 s', db(extra(5, 6.5) / engWin(5, 6.5)).toFixed(1), 'dB;',
      'blow-off vs engine 7.65-8.0 s', db(extra(7.65, 8.0) / engWin(7.65, 8.0)).toFixed(1), 'dB;', 'whistle 3-3.5 s', db(extra(3, 3.5) / engWin(3, 3.5)).toFixed(1));
  }
} finally { await browser.close(); srv.stop(); }
