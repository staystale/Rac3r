// soundmixcheck.mjs - ?soundmix: SETTINGS > SOUND at 844x390 and 390x844 (photos into argv[2]):
// the sliders and MUTE buttons set the audio's group volumes, a started session builds the group
// gains from them, and later changes reach the nodes. Fails on a page error or a wrong gain.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const OUT = process.argv[2];
if (OUT) mkdirSync(OUT, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) bad++; };
try {
  for (const [W, H] of [[844, 390], [390, 844]]) {
    const page = await (await browser.newContext({ viewport: { width: W, height: H },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, srv.url + '/?touch=1&menu=1&guide=0&soundmix=1', 'window.__game.mode');
    await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
    const tap = async (txt) => {
      await page.waitForTimeout(600);
      await page.locator('#menu button', { hasText: txt }).first().tap({ timeout: 30000 });
    };
    await tap('SETTINGS');
    await tap('SOUND');
    await page.waitForTimeout(700);
    const boxes = await page.evaluate(() => [...document.querySelectorAll('#menu button, #menu input')]
      .map((el) => { const r = el.getBoundingClientRect(); return [el.tagName, el.textContent, Math.round(r.width), Math.round(r.height), Math.round(r.bottom)]; }));
    console.log(W + 'x' + H, 'controls [tag, text, w, h, bottom]:', JSON.stringify(boxes));
    ok(boxes.every((box) => box[3] >= 30), W + 'x' + H + ': every control >= 30 px high');
    ok(boxes.every((box) => box[4] <= H), W + 'x' + H + ': every control inside the screen');
    if (OUT) await page.screenshot({ path: `${OUT}/sound-${W}x${H}.png` });
    // the sliders (master, car, world, menu) and the MUTE of CAR
    await page.evaluate(() => {
      const sliders = [...document.querySelectorAll('#menu input[type=range]')];
      [0.8, 0.6, 0.4, 0.2].forEach((value, idx) => {
        sliders[idx].value = String(value * 100);
        sliders[idx].dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
    await tap('MUTE');   // the first MUTE button is the MASTER's
    await page.waitForTimeout(500);
    const got = await page.evaluate(() => { const a = window.__game.audio; return { master: a.volume, masterMuted: a.muted,
      car: a.groupVolume('car'), world: a.groupVolume('world'), menu: a.groupVolume('menu'),
      stored: ['car', 'world', 'menu'].map((g) => localStorage.getItem('rac3r.vol.' + g)) }; });
    console.log('state', JSON.stringify(got));
    ok(Math.abs(got.master - 0.8) < 1e-6 && got.masterMuted && Math.abs(got.car - 0.6) < 1e-6
      && Math.abs(got.world - 0.4) < 1e-6 && Math.abs(got.menu - 0.2) < 1e-6, 'sliders reached the audio state');
    ok(got.stored.join() === '0.6,0.4,0.2', 'stored in localStorage: ' + got.stored.join());
    // un-mute the master, start a session: the nodes are built from the stored values
    await page.evaluate(() => { window.__game.audio.toggleMute(); window.__game.launch('thruston', 'hatch-fwd'); });
    await page.waitForFunction(() => window.__game.audio.state === 'running', null, { polling: 250, timeout: 20000 });
    await page.waitForTimeout(800);
    let gains = await page.evaluate(() => ({ ...window.__game.audio.groupGains, master: window.__game.audio.masterGainNow }));
    console.log('gains after start', JSON.stringify(gains));
    ok(Math.abs(gains.car - 0.6) < 0.01 && Math.abs(gains.world - 0.4) < 0.01
      && Math.abs(gains.menu - 0.2) < 0.01 && Math.abs(gains.master - 0.8) < 0.01, 'group gain nodes built from the settings');
    await page.evaluate(() => { const a = window.__game.audio; a.setGroupVolume('car', 0.3); a.toggleGroupMute('world'); });
    await page.waitForTimeout(600);
    gains = await page.evaluate(() => ({ ...window.__game.audio.groupGains }));
    console.log('gains after a change', JSON.stringify(gains));
    ok(Math.abs(gains.car - 0.3) < 0.01 && Math.abs(gains.world) < 0.01, 'a later change reaches the nodes (car 0.3, world muted)');
    ok(errs.length === 0, W + 'x' + H + ': no page errors ' + errs.join(' | '));
  }
} finally { await browser.close(); srv.stop(); }
console.log(bad ? bad + ' FAILED' : 'all ok');
process.exitCode = bad ? 1 : 0;
