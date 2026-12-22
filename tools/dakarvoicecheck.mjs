// dakarvoicecheck.mjs - THE DAKAR VOICE ON A STAGE, DRIVEN (?dakarvoice=1): the demo driver takes
// rally-4x4 along a Dakar stage on the fake clock (nothing drawn, as codrivercheck.mjs), and every
// phrase the voice says is listed: when, which idea, the words, why (the trigger), how far off the
// route the car was and its speed. Checks that no two phrases overlap and that none repeats inside
// its idea's cooldown.
//   STAGE=dakar-1 TIMING=NORMAL FRAMES=30000 node tools/dakarvoicecheck.mjs
// SCENE=1 also stages what the demo driver does not do: at 50 s the car is put 120 m off the route,
// at 65 s back where it was (off course, then the praise), at 100 s the car is put across the gate
// after the next owed one in one step (that gate is missed).
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';
import { openPage, installDriver } from './lib/determinism.mjs';

const STAGE = process.env.STAGE || 'dakar-1', TIMING = process.env.TIMING || 'NORMAL';
const FRAMES = Number(process.env.FRAMES || 30000), CHUNK = 30, SCENE = process.env.SCENE === '1';
// the cooldowns of game/dakarvoice.ts by the phrase's idea group (off* share 'off')
const COOL = { gate: 40, offleft: 20, offright: 20, offcourse: 20, missed: 15, dunes: 60, rocks: 60,
  damage: 60, praise: 120 };
const phrases = JSON.parse(fs.readFileSync('assets/codriver/dakar-voice/phrases.json', 'utf8')).phrases;
/**
 * Page side: the staged moments of SCENE=1 (the car is stopped at each, so the driver starts clean).
 * @param {number} frame 3000: 120 m off the route; 3900: back; 6000 and 6030: before and after
 * the gate after the next one owed (one step across it: the next one is missed)
 * @returns {Promise<void>} when done
 */
async function staged(frame) {
  const game = window.__game, car = game.car, gates = game.level.dakar.gates;
  if (frame === 3000) window.__home = { x: car.x, y: car.y };
  if (frame === 3000) {
    car.x += -Math.sin(car.heading) * 120;
    car.y += Math.cos(car.heading) * 120;
    return;
  }
  if (frame === 3900) {
    car.x = window.__home.x;
    car.y = window.__home.y;
  } else {
    const book = (await import('/src/game/gates.ts')).gateBook();
    const gate = gates[book.passed + book.missed + 1];
    const along = frame === 6000 ? -12 : 12;
    car.x = gate.x + Math.cos(gate.heading) * along;
    car.y = gate.y + Math.sin(gate.heading) * along;
    car.heading = gate.heading;
  }
  car.vx = 0;
  car.vy = 0;
}
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
try {
  const errors = [];
  const page = await openPage(browser, srv.url, STAGE, errors, '&dakarvoice=1&skip=world,ground,car', 1);
  await page.evaluate(async (timing) => (await import('/src/core/codriver.ts')).setCoDriverTiming(timing), TIMING);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((id) => window.__game.launch(id, 'rally-4x4', { ai: 0 }), STAGE);
  await page.waitForTimeout(4000);   // the clips come in on real timers
  await page.evaluate(installDriver);
  let state = '';
  for (let frame = 0; frame < FRAMES && state !== 'done'; frame += CHUNK) {
    if (SCENE && [3000, 3900, 6000, 6030].includes(frame)) await page.evaluate(staged, frame);
    state = await page.evaluate((chunk) => { window.__rt.step(chunk); return window.__game.stage.state; }, CHUNK);
    await page.waitForTimeout(2);
  }
  // a few more seconds after the finish, for its phrase
  await page.evaluate(() => window.__rt.step(600));
  const gates = await page.evaluate(async () => (await import('/src/game/gates.ts')).gateBook());
  const log = await page.evaluate(async () => (await import('/src/game/dakarvoice.ts')).DAKARVOICE_LOG);
  console.log(`stage ${STAGE}, timing ${TIMING}, state ${state}, ${log.length} phrases, gates ${JSON.stringify(gates)}, errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  console.log('   t s  what   idea       off m  km/h  clip s  text  [trigger]');
  let lastEnd = -Infinity;
  const lastBy = {};
  for (const row of log) {
    const dur = phrases.find((phrase) => phrase.text === row.text && phrase.idea === row.idea).durS;
    let flag = '';
    if (row.what === 'play') {
      if (row.atS < lastEnd - 0.01) { flag += ' OVERLAP'; bad++; }
      if (lastBy[row.idea] !== undefined && row.atS - lastBy[row.idea] < COOL[row.idea] - 0.05) { flag += ' REPEAT IN COOLDOWN'; bad++; }
      lastBy[row.idea] = row.atS;
      lastEnd = row.atS + dur;
    }
    console.log(`${row.atS.toFixed(1).padStart(7)}  ${row.what.padEnd(5)} ${row.idea.padEnd(10)} ${String(row.offM).padStart(5)}  ${(row.speedMs * 3.6).toFixed(0).padStart(4)}  ${dur.toFixed(1).padStart(5)}  ${row.text}  [${row.why}]${flag}`);
  }
  console.log(`phrases ${log.filter((row) => row.what === 'play').length}; problems ${bad}`);
  if (errors.length) bad += errors.length;
} finally {
  await browser.close();
  srv.stop();
}
process.exit(bad ? 1 : 0);
