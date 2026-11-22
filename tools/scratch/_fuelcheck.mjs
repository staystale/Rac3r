// _fuelcheck.mjs - ?fuel in the real game (deterministic, the browser): a GT (the Porch 911 GT3 Arr)
// VS AI at Le Manky with PIT STOPS on, a race long enough to need refuelling. (1) THE FILL - your
// fuel at the start against the tank, whether the race needs refuelling, the gauge; (2) THE USE -
// one lap on the demo driver: litres used against the class's rate x the lap's real km; (3) RUN
// DRY - the tank set to 0.3 L: the speed a few seconds on with the throttle flat, then a RESET: the
// splash and the penalty; (4) THE STOP - the REFUEL row's condition, TO THE END's and FULL's litres
// and the hold (the menu's photos: tools/scratch/_pitboxshots.mjs lemans porch-gt3r 9).
// node tools/scratch/_fuelcheck.mjs [level] [laps] [ai] [car]
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, installDriver } from '../lib/determinism.mjs';

const [level = 'lemans', lapsArg = '9', aiArg = '2', carId = 'porch-gt3r'] = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, level,
    errors, '&pitstops=1&fuel=1&menu=1' + extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10); });
  await page.evaluate(launchLevel, [level, { car: carId, ai: +aiArg, laps: +lapsArg, pits: true }]);
  await page.evaluate(() => window.__rt.step(60 * 8));
  const fuel = () => page.evaluate(async () => {
    const mod = await import('/src/game/fuel.ts'), car = window.__game.car;
    return { litres: car.fuelL, tank: mod.rateOf(car).tankL, lPerKm: mod.rateOf(car).lPerKm,
      needs: mod.needsRefuel(car), gauge: window.__game.fuelGauge && { ...window.__game.fuelGauge },
      pen: car._fuelPen || 0, mass: car.mods.mass };
  });
  const start = await fuel();
  console.log(`${level}, ${carId}, ${lapsArg} laps: start ${start.litres?.toFixed(1)} L of a`
    + ` ${start.tank} L tank (${start.lPerKm} L/km); needs refuelling ${start.needs}; gauge`
    + ` ${JSON.stringify(start.gauge)}; mass x${start.mass.toFixed(3)}`);
  // (2) one lap on the demo driver
  await page.evaluate(installDriver);
  const lap = await page.evaluate(async () => {
    const game = window.__game, sub = game.level.subtrack;
    const share = game.level.realShare || 1, from = game.car.fuelL, p0 = game.car._prog || 0;
    for (let i = 0; i < 400 && (game.car._prog || 0) - p0 < sub.totalDist; i++) window.__rt.step(60);
    return { used: from - game.car.fuelL, km: ((game.car._prog || 0) - p0) / share / 1000,
      lapKm: sub.totalDist / share / 1000 };
  });
  console.log(`  a lap (${lap.lapKm.toFixed(2)} real km): used ${lap.used.toFixed(2)} L over`
    + ` ${lap.km.toFixed(2)} km = ${(lap.used / lap.km).toFixed(2)} L/km (rate ${start.lPerKm})`);
  // (3) run dry, then a reset
  const dry = await page.evaluate(() => {
    const game = window.__game, keep = game.input.update;
    game.car.fuelL = 0.3;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    const out = [];
    for (let s = 0; s < 6; s++) {
      window.__rt.step(60);
      out.push(Math.round(Math.hypot(game.car.vx, game.car.vy) * 3.6));
    }
    game.input.update = keep;
    const before = game.car.fuelL;
    game.reset();
    return { kmh: out, before, after: game.car.fuelL, pen: game.car._fuelPen || 0 };
  });
  console.log(`  run dry (0.3 L, throttle flat): km/h each s ${dry.kmh.join(', ')}; reset: `
    + `${dry.before.toFixed(2)} -> ${dry.after.toFixed(2)} L, penalty ${dry.pen} s`);
  // (4) the stop: the REFUEL row's condition and TO THE END's litres and time (the menu itself:
  // tools/scratch/_pitboxshots.mjs - this page has no menu)
  const stop = await page.evaluate(async () => {
    const fuelMod = await import('/src/game/fuel.ts'), pitMod = await import('/src/game/pitstop.ts');
    const car = window.__game.car, view = pitMod.pitView();
    const litres = fuelMod.refuelLitres(car, 'end');
    return { row: view.fuel, litres, hold: pitMod.workTime({ tyre: null, repair: false,
      fuel: 'end' }, view.damage), full: fuelMod.refuelLitres(car, 'full') };
  });
  console.log(`  the stop: REFUEL row ${stop.row == null ? 'hidden' : 'shown, fuel '
    + Math.round(stop.row * 100) + '%'}; TO THE END +${stop.litres.toFixed(1)} L, FULL +`
    + `${stop.full.toFixed(1)} L; the hold with TO THE END alone ${stop.hold.toFixed(1)} s`);
  console.log(`  page errors: ${errors.length ? errors.slice(0, 3).join(' | ') : 'none'}`);
} finally {
  await browser.close();
  server.stop();
}
