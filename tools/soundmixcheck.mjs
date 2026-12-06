// soundmixcheck.mjs - THE ONE SOUND SCREEN (owner 12-06) and the CREDITS screen, at 844x390 and
// 390x844 (photos into argv[2]): main menu > SETTINGS > SOUND, pause > SOUND, SETTINGS > CREDITS.
// (1) the controls are 44 px high and inside the screen, (2) a change of the master volume and
// MUTE made in the PAUSE screen shows in the MAIN MENU screen (and the other way round), read from
// the screen and from the audio, (3) no text overlaps another or runs off the side (the pane
// scrolls, so only sideways and overlap are checked), (4) no page errors.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const OUT = process.argv[2];
if (OUT) mkdirSync(OUT, { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) bad++; };

/** The text boxes of the menu that overlap each other or run past the side. */
const TEXT_PROBLEMS = () => {
  const menu = document.getElementById('menu');
  const leaves = [...menu.querySelectorAll('*')].filter((el) => !el.children.length
    && el.textContent.trim() && getComputedStyle(el).visibility !== 'hidden'
    && el.getBoundingClientRect().width > 0);
  const out = [];
  const rects = leaves.map((el) => [el, el.getBoundingClientRect()]);
  for (const [el, rect] of rects) {
    if (rect.left < -1 || rect.right > innerWidth + 1) out.push('off the side: ' + el.textContent.slice(0, 30));
    if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') {
      out.push('clipped: ' + el.textContent.slice(0, 30));
    }
  }
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const [a, ra] = rects[i], [b, rb] = rects[j];
      // (inline links in one line of text share a parent: their boxes may touch when it wraps)
      if (a.parentElement === b.parentElement && getComputedStyle(a).display === 'inline') continue;
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (w > 2 && h > 2) out.push(`overlap: "${a.textContent.slice(0, 20)}" / "${b.textContent.slice(0, 20)}"`);
    }
  }
  return out;
};
const READ = () => ({
  sliders: [...document.querySelectorAll('#menu input[type=range]')].map((el) => el.value),
  mutes: [...document.querySelectorAll('#menu button')].filter((el) => /^MUTED?$/.test(el.textContent)).map((el) => el.textContent),
  labels: [...document.querySelectorAll('#menu div')].filter((el) => /^(MASTER|CAR|WORLD|MENU) /.test(el.textContent) && !el.children.length).map((el) => el.textContent),
  audio: { vol: window.__game.audio.volume, muted: window.__game.audio.muted },
});
try {
  for (const [W, H] of [[844, 390], [390, 844]]) {
    const tag = W + 'x' + H;
    const page = await (await browser.newContext({ viewport: { width: W, height: H },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, srv.url + '/?touch=1&menu=1&guide=0', 'window.__game.mode');
    await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
    const tap = async (txt) => {
      await page.waitForTimeout(650);
      await page.locator('#menu button', { hasText: txt }).first().tap({ timeout: 30000 });
    };
    const shot = async (name) => { await page.waitForTimeout(500); if (OUT) await page.screenshot({ path: `${OUT}/${name}-${tag}.png` }); };
    const checkScreen = async (name) => {
      const boxes = await page.evaluate(() => [...document.querySelectorAll('#menu button, #menu input')]
        .map((el) => { const r = el.getBoundingClientRect(); return [el.textContent.slice(0, 12), Math.round(r.height), Math.round(r.width)]; }));
      ok(boxes.every((box) => box[1] >= 44), `${tag} ${name}: every control >= 44 px high ` + JSON.stringify(boxes.filter((box) => box[1] < 44)));
      const problems = await page.evaluate(TEXT_PROBLEMS);
      ok(problems.length === 0, `${tag} ${name}: no text overlap or overrun ` + problems.join(' | '));
    };
    // main menu > SETTINGS > SOUND
    await tap('SETTINGS');
    await tap('SOUND');
    await page.waitForTimeout(500);
    await shot('main-sound');
    await checkScreen('main SETTINGS > SOUND');
    console.log(tag, 'main menu SOUND at the start', JSON.stringify(await page.evaluate(READ)));
    await tap('BACK');
    await tap('CREDITS');
    await shot('credits');
    await checkScreen('SETTINGS > CREDITS');
    const credits = await page.evaluate(() => document.getElementById('menu').innerText);
    ok(['Mustang', 'LowFps', 'prone', 'Koenig', 'OpenStreetMap'].every((word) => credits.includes(word)), tag + ' credits list the recordings and the maps');
    // a session, then pause
    await page.evaluate(() => window.__game.launch('thruston', 'hatch-fwd'));
    await page.waitForFunction(() => window.__game.mode === 'session', null, { polling: 250, timeout: 30000 });
    await page.waitForTimeout(1500);
    await page.keyboard.press('p');
    await page.waitForFunction(() => window.__game.paused, null, { polling: 100, timeout: 10000 });
    await shot('pause');
    await checkScreen('pause menu');
    await tap('SOUND');
    await page.waitForTimeout(500);
    await shot('pause-sound');
    await checkScreen('pause > SOUND');
    // change the master volume and MUTE here
    await page.evaluate(() => {
      const slider = document.querySelector('#menu input[type=range]');
      slider.value = '35';
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await tap('MUTE');
    await page.waitForTimeout(600);
    const inPause = await page.evaluate(READ);
    console.log(tag, 'pause SOUND after the change', JSON.stringify(inPause));
    ok(inPause.sliders[0] === '35' && inPause.mutes[0] === 'MUTED' && inPause.audio.muted && Math.abs(inPause.audio.vol - 0.35) < 1e-6, tag + ' the pause screen shows and stores master 35 % MUTED');
    // the main menu screen shows the same
    await tap('BACK');
    await tap('MAIN MENU');
    await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250, timeout: 20000 });
    await tap('SETTINGS');
    await tap('SOUND');
    await page.waitForTimeout(500);
    const inMain = await page.evaluate(READ);
    console.log(tag, 'main menu SOUND now', JSON.stringify(inMain));
    ok(JSON.stringify(inMain) === JSON.stringify(inPause), tag + ' the main menu screen reads the same values as the pause screen');
    // and back the other way: unmute and 80 % here, then the pause SETTINGS > SOUND
    await page.evaluate(() => {
      const slider = document.querySelector('#menu input[type=range]');
      slider.value = '80';
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await tap('MUTED');
    await page.waitForTimeout(600);
    const afterMain = await page.evaluate(READ);
    ok(afterMain.sliders[0] === '80' && afterMain.mutes[0] === 'MUTE' && !afterMain.audio.muted, tag + ' changed in the main menu: 80 %, not muted');
    await page.evaluate(() => window.__game.launch('thruston', 'hatch-fwd'));
    await page.waitForFunction(() => window.__game.mode === 'session', null, { polling: 250, timeout: 30000 });
    await page.waitForTimeout(1500);
    await page.keyboard.press('p');
    await page.waitForFunction(() => window.__game.paused, null, { polling: 100, timeout: 10000 });
    await tap('SETTINGS');
    await tap('SOUND');
    await page.waitForTimeout(400);
    const inPause2 = await page.evaluate(READ);
    ok(JSON.stringify(inPause2) === JSON.stringify(afterMain), tag + ' pause > SETTINGS > SOUND reads the main menu values');
    ok(errs.length === 0, tag + ': no page errors ' + errs.join(' | '));
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
console.log(bad ? bad + ' FAILED' : 'all ok');
process.exitCode = bad ? 1 : 0;
