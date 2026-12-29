// tysimplecheck.mjs - the simple tyre screen (?tyresimple) in a real browser: every state keeps its
// buttons at least 44 px, no clipped or overlapping words, nothing outside its band, the scene
// band taller than the old screen's; FIT, SELL and the tyre warmer move the save correctly; the
// event card's TYRES comes back to the card. Run it on the PC (a browser job):
//   node tools/tysimplecheck.mjs [state,state | flows | card]     exit code 1 on any failure
// (a page load takes minutes there: run a few states, then flows, then card, each as its own job)
import { startServer, launchBrowser } from './lib/browser.mjs';
import { STATES, openPage, pickTyre, queryOf, tap, toCard, toRack, toTestTyres }
  from './lib/tyrecases.mjs';

// px: the least a button is tall; the scene band at 440x746 the old screen left (measured)
const BUTTON_PX = 44, OLD_SCENE_PX = 284;
const SIZES = [[440, 746], [844, 390]];
const LOOKS = ['better', 'worse', 'more', 'filter', 'empty', 'twenty', 'long', 'nofit', 'warm-locked',
  'warm-sale', 'warm-owned', 'detached', 'test'];
const only = process.argv[2]?.split(',');
// PICS=dir keeps a picture of every state looked at
const PICS = process.env.PICS;
const env = { server: await startServer(), browser: await launchBrowser({ args: ['--disable-gpu'] }),
  query: queryOf(true), errors: [] };
const failures = [];
const check = (label, isOk, detail = '') => {
  console.log((isOk ? 'ok   ' : 'FAIL ') + label + (detail ? ' ' + detail : ''));
  if (!isOk) failures.push(label);
};

/** @returns what is wrong with the screen's layout now */
const layoutProblems = (page) => page.evaluate(() => {
  const bad = [], panels = [...document.querySelectorAll('.tpn')].filter((el) => !el.hidden);
  const leaves = [...document.querySelectorAll('.tpn *')].filter((el) => !el.children.length
    && el.textContent.trim() && el.offsetParent && getComputedStyle(el).visibility !== 'hidden');
  for (const el of leaves) {
    const box = el.getBoundingClientRect(), panel = el.closest('.tpn').getBoundingClientRect();
    // (upright, the count and the money lie on the scene, by design)
    if (el.closest('.sxt .mny')) continue;
    if (box.right > panel.right + 1 || box.left < panel.left - 1 || box.bottom > panel.bottom + 1
      || box.top < panel.top - 1) bad.push('outside panel: ' + el.textContent);
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow === 'hidden'
      && getComputedStyle(el).textOverflow !== 'ellipsis') bad.push('clipped: ' + el.textContent);
  }
  for (let i = 0; i < leaves.length; i++) {
    for (let j = i + 1; j < leaves.length; j++) {
      const one = leaves[i].getBoundingClientRect(), two = leaves[j].getBoundingClientRect();
      if (Math.min(one.right, two.right) - Math.max(one.left, two.left) > 2
        && Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top) > 2
        && !leaves[i].contains(leaves[j]) && !leaves[j].contains(leaves[i])) {
        bad.push(`overlap: ${leaves[i].textContent} / ${leaves[j].textContent}`);
      }
    }
  }
  for (const el of document.querySelectorAll('.tpn button')) {
    if (el.offsetParent && el.getBoundingClientRect().height < 44 - 0.5) {
      bad.push('button under 44px: ' + el.innerText.replace(/\n/g, ' '));
    }
    if (el.offsetParent && el.scrollWidth > el.clientWidth + 1) bad.push('button text clipped: '
      + el.innerText.replace(/\n/g, ' '));
  }
  const top = document.querySelector('.tpn.top')?.getBoundingClientRect();
  const bottom = document.querySelector('.tpn.bot')?.getBoundingClientRect();
  if (top && bottom && top.width > innerWidth - 2 && bottom.top < top.bottom) {
    bad.push('panels overlap');
  }
  return [...new Set(bad)].concat(panels.length < 2 ? ['panels missing'] : []);
});

/** @returns the free scene band's height, css px */
const sceneHeight = (page) => page.evaluate(() => {
  const top = document.querySelector('.tpn.top').getBoundingClientRect();
  const bottom = document.querySelector('.tpn.bot').getBoundingClientRect();
  return Math.round(bottom.top - (top.width > innerWidth - 2 ? top.bottom : 0));
});

/** @returns the Story save as the page keeps it now */
const saveOf = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1'))
  .save);

/** Looks at every state at both sizes. */
async function looks() {
  for (const name of LOOKS.filter((each) => !only || only.includes(each))) {
    for (const size of SIZES) {
      const own = STATES[name], page = await openPage(env, size, own);
      await (own.test ? toTestTyres(page) : toRack(page));
      if (own.pick) await pickTyre(page, own.pick);
      if (own.press) await tap(page, own.press, 900);
      await page.waitForTimeout(1500);
      if (PICS) await page.screenshot({ path: `${PICS}/${name}-new-${size.join('x')}.png` });
      const problems = await layoutProblems(page);
      check(`look ${name} ${size.join('x')}`, !problems.length, problems.join(' | '));
      if (name === 'better' && size[0] === 440) {
        const band = await sceneHeight(page);
        check('scene band taller than the old screen', band >= OLD_SCENE_PX * 1.15,
          `${band} px (old about ${OLD_SCENE_PX})`);
      }
      await page.context().close();
    }
  }
}

/** FIT, SELL and the warmer move the save as they should. */
async function flows() {
  const size = SIZES[0];
  let page = await openPage(env, size, STATES.better);
  await toRack(page);
  await pickTyre(page, 'ROAD SPORT');
  const before = await saveOf(page);
  await tap(page, /FIT THESE/, 1500);
  let after = await saveOf(page);
  check('FIT puts the set on the car', after.owned[0].set?.tyre === 'road-sport'
    && after.money === before.money, `set ${after.owned[0].set?.tyre}, rack ${before.rack.length}`
    + ` -> ${after.rack.length}`);
  await page.context().close();
  page = await openPage(env, size, STATES.better);
  await toRack(page);
  await pickTyre(page, 'ROAD SPORT');
  const rich = await saveOf(page);
  await tap(page, /^SELL/, 1500);
  after = await saveOf(page);
  check('SELL pays and takes the set from the rack', after.money > rich.money
    && after.rack.length === rich.rack.length - 1, `${rich.money} -> ${after.money}, rack `
    + `${rich.rack.length} -> ${after.rack.length}`);
  await page.context().close();
  page = await openPage(env, size, STATES['warm-owned']);
  await toRack(page);
  await tap(page, /^HOT/, 1200);
  check('the warmer goes to HOT', (await saveOf(page)).warmer === 90);
  await page.context().close();
  page = await openPage(env, size, STATES['warm-sale']);
  await toRack(page);
  await tap(page, /TYRE WARMER/, 1500);
  check('the warmer line opens its page', await page.evaluate(() =>
    document.querySelector('#menu h2')?.innerText === 'TYRE WARMER'));
  await tap(page, /BACK/, 1500);
  check('BACK returns to the tyre screen', await page.evaluate(() =>
    !!document.querySelector('.tpn.bot')));
  await page.context().close();
}

/** The event card's TYRES comes back to the card. */
async function card() {
  const page = await openPage(env, SIZES[0], STATES.card);
  await toCard(page, STATES.card.card);
  await tap(page, /^TYRES/, 2500);
  if (PICS) await page.screenshot({ path: `${PICS}/card-2tyres-new-440x746.png` });
  check('the card opens the simple screen', await page.evaluate(() =>
    !!document.querySelector('.tpn .oncar')));
  await tap(page, /BACK/, 2000);
  if (PICS) await page.screenshot({ path: `${PICS}/card-3back-new-440x746.png` });
  check('BACK returns to the card', await page.evaluate(() =>
    document.querySelector('#menu')?.innerText.includes('START') ?? false));
  await page.context().close();
}

try {
  if (!only || only.some((each) => LOOKS.includes(each))) await looks();
  if (!only || only.includes('flows')) await flows();
  if (!only || only.includes('card')) await card();
  check('no page errors', !env.errors.length, env.errors.join(' | '));
} finally {
  await env.browser.close();
  env.server.stop();
}
console.log(failures.length ? 'FAILED: ' + failures.length : 'ALL OK');
process.exit(failures.length ? 1 : 0);
