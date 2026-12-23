// _gm4seen.mjs - does the Test highway's TRAFFIC MIX / DRIVING choice reach the cars on the road?
// The owner's flow (?hwtraffic=1&trafficlife=1): TEST MODE, ENDLESS ROADS, a road, the pickers,
// LAUNCH; the player holds the throttle; every second the traffic is read - the vehicles and the
// drivers on your side of the road, counted once each over SECONDS s.
// GM4_MIX and GM4_DRIVING pick (a preset name, or none); GM4_SECONDS (default 60).
import { startServer, launchBrowser } from '../lib/browser.mjs';

const MIX = process.env.GM4_MIX || '', DRIVING = process.env.GM4_DRIVING || '';
const SECONDS = +(process.env.GM4_SECONDS || 60);
const MIX_LABEL = { '': "TODAY'S", Mvan: 'MORE VANS', Mrig: 'MORE LORRIES', Mbus: 'MORE BUSES',
  Mquick: 'MORE QUICK CARS' };
const DRIVING_LABEL = { '': "TODAY'S", Dslow: 'SLOW AND STEADY', Dfast: 'FAST',
  Dsudden: 'SUDDEN LANE CHANGES', Ddrift: 'DRIFTING', Dwobble: 'HESITANT' };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true,
    hasTouch: true });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&hwtraffic=1&trafficlife=1&loadscreen=0`
    + '&noaudio=1');
  await page.waitForSelector('#menu button', { timeout: 300000 });
  await page.waitForTimeout(1500);
  const tap = async (text) => {
    await page.locator('#menu button', { hasText: text }).first().click();
    await page.waitForTimeout(900);
  };
  await tap('TEST MODE'); await tap('ENDLESS ROADS');
  await page.locator('#menu button.card').first().click(); await page.waitForTimeout(1200);
  await page.locator('#menu button.card').first().click(); await page.waitForTimeout(1200);
  for (const [name, want, labels] of [['TRAFFIC MIX', MIX, MIX_LABEL],
    ['TRAFFIC DRIVING', DRIVING, DRIVING_LABEL]]) {
    for (let step = 0; step < 8; step++) {
      const text = await page.locator('#menu button', { hasText: name }).first().textContent();
      if (text.includes(': ' + labels[want])) break;
      await tap(name);
    }
  }
  console.log('setup: ' + (await page.locator('#menu button', { hasText: 'TRAFFIC ' })
    .allTextContents()).join(' | '));
  await tap('LAUNCH');
  await page.waitForFunction('window.__game.level && window.__game.level.endless', null,
    { timeout: 300000 });
  await page.waitForTimeout(3000);
  await page.keyboard.down('ArrowUp');
  const seen = await page.evaluate(async (seconds) => {
    const state = await import('/src/game/state.ts');
    const BUS = ['routemonster', 'skool-bus', 'adl-enviro400'];
    const ids = new Map(), out = { vehicles: {}, quirk: { drift: 0, wobble: 0 }, total: 0 };
    let next = 1;
    for (let tick = 0; tick < seconds; tick++) {
      const playerS = window.__game.level._hw.q.s;
      for (const slot of window.__game.traffic.list) {
        if (slot.parked || !slot.car || (slot.dir ?? 1) < 0 || slot.police) continue;
        const near = Math.abs(slot.s - playerS) <= 100;
        if (!ids.has(slot.car)) {
          ids.set(slot.car, next++);
          const vehicle = (slot.car.spec.id || '').split('#')[0];
          out.total++;
          if (near) out.near = (out.near ?? 0) + 1;
          out.vehicles[vehicle] = (out.vehicles[vehicle] ?? 0) + 1;
          if (BUS.includes(vehicle)) out.buses = (out.buses ?? 0) + 1;
        }
        if (slot.quirk && !slot.car._gm4) { slot.car._gm4 = 1; out.quirk[slot.quirk.kind]++; }
      }
      await new Promise((done) => setTimeout(done, 1000));
    }
    out.style = state.shared.trafficStyle;
    return out;
  }, SECONDS);
  await page.keyboard.up('ArrowUp');
  console.log(`MIX ${MIX || "TODAY'S"} DRIVING ${DRIVING || "TODAY'S"}: style ${seen.style}; cars on `
    + `the road over ${SECONDS} s: ${seen.total} on your side of the road (${seen.near ?? 0} came within 100 m); buses ${seen.buses ?? 0}; drifters `
    + `${seen.quirk.drift}; wobblers ${seen.quirk.wobble}`);
  console.log('vehicles: ' + JSON.stringify(seen.vehicles));
  console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
} catch (err) {
  console.log('FAIL script error: ' + err);
}
await browser.close();
server.close?.();
process.exit(0);
