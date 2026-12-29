// _n48shots.mjs - pictures of the tyre screen, today (SIMPLE=0) and ?tyresimple (SIMPLE=1), at
// 440x746 and 844x390 (device scale 2). ONLY=state,state OUT=dir SIZES=440x746,844x390
// LINKQ_FILE=<file with a full link> (its switches are used, ?tyresimple added)
// node tools/scratch/_n48shots.mjs     states: see STATES in tools/lib/tyrecases.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { STATES, openPage, pickTyre, queryOf, tap, toCard, toRack, toTestTyres }
  from '../lib/tyrecases.mjs';

const OUT = process.env.OUT || 'n48out';
mkdirSync(OUT, { recursive: true });
const IS_NEW = process.env.SIMPLE === '1';
const SIZES = (process.env.SIZES || '440x746,844x390').split(',').map((each) => each.split('x')
  .map(Number));
const env = { server: await startServer(), browser: await launchBrowser({ args: ['--disable-gpu'] }),
  query: queryOf(IS_NEW, process.env.LINKQ_FILE), errors: [] };
const shot = (page, name, size) => page.screenshot({
  path: `${OUT}/${name}-${IS_NEW ? 'new' : 'old'}-${size.join('x')}.png` });

/** The event card, its TYRES, and BACK to the card. */
async function walkCard(page, own, name, size) {
  await toCard(page, own.card);
  await shot(page, name + '-1card', size);
  await tap(page, /^TYRES/, 2500);
  await page.waitForTimeout(1500);
  await shot(page, name + '-2tyres', size);
  await tap(page, /BACK/, 2000);
  await shot(page, name + '-3back', size);
  console.log(name, size.join('x'), 'back at card:', await page.evaluate(() =>
    document.querySelector('#menu')?.innerText.includes('START') ?? false));
}

for (const name of (process.env.ONLY || Object.keys(STATES).join(',')).split(',')) {
  const own = STATES[name];
  if (!own) continue;
  for (const size of SIZES) {
    const page = await openPage(env, size, own);
    if (own.card) await walkCard(page, own, name, size);
    else {
      await (own.test ? toTestTyres(page) : toRack(page));
      if (own.pick) await pickTyre(page, own.pick);
      if (own.press) await tap(page, own.press, 900);
      await page.waitForTimeout(2200);
      await shot(page, name, size);
      const info = await page.evaluate(() => {
        const top = document.querySelector('.tpn.top')?.getBoundingClientRect();
        const bottom = document.querySelector('.tpn.bot')?.getBoundingClientRect();
        return { top: [Math.round(top.width), Math.round(top.height)],
          bottom: [Math.round(bottom.left), Math.round(bottom.height)] };
      });
      const free = size[1] - info.bottom[1] - (size[0] < size[1] ? info.top[1] : 0);
      console.log(name, size.join('x'), IS_NEW ? 'new' : 'old', JSON.stringify(info),
        'scene band height', free);
    }
    await page.context().close();
  }
}
writeFileSync(`${OUT}/errors.txt`, env.errors.join('\n'));
console.log('page errors', env.errors.length);
await env.browser.close();
env.server.stop();
