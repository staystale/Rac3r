// n50-rivalevent.mjs - one real championship round through the Story menus with ?rivallooks: the
// grid and a picture from the race. node tools/scratch/n50-rivalevent.mjs (pictures: "PIC name ..")
import { extraQuery, launchBrowser, startServer } from '../lib/browser.mjs';
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'ards storypaint hwbonus homeclock worldweather stickers trackdressing frontrunners rivalmix2 '
  + 'moreevents repladder repgrid cars26 cars27 rivallooks').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&evlaps=2&menu=1' + extraQuery();
// ms a screen has been up before the first tap on it
const SETTLE_MS = 900;
const LEVELS = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const save = { v: 1, diff: 'game', money: 3000, rep: 130, licences: ['driving', 'ards'],
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: LEVELS }],
  done: ['tc5', 'hw-first'], tried: true, started: true,
  market: { seed: 4242, bought: [], saved: [] } };
const server = await startServer(), errors = [];
const browser = await launchBrowser({ args: ['--mute-audio', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await context.addInitScript((kept) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: kept }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
const page = await context.newPage();
page.on('pageerror', (error) => errors.push(error.message));
const words = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 500));
const shoot = async (name) => console.log('PIC ' + name + ' '
  + (await page.screenshot({ type: 'jpeg', quality: 88 })).toString('base64'));
const waitFor = (test, limit = 180000) => page.waitForFunction(test, null,
  { polling: 200, timeout: limit });

/** Taps a menu button once its screen has settled. */
async function tapButton(label) {
  const button = page.locator('#menu button:visible', { hasText: label }).first();
  await button.waitFor({ timeout: 60000 });
  await page.waitForTimeout(SETTLE_MS);
  await button.click({ timeout: 30000, noWaitAfter: true });
  console.log('tapped ' + label);
}

/** The AI driver takes the player's wheel. */
const takeWheel = () => page.evaluate(async () => {
  const g = window.__game, circuit = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const driver = circuit.createAIDriver(g.level, aiTraits(2, 0, 6, 99));
  g.input.update = (dt) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0,
    ...driver.drive(g.car, Math.max(dt, 1 / 120), { cars: g.ai.map((each) => each.car),
      hold: false }), reverse: 0, shiftUp: false, shiftDown: false });
});

try {
  await page.goto(server.url + '/?touch=1&guide=0&bundle=0' + LINK);
  await waitFor(() => window.__game && window.__game.menu);
  await tapButton(/^STORY$/);
  await waitFor(() => document.querySelector('.hmenu') || document.querySelector('.mstone'));
  await page.waitForTimeout(4000);
  for (let i = 0; i < 4 && await page.locator('#menu .mstone button').count(); i++) {
    await page.locator('#menu .mstone button').first().click();
    await page.waitForTimeout(SETTLE_MS);
  }
  await tapButton(/^EVENTS/);
  await tapButton(/CIRCUIT RACING/);
  await tapButton(/CHEAP HATCH CUP/);
  await shoot('event-card');
  await tapButton(/START ROUND 1/);
  await waitFor(() => window.__game.mode === 'session' && window.__game.ai.length > 5);
  await waitFor(() => !document.body.innerText.includes('LOADING'));
  await waitFor(() => !window.__game.renderer.flying);
  await page.waitForTimeout(700);
  await shoot('event-grid');
  console.log(await page.evaluate(() => window.__game.ai.map((each) => each.car.spec.id + ' '
    + each.car.spec.num + ' ' + each.car.driverName + ' ' + each.car.spec.stickers).join('\n')));
  await takeWheel();
  await waitFor(() => window.__game.ai.some((each) => Math.hypot(each.car.vx, each.car.vy) > 1));
  // (mid-race: once 15 s in, the moment most rivals are near the player)
  await page.waitForTimeout(15000);
  let most = 0;
  for (let i = 0; i < 40 && most < 4; i++) {
    most = await page.evaluate(() => window.__game.ai.filter(({ car }) => Math.hypot(car.x
      - window.__game.car.x, car.y - window.__game.car.y) < 14).length);
    if (most < 4 - Math.floor(i / 12)) await page.waitForTimeout(400);
    else break;
  }
  console.log('rivals near ' + most);
  await shoot('event-race');
} catch (error) {
  console.log('STUCK ' + error.message.split('\n')[0] + ' :: ' + await words());
  await shoot('event-stuck');
} finally {
  console.log('page errors ' + errors.length + ' ' + errors.slice(0, 3).join(' | '));
  await browser.close();
  server.stop();
}
