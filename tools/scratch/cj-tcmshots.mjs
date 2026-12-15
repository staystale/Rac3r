// cj-tcmshots.mjs - pictures and the text-overlap check of the Test Centre missions (?tcmissions): the
// MISSIONS list reached by the real menu taps, each walkthrough card (is it on screen, does it cover
// its target, is NEXT inside it), the mission running, the pass sheet and a fail sheet (no text
// over text, nothing past the screen's sides). CHECK_PORT=8194 node tools/scratch/cj-tcmshots.mjs
// <outdir> <WxH>
import { startServer, launchBrowser } from '../lib/browser.mjs';
const outDir = process.argv[2], size = (process.argv[3] || '844x390').split('x').map(Number);
const tag = size.join('x'), portrait = size[0] < size[1];
const srv = await startServer();
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] },
  isMobile: portrait, hasTouch: portrait })).newPage();
const errors = [], problems = [];
page.on('pageerror', (err) => errors.push(String(err).slice(0, 200)));
await page.goto(srv.url + '/?' + (portrait ? 'touch=1' : 'pc=1')
  + '&guide=0&rules=1&menu=1&tcmap=1&tcmissions=1&tclicence=1&lplates=1&lroof=1&tcpark=1&parkedsys=1&tctraffic=1');
await page.waitForFunction('window.__game', null, { timeout: 40000 });
await page.mouse.click(size[0] / 2, size[1] / 2);
await page.waitForTimeout(2000);
const shot = (name) => page.screenshot({ path: `${outDir}/cj-${name}-${tag}.png` });
const tap = async (re) => {
  await page.waitForTimeout(700);
  const done = await page.evaluate((src) => {
    const rx = new RegExp(src, 'i');
    const btn = [...document.querySelectorAll('#menu button')].find((one) => rx.test(one.innerText));
    if (btn) btn.click();
    return !!btn;
  }, re.source);
  if (!done) problems.push('no button ' + re);
  await page.waitForTimeout(900);
};
// the sheet / list: every text element inside the screen's sides, none over another
async function checkMenu(name) {
  const bad = await page.evaluate(() => {
    const out = [], rects = [];
    const pane = document.querySelector('#menu .pane');
    for (const el of pane.querySelectorAll('*')) {
      if (el.children.length) continue;
      const box = el.getBoundingClientRect();
      if (!box.width || !(el.innerText || '').trim()) continue;
      if (box.left < -0.5 || box.right > innerWidth + 0.5) out.push('side: ' + el.innerText.slice(0, 30));
      for (const other of rects) {
        const gapX = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
        const gapY = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
        if (gapX > 1 && gapY > 1) out.push('overlap: ' + el.innerText.slice(0, 20) + ' / ' + other.text.slice(0, 20));
      }
      rects.push({ box, text: el.innerText });
    }
    const scrolls = pane.scrollHeight > pane.clientHeight + 1 || document.querySelector('#menu').scrollHeight > innerHeight + 1;
    const buttons = [...pane.querySelectorAll('button')].map((one) => Math.round(one.getBoundingClientRect().height)); const bottom = Math.round(pane.getBoundingClientRect().bottom); return { out, scrolls, paneH: Math.round(pane.getBoundingClientRect().height), buttons, bottom };
  });
  console.log(`menu ${name} ${tag}: ${bad.out.length ? bad.out.join('; ') : 'no overlap, within the sides'}; pane ${bad.paneH}px (bottom ${bad.bottom}) of ${size[1]}, buttons ${bad.buttons}${bad.scrolls ? ' (scrolls)' : ''}`);
  for (const one of bad.out) problems.push(`${name}: ${one}`);
}
// every card of the open deck: picture, on screen, clear of its target, NEXT inside it
async function cards(name) {
  await page.waitForFunction(() => window.__game.guide.active, null, { timeout: 30000 });
  const count = await page.evaluate(() => window.__game.guide.count);
  for (let i = 0; i < count; i++) {
    await page.waitForTimeout(400);
    const info = await page.evaluate(() => window.__game.guide.last);
    await shot(`${name}-card${i + 1}`);
    const { box, nextB, target } = info;
    const inside = (rect) => rect.x >= 0 && rect.y >= 0 && rect.x + rect.w <= innerWidthOf && rect.y + rect.h <= innerHeightOf;
    const innerWidthOf = size[0], innerHeightOf = size[1];
    const covers = target && box.x < target.x + target.w && target.x < box.x + box.w && box.y < target.y + target.h && target.y < box.y + box.h;
    const verdict = [!inside(box) && 'card off screen', covers && 'covers its target', (nextB.x < box.x || nextB.x + nextB.w > box.x + box.w || nextB.y < box.y || nextB.y + nextB.h > box.y + box.h) && 'NEXT outside the card'].filter(Boolean);
    console.log(`card ${name} ${i + 1}/${count} ${tag}: ${verdict.length ? verdict.join(', ') : 'ok'}`);
    for (const one of verdict) problems.push(`${name} card ${i + 1}: ${one}`);
    await page.evaluate(() => window.__game.guide.key('enter'));
  }
  await page.waitForTimeout(500);
}
// the in-page driver (as cj-tcmproof.mjs): to a point, stopping on it
async function installDriver() {
  await page.evaluate(() => {
    const game = window.__game, clamp = (val, lo, hi) => Math.max(lo, Math.min(hi, val));
    const wrap = (ang) => Math.atan2(Math.sin(ang), Math.cos(ang));
    window.__cj = { plan: null };
    game.input.update = () => {
      const car = game.car, plan = window.__cj.plan, speed = Math.hypot(car.vx, car.vy);
      const base = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
      if (!plan) return base;
      const dist = Math.hypot(plan.tx - car.x, plan.ty - car.y), vWant = Math.min(plan.v, Math.sqrt(2 * 1.6 * Math.max(0, dist - 0.4)));
      return { ...base, steer: clamp(1.6 * wrap(Math.atan2(plan.ty - car.y, plan.tx - car.x) - car.heading), -1, 1),
        throttle: clamp((vWant - speed) * 0.5, 0, 1), brake: dist < 0.6 ? 0.5 : clamp((speed - vWant) * 0.7, 0, 1) };
    };
  });
}
const sheetUp = async () => { for (let i = 0; i < 160; i++) { await page.evaluate(() => { const guide = window.__game.guide; if (guide.active) guide.key('enter'); }); const text = await page.evaluate(() => document.querySelector('#menu').innerText); if (/PASSED|FAILED/.test(text)) return true; await page.waitForTimeout(250); } return false; };

// 1. the real way in: TEST MODE > TEST GROUNDS > TEST CENTRE > MISSIONS
await tap(/TEST MODE/);
await tap(/TEST GROUNDS/);
await tap(/TEST CENTRE/);
await shot('setup');
await checkMenu('setup');
await tap(/MISSIONS/);
await shot('list');
await checkMenu('list');
// 2. mission 1: cards, running, pass sheet
await tap(/PULL AWAY/);
await cards('m1');
await installDriver();
await page.waitForTimeout(1500);
await shot('m1-start');
await page.evaluate(() => { window.__cj.plan = { tx: -125, ty: -100, v: 6 }; });
await page.waitForFunction(() => window.__game.guide.active, null, { timeout: 30000 });   // the BRAKE NOW hint
await page.waitForTimeout(500);
await shot('m1-hint');
await page.evaluate(() => window.__game.guide.key('enter'));
await page.waitForTimeout(1500);
await shot('m1-running');
if (await sheetUp()) { await page.waitForTimeout(600); await shot('m1-pass'); await checkMenu('m1-pass'); } else problems.push('no pass sheet');
// 3. mission 1 again and a RESET: the fail sheet
await tap(/DO IT AGAIN/);
await page.waitForFunction(() => window.__game.guide.active, null, { timeout: 30000 });
await page.evaluate(() => { window.__game.guide.close(); });
await page.waitForTimeout(1200);
await page.evaluate(() => { window.__cj.plan = { tx: -125, ty: -100, v: 5 }; });
await page.waitForTimeout(2500);
await page.evaluate(() => window.__game.reset());
if (await sheetUp()) { await page.waitForTimeout(600); await shot('m1-fail'); await checkMenu('m1-fail'); } else problems.push('no fail sheet');
// 4. mission 2: the cards, running, a fail sheet; reached from the sheet's MISSIONS list
await tap(/MISSIONS/);
await tap(/LAP WITHOUT/);
await cards('m2');
await page.waitForTimeout(1500);
await shot('m2-running');
await page.evaluate(() => { window.__cj.plan = { tx: 60, ty: -167, v: 8 }; });
await page.waitForTimeout(2500);
await page.evaluate(() => window.__game.reset());
if (await sheetUp()) { await page.waitForTimeout(600); await shot('m2-fail'); await checkMenu('m2-fail'); } else problems.push('no m2 sheet');
console.log('PROBLEMS', problems.length ? problems.join(' | ') : 'none');
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
srv.stop();
