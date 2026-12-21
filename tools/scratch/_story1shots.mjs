// _story1shots.mjs - ?story stage 1 on the real game: every new screen at both sizes, the gate
// (locked, Test Centre only, open, off), the name/number start, DRIVING TEST sets "tried", the save
// code pasted into a clean browser, RESTART. Pictures go to tools/scratch/story1/.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
mkdirSync('tools/scratch/story1', { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
const say = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + ' ' + extra); if (!ok) bad++; };
try {
  for (const [W, H] of [[390, 844], [844, 390]]) {
    const tag = W + 'x' + H;
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', (err) => errs.push(String(err)));
    const open = async (query = '&story=1') => {
      await page.goto(srv.url + '/?touch=1&menu=1&guide=0' + query);
      await page.waitForSelector('#menu button', { timeout: 30000 });
      await page.waitForTimeout(1200);
    };
    const tap = async (text) => { await page.waitForTimeout(650);
      await page.locator('#menu button', { hasText: text }).first().click(); await page.waitForTimeout(450); };
    const shot = (name) => page.screenshot({ path: `tools/scratch/story1/${name}-${tag}.png` });
    const store = () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1') || 'null'));
    const locked = () => page.locator('#menu button', { hasText: 'TEST MODE' }).first()
      .evaluate((el) => el.classList.contains('is-locked'));

    await open('');
    say(tag + ' off: story locked, test open', !(await locked()));
    await shot('0-off-main');
    await open();
    say(tag + ' on: TEST MODE greyed', await locked());
    await shot('1-main-locked');
    await tap('STORY'); await shot('2-start');
    await tap('CONFIRM');   // nothing picked
    say(tag + ' confirm without a pick is refused', (await store()) === null);
    await tap('REAL BUT'); await tap('CONFIRM'); await page.waitForTimeout(400);
    say(tag + ' save made, money 1200', (await store())?.save?.money === 1200 && (await store()).save.diff === 'rich');
    await shot('3-identity');
    await page.locator('#menu input.namein').fill('Ann Racer');
    await tap('+10'); await tap('+10'); await tap('START');
    await shot('4-hub');
    const profile = await page.evaluate(() => JSON.parse(localStorage.getItem('carsim.profile.v1')));
    say(tag + ' name and number in the profile', profile.name === 'Ann Racer' && profile.raceNum === 20);
    say(tag + ' started', (await store()).save.started === true);
    await tap('SAVE CODE'); await shot('5-code');
    const code = await page.locator('#menu textarea').first().inputValue();
    say(tag + ' code shown', /^R3S1-/.test(code), code.length + ' chars');
    await page.locator('#menu textarea').nth(1).fill('R3S1-nonsense');
    await tap('LOAD'); await shot('6-bad-code');
    await tap('BACK'); await tap('RESTART'); await shot('7-restart');
    await tap('CANCEL');
    // back out -> Test Centre only
    await tap('BACK'); await page.waitForTimeout(500);
    say(tag + ' backed out: test open', !(await locked())); await shot('8-main-open');
    await tap('TEST MODE'); await shot('9-test-tc-only');
    const cards = await page.locator('#menu button.cat').count();
    say(tag + ' test mode types shown', cards >= 1, String(cards));
    await tap('BACK'); await tap('STORY'); await tap('DRIVING TEST'); await shot('10-missions');
    await page.locator('#menu button.cat').first().click(); await page.waitForTimeout(3000);
    say(tag + ' driving test sets tried', (await store()).save.tried === true);
    // a fresh browser takes the code (the race page is let go first: the PC is small)
    await page.goto('about:blank');
    const ctx2 = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
    const page2 = await ctx2.newPage(); const errs2 = [];
    page2.on('pageerror', (err) => errs2.push(String(err)));
    await page2.goto(srv.url + '/?touch=1&menu=1&guide=0&story=1');
    await page2.waitForSelector('#menu button', { timeout: 90000 }); await page2.waitForTimeout(1200);
    const tap2 = async (text) => { await page2.waitForTimeout(650);
      await page2.locator('#menu button', { hasText: text }).first().click(); await page2.waitForTimeout(450); };
    await tap2('STORY'); await tap2('PASTE A SAVE CODE');
    await page2.locator('#menu textarea').first().fill(code);
    await tap2('LOAD'); await page2.waitForTimeout(500);
    const got = await page2.evaluate(() => ({ s: JSON.parse(localStorage.getItem('carsim.story.v1')),
      p: JSON.parse(localStorage.getItem('carsim.profile.v1')) }));
    say(tag + ' pasted code restores save and identity', got.s?.save?.diff === 'rich'
      && got.p?.name === 'Ann Racer' && got.p?.raceNum === 20);
    await ctx2.close();
    // licence earned (stage 2 will write this): everything open
    await open();
    await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('carsim.story.v1'));
      st.save.licences = ['driving']; localStorage.setItem('carsim.story.v1', JSON.stringify(st)); });
    await open();
    await tap('TEST MODE'); const open_ = await page.locator('#menu button.cat').count();
    say(tag + ' licensed: all types', open_ > 3, String(open_)); await shot('11-test-open');
    await tap('BACK'); await tap('STORY'); await tap('RESTART'); await tap('MOBILE GAME'); await tap('RESTART ▶');
    const re = (await store()).save;
    say(tag + ' restart keeps licence, new money', re.licences.join() === 'driving' && re.money === 3000 && re.diff === 'mobile', JSON.stringify(re));
    // a broken store never breaks the game
    await page.evaluate(() => localStorage.setItem('carsim.story.v1', '{{{'));
    await open(); await tap('STORY'); await shot('12-broken-store-start');
    say(tag + ' broken store -> start screen', (await page.locator('#menu h2').first().textContent()).includes('NEW GAME'));
    say(tag + ' no page errors', errs.length + errs2.length === 0, errs.concat(errs2).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
console.log(bad ? 'FAILED ' + bad : 'ALL OK');
process.exit(bad ? 1 : 0);
