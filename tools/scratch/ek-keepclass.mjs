// ek-keepclass.mjs - ?buildlist: the version (road / series build) is the player's pick, never the
// levels. Proofs at 844x390 and 390x844: (a) the road Ashtray maxed stays road, (b) the BTCC build
// upgraded further stays the build, (c) an old save with race levels and no pick loads as the build.
// CHECK_PORT=8097 node tools/scratch/ek-keepclass.mjs [outdir]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import fs from 'node:fs';
const out = process.argv[2] || 'tools/scratch/ek-out';
fs.mkdirSync(out, { recursive: true });
const CAR = 'ashtray-j';
// ms a menu button takes to act after its tap (menu/pixelstyle.ts PRESS_BLINK_MS 160, plus margin)
const PRESS_WAIT_MS = 240;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let failed = 0;
const check = (label, ok, extra = '') => {
  console.log(`  ${ok ? 'PASS' : 'FAIL'} ${label} ${extra}`);
  if (!ok) failed++;
};

// (the picture also goes to the console as base64, to be rebuilt where the run was started)
async function shot(page, path) {
  await page.screenshot({ path });
  console.log('IMG ' + path.split('/').pop() + ' ' + fs.readFileSync(path).toString('base64'));
}

const read = (page) => page.evaluate((carId) => {
  const rows = {};
  for (const row of document.querySelectorAll('.prow')) {
    const capEl = row.querySelector('.cap'), val = row.querySelector('.val');
    if (!capEl || !val) continue;
    const cap = capEl.textContent.trim();
    rows[cap] = (val.classList.contains('car') ? val.childNodes[0].textContent : val.textContent)
      .trim();
  }
  const prof = window.__game.menu.profile;
  return { rows, build: (prof.build || {})[carId], levels: (prof.levels || {})[carId] || null };
}, CAR);

const click = (page, cap, arrow) => page.evaluate(([capText, which]) => {
  const row = [...document.querySelectorAll('.prow')]
    .find((el) => el.querySelector('.cap')?.textContent.trim() === capText);
  row.querySelectorAll('button')[which].click();
}, [cap, arrow]).then(() => page.waitForTimeout(PRESS_WAIT_MS));

const buttonsOf = (page) => page.evaluate(() =>
  [...document.querySelectorAll('#menu button')].map((el) => el.textContent.trim()).join(' | '));

// TEST MODE > CIRCUITS > a track > GARAGE from a freshly loaded page (the saved profile is what the garage opens on)
async function openGarage(page, reload) {
  if (reload) await reload();
  for (const label of ['TEST MODE', 'CIRCUITS', '', 'GARAGE']) {
    const button = label ? page.locator('#menu button', { hasText: label }).first()
      : page.locator('#menu button.card').first();
    if (!(await button.count())) throw new Error(`no ${label}: ${await buttonsOf(page)}`);
    await button.click();
    await page.waitForTimeout(700);
  }
}

// steps CLASS, TYPE and CAR to a listing; the labels it passes are logged
async function goTo(page, wantClass, wantType, wantCar) {
  const seen = [];
  for (let c = 0; c < 30; c++) {
    const here = await read(page);
    if (wantClass.test(here.rows.CLASS)) break;
    seen.push(here.rows.CLASS);
    await click(page, 'CLASS', 1);
  }
  for (let t = 0; t < 40; t++) {
    const here = await read(page);
    if (wantType.test(here.rows.TYPE)) break;
    seen.push(here.rows.TYPE);
    await click(page, 'TYPE', 1);
  }
  for (let k = 0; k < 60; k++) {
    const now = await read(page);
    if (wantCar.test(now.rows.CAR)) return now;
    await click(page, 'CAR', 1);
  }
  console.log('  goTo failed, passed:', seen.join(' > '));
  return null;
}

const saveLevels = (page, level) => page.evaluate(async ([carId, lv]) => {
  const prof = window.__game.menu.profile, mod = await import('/src/menu/profile.ts');
  const car = await import('/src/carlevels.ts');
  const lvls = {};
  for (const stat of car.STAT_NAMES) lvls[stat] = lv;
  prof.levels = { ...(prof.levels || {}), [carId]: lvls };
  mod.saveProfile(prof);
}, [CAR, level]);

async function fresh(size, prep) {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  const boot = async () => {
    await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0&buildlist=1&racegrip=1`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 30000 });
    await page.waitForTimeout(1500);
  };
  await boot();
  if (prep) { await prep(page); await boot(); }
  return { page, context, errors, boot };
}

for (const size of [[844, 390], [390, 844]]) {
  const tag = `${size[0]}x${size[1]}`;
  console.log(`== ${tag}`);

  // (a) the road Ashtray, upgraded to the max on every stat
  {
    const { page, context, errors, boot } = await fresh(size, (pg) => pg.evaluate(() => {
      const prof = window.__game.menu.profile;
      prof.active = 'ashtray-j';
      localStorage.setItem('carsim.profile.v1', JSON.stringify({ ...prof, levels: {}, build: {} }));
    }));
    await openGarage(page);
    const before = await read(page);
    console.log('  (a) start', JSON.stringify(before));
    await saveLevels(page, 10);
    await openGarage(page, boot);
    const after = await read(page);
    console.log('  (a) maxed', JSON.stringify(after));
    check('(a) road name, not BTCC', /Vaxhaul Ashtray$/i.test(after.rows.CAR));
    check('(a) road class listing', /^ROAD$/i.test(after.rows.CLASS) && !/BTCC/i.test(after.rows.TYPE),
      after.rows.CLASS + ' / ' + after.rows.TYPE);
    check('(a) pick stays road, levels kept at 10', after.build === false
      && Object.values(after.levels).every((v) => v === 10));
    await shot(page, `${out}/a-road-maxed-${tag}.png`);
    // the race side reads the pick too
    const mates = await page.evaluate(async (carId) => {
      const cc = await import('/src/carclass.ts'), lv = await import('/src/carlevels.ts');
      const levels = Object.fromEntries(lv.STAT_NAMES.map((stat) => [stat, 10]));
      return { byLevels: cc.classMates(carId, levels), road: cc.classMates(carId, levels, false),
        build: cc.classMates(carId, levels, true) };
    }, CAR);
    console.log('  (a) classMates at max levels: by levels', mates.byLevels.length, 'road',
      mates.road.length, 'build', mates.build.length, JSON.stringify(mates.road));
    check('(a) page errors 0', errors.length === 0, errors.join('|'));
    await context.close();
  }

  // (b) the BTCC build, picked from its series page, then upgraded further; then switching
  {
    const { page, context, errors, boot } = await fresh(size, (pg) => pg.evaluate(async (carId) => {
      const cars = await import('/src/cars.ts');
      const row = cars.ROSTER.find((each) => each.id === carId);
      const fitted = cars.TYRES.find((tyre) => tyre.id !== 'pre-spun' && !/slick/.test(tyre.id)
        && cars.tyreFits(tyre, row)).id;
      const prof = window.__game.menu.profile;
      prof.active = carId;
      localStorage.setItem('carsim.profile.v1', JSON.stringify({ ...prof, levels: {}, build: {},
        tyres: { [carId]: fitted } }));
    }, CAR));
    const tyreBefore = await page.evaluate((carId) => window.__game.menu.profile.tyres[carId], CAR);
    const shopHas = await page.evaluate(async (carId) => {
      const cars = await import('/src/cars.ts');
      const row = cars.ROSTER.find((each) => each.id === carId);
      return cars.TYRES.filter((tyre) => /slick/.test(tyre.id) && cars.tyreFits(tyre, row))
        .map((tyre) => tyre.id);
    }, CAR);
    console.log('  (b) fitted tyre before', tyreBefore, '; series tyres the shop offers',
      shopHas);
    await openGarage(page);
    const pickedBtcc = await goTo(page, /TOURING/i, /BTCC/i, /Ashtray/i);
    console.log('  (b) picked', JSON.stringify(pickedBtcc));
    check('(b) picked build named BTCC', !!pickedBtcc && /BTCC/i.test(pickedBtcc.rows.CAR));
    check('(b) pick saved build, race levels', pickedBtcc.build === true && !!pickedBtcc.levels,
      JSON.stringify(pickedBtcc.levels));
    const tyreAfter = async () => page.evaluate((carId) => window.__game.menu.profile.tyres[carId], CAR);
    check('(b) tyre unchanged after picking the build', (await tyreAfter()) === tyreBefore,
      String(await tyreAfter()));
    await saveLevels(page, 10);
    await openGarage(page, boot);
    const after = await read(page);
    console.log('  (b) upgraded further', JSON.stringify(after));
    check('(b) still the BTCC build', /BTCC/i.test(after.rows.CAR) && after.build === true,
      after.rows.CLASS + ' / ' + after.rows.TYPE);
    await shot(page, `${out}/b-build-upgraded-${tag}.png`);
    // switching to the road car sets its levels back
    const road = await goTo(page, /^ROAD$/i, /HATCH 1\.5/i, /Ashtray$/i);
    console.log('  (b) switched to road', JSON.stringify(road));
    check('(b) road pick: road name, levels back to stock', !!road && road.build === false
      && road.levels === null, JSON.stringify(road && road.levels));
    check('(b) tyre unchanged after the road pick', (await tyreAfter()) === tyreBefore);
    // and back to the build
    const back = await goTo(page, /TOURING/i, /BTCC/i, /Ashtray/i);
    console.log('  (b) back to build', JSON.stringify(back));
    check('(b) tyre unchanged after the build again', (await tyreAfter()) === tyreBefore);
    check('(b) build pick: race levels', !!back && back.build === true && !!back.levels,
      JSON.stringify(back && back.levels));
    check('(b) page errors 0', errors.length === 0, errors.join('|'));
    await context.close();
  }

  // (c) an old save: race levels, no pick -> the build, as before
  {
    const { page, context, errors } = await fresh(size, async (pg) => {
      await pg.evaluate(async (carId) => {
        const lv = await import('/src/carlevels.ts');
        const prof = window.__game.menu.profile;
        prof.active = carId;
        const levels = lv.rallyLevels(carId);
        const saved = { ...prof, levels: { [carId]: levels } };
        delete saved.build;
        localStorage.setItem('carsim.profile.v1', JSON.stringify(saved));
      }, CAR);
    });
    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('carsim.profile.v1')).build);
    check('(c) old save has no pick', stored === undefined, JSON.stringify(stored));
    await openGarage(page);
    const s = await read(page);
    console.log('  (c) loaded', JSON.stringify(s));
    check('(c) loads as the BTCC build', /BTCC/i.test(s.rows.CAR) && s.build === true);
    const kept = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('carsim.profile.v1')).build);
    check('(c) answer stored', !!kept && kept['ashtray-j'] === true, JSON.stringify(kept));
    await shot(page, `${out}/c-oldsave-${tag}.png`);
    check('(c) page errors 0', errors.length === 0, errors.join('|'));
    await context.close();
  }
}
await browser.close();
server.stop();
console.log(failed ? `FAILED ${failed}` : 'ALL PASS');
process.exit(failed ? 1 : 0);
