// _fuelgaugeshots.mjs - ?fuelgauge (owner 11-29, option B): the FUEL gauge and the PIT STOP menu's
// FUEL at game zoom, 844x390 and 390x844, a GT VS AI at Le Manky with pit stops and fuel (a race that
// needs a stop), your car on ?autopilot: (1) the START (as filled), (2) MID-RACE (half of it), (3) LOW
// (a lap and a bit), (4) EMPTY (0.2 L), (5) the MENU in your box at LOW, (6) REFILLED (TO THE END's
// litres put in, as the stop does). Each prints the litres, the gauge's share, the tank's share
// (the old reading) and the laps left. Run with and without RAC3R_QUERY=fuelgauge=1.
// node tools/scratch/_fuelgaugeshots.mjs [tag] [level] [car] [laps]   (photos tools/scratch/_fuelgauge-<tag>-<n>-<w>.png)
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const [tag = 'on', level = 'lemans', carId = 'porch-gt3r', laps = '9'] = process.argv.slice(2);
const OUT = `tools/scratch/_fuelgauge-${tag}-`;
const server = await startServer();
const browser = await launchBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&guide=0&rules=0&menu=1&pitstops=1&fuel=1&fuelstart=1`
    + `&autopilot=1${extraQuery()}`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.evaluate(([lv, car, count]) => {
    window.__game.menu.hide();
    window.__game.launch(lv, car, { ai: 2, laps: count, pits: true });
  }, [level, carId, +laps]);
  await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld, null,
    { timeout: 60000 });
  await page.waitForTimeout(8000);
  const both = async (name) => {
    await page.screenshot({ path: `${OUT}${name}-844.png` });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}${name}-390.png` });
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(400);
  };
  const read = (name) => page.evaluate(async (label) => {
    const fuel = await import('/src/game/fuel.ts'), car = window.__game.car;
    const gauge = window.__game.fuelGauge, tank = fuel.rateOf(car).tankL;
    return `${label}: ${car.fuelL.toFixed(1)} L | gauge ${gauge ? Math.round(gauge.share * 100)
      + '%' : 'none'} | of the tank ${Math.round(car.fuelL / tank * 100)}% | laps ${gauge
      ? gauge.lapsLeft.toFixed(1) : '-'} | to the end ${gauge ? gauge.reachesEnd : '-'}`;
  }, name);
  const setFuel = (litres) => page.evaluate((amount) => { window.__game.car.fuelL = amount; },
    litres);
  const start = await page.evaluate(() => window.__game.car.fuelL);
  const perLap = await page.evaluate(async () => {
    const fuel = await import('/src/game/fuel.ts'), car = window.__game.car;
    return fuel.fuelView(car).laps > 0 ? car.fuelL / fuel.fuelView(car).laps : 0;
  });
  console.log(await read('1 start'));
  await both('1-start');
  await setFuel(start / 2);
  await page.waitForTimeout(600);
  console.log(await read('2 mid-race'));
  await both('2-mid');
  await setFuel(perLap * 1.2);
  await page.waitForTimeout(600);
  console.log(await read('3 low'));
  await both('3-low');
  await setFuel(0.2);
  await page.waitForTimeout(600);
  console.log(await read('4 empty'));
  await both('4-empty');
  // (5) in your box at LOW: the PIT STOP menu and its FUEL
  await setFuel(perLap * 1.2);
  const box = await page.evaluate(async () => {
    const { myBox } = await import('/src/game/pitstop.ts');
    const spot = myBox();
    return { x: spot.x, y: spot.y, heading: spot.heading };
  });
  await page.evaluate((one) => {
    const car = window.__game.car;
    Object.assign(car, { x: one.x, y: one.y, heading: one.heading, vx: 0, vy: 0, yawRate: 0 });
    car._p = null;
  }, box);
  await page.waitForTimeout(1200);
  const menuFuel = await page.evaluate(() => [...document.querySelectorAll('#menu .sub')]
    .map((el) => el.textContent).filter((text) => /FUEL/.test(text)).join(' ') || 'no FUEL row');
  console.log(`5 menu: ${menuFuel}`);
  await both('5-menu');
  // (6) TO THE END's litres put in (what the stop does), back out racing
  await page.evaluate(async () => {
    const fuel = await import('/src/game/fuel.ts'), car = window.__game.car;
    fuel.addFuel(car, fuel.refuelLitres(car, 'end'));
    window.__game.menu.hide();
  });
  await page.waitForTimeout(600);
  console.log(await read('6 refilled'));
  await both('6-refilled');
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'errors none');
} finally {
  await browser.close();
  server.stop();
}
