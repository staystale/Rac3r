// _n72time.mjs - what one write of a running race costs on a big save (?midrace): the owner's save
// code loaded in the real game, cars added up to 80, then a Story run begun and its record written
// 20 times (each with a changed bill, so each writes), at CPU x1 and x4. The longest and the median
// write, ms, and the save's size. SAVE=file CHECK_PORT=8191 node tools/scratch/_n72time.mjs
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const sets = JSON.parse(readFileSync(new URL('../lib/linkflags.json', import.meta.url), 'utf8'));
const params = [...sets.normal, 'midrace'].map((name) => name + '=1').join('&');
const code = readFileSync(process.env.SAVE, 'utf8').trim();
const server = await startServer(), browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 440, height: 746 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 2 });
await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
const cdp = await page.context().newCDPSession(page);
const tap = (words) => page.evaluate((text) => {
  const hit = [...document.querySelectorAll('button')].find((each) => each.offsetParent
    && each.innerText.toUpperCase().trim().startsWith(text));
  if (hit) hit.click();
  return !!hit;
}, words);
await page.goto(server.url + '/?' + params + '&menu=1&noaudio=1&bundle=0', { timeout: 120000 });
await page.locator('button.tapbtn').first().click({ timeout: 90000, force: true })
  .catch(() => undefined);
await page.waitForTimeout(6000);
for (const step of ['STORY', 'PASTE A SAVE CODE', 'CODE', 'LOAD']) {
  if (step === 'CODE') await page.locator('textarea:visible').first().fill(code);
  else await tap(step);
  await page.waitForTimeout(2500);
}
await page.waitForTimeout(12000);
for (const rate of [1, 4]) {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  const out = await page.evaluate(async () => {
    const { storyStore } = await import('/src/story/store.ts');
    const Run = await import('/src/story/storyrun.ts');
    const { ROSTER } = await import('/src/cars.ts');
    const { stockLevels } = await import('/src/carlevels.ts');
    const save = storyStore().save;
    const models = ROSTER.map((row) => row.id).filter((id) => !id.includes('#') && stockLevels(id));
    let at = 0;
    while (save.owned.length < 80) {
      const carId = models[(at * 7) % models.length];
      save.owned.push({ id: 'w' + at, carId, condition: 'good', levels: stockLevels(carId) });
      at++;
    }
    delete save.pending;
    const car = save.owned[0];
    const version = { isFirst: false, key: 7, expires: 0, name: 'THE MILK RUN', mood: '',
      finishCode: 'km5', km: 5, road: 'motorway', scenery: 'countryside', traffic: 0.4,
      litter: 0.5, isNight: false, hour: 11, style: '', pay: 400, rep: 5 };
    Run.beginStoryRun({ carUid: car.id, version }, { levelId: 'highway', carId: car.carId,
      opts: {} });
    const damage = { engPowerK: 0.9, dmg: [0.1, 0.1, 0.1, 0.1], partsOff: 1 };
    const took = [];
    for (let tick = 0; tick < 20; tick++) {
      damage.engPowerK -= 0.03;
      Run.keepRunningRace(damage);
      const began = performance.now();
      Run.flushRunningRace();
      took.push(performance.now() - began);
    }
    const size = JSON.stringify(storyStore().save).length;
    Run.endStoryRun();
    took.sort((one, two) => one - two);
    return { cars: save.owned.length, bytes: size, median: took[10].toFixed(2),
      longest: took[19].toFixed(2), first: took[0].toFixed(2) };
  });
  console.log('CPU x' + rate, JSON.stringify(out));
}
await browser.close();
server.stop();
process.exit(0);
