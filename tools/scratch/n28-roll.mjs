// n28-roll.mjs - A CAR ROLLED IN THE GAME (?rolledit): from the menu into an ARDS lap and an advanced
// lesson; the car is thrown over at speed (roll.ts startRoll, the game's own roll from there), until it
// has once landed on its wheels and once on its side or roof. Printed: what the run did, the sheet and
// the voice; the sheet at 390x660 comes as base64 lines "PIC name data".
//   node tools/scratch/n28-roll.mjs      (SETS=ards,adv3,tc2  ROLL=0: with the switches off)
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { LINK_NAMES } from './n28-link.mjs';
const isOn = process.env.ROLL !== '0';
const NAMES = [...new Set([...LINK_NAMES, 'advlessons2', ...(isOn ? ['rolledit', 'lessontips'] : [])])];
const LINK = NAMES.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&rules=1' + extraQuery();
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
const server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
const save = { v: 1, diff: 'game', money: 2000, rep: 130, licences: ['driving'], tried: true, started: true,
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3, suspension: 3,
    drivetrain: 3, quality: 8 } }], done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc6', 'tc5', 'hw-first'],
  market: { seed: 4242, bought: [], saved: [] } };
let errors = 0;

async function install() {
  const eng = await import('/src/missions/engine.ts'), sfx = await import('/src/audiosfx.ts');
  const log = window.__log = []; let shown = null, seen = performance.now();
  setInterval(() => {
    const line = eng.examinerLine();
    if (line && line !== shown) log.push('BOX ' + line);
    shown = line;
    for (const one of sfx.SFX_LOG) if (one.at > seen) {
      seen = one.at;
      if (one.event.startsWith('instructor-')) log.push('VOICE ' + one.event.slice(11));
    }
  }, 50);
}

async function run(name, launch) {
  console.log('=== ' + name + (isOn ? '' : ' (switches off)'));
  const context = await browser.newContext({ viewport: { width: 390, height: 660 }, isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, save);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors++; console.log('PAGE ERROR', String(err.stack || err).slice(0, 300)); });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000, polling: 200 });
  await page.waitForTimeout(3000);
  const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 420));
  const tap = async (words, wait = 1300) => {
    const button = page.locator('#menu button:visible', { hasText: words }).first();
    try { await button.waitFor({ timeout: 90000 }); } catch { throw new Error('no ' + words + ' in: ' + await text()); }
    await page.waitForTimeout(700);
    await button.dispatchEvent('click');
    await page.waitForTimeout(wait);
  };
  const pic = async (tag) => console.log('PIC ' + name + '-' + tag + ' '
    + (await page.screenshot({ type: 'png', timeout: 200000 })).toString('base64'));
  const guide = () => page.evaluate(async () => {
    const { guide: deck } = (await import('/src/game/state.ts')).shared, next = deck.last && deck.last.nextB;
    return { isUp: !!deck.active, next: next ? { x: next.x + next.w / 2, y: next.y + next.h / 2 } : null };
  });
  const cards = async (maxS) => {
    const from = Date.now(); let taps = 0;
    while (Date.now() - from < maxS * 1000) {
      const now = await guide();
      if (now.isUp && now.next) {
        await page.waitForTimeout(900);
        if (!taps) await pic('card');
        await page.touchscreen.tap(now.next.x, now.next.y); taps++;
      } else if (taps) { await page.waitForTimeout(700); if (!(await guide()).isUp) return; }
      await page.waitForTimeout(300);
    }
  };
  await tap(/^STORY$/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000, polling: 200 });
  await page.waitForTimeout(3500);
  await tap(/^EVENTS/); await tap(/^LICENCES/);
  await launch(tap, page);
  await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 300000, polling: 200 });
  await page.evaluate(install);
  await cards(40);
  await page.waitForTimeout(12000);   // (the opening words)
  console.log('  said at the start:', (await page.evaluate(() => window.__log.splice(0))).join(' | '));
  const spot = await page.evaluate(() => ({ x: window.__game.car.x, y: window.__game.car.y, heading: window.__game.car.heading }));
  const seen = new Set();
  for (let go = 1; go <= 30 && !(seen.has('wheels') && seen.has('over')); go++) {
    const before = await page.evaluate(async (from) => {
      const roll = await import('/src/roll.ts'), { car } = window.__game;
      // (sideways at 12 m/s from where the run began, and over it goes)
      Object.assign(car, { x: from.x, y: from.y, heading: from.heading, yawRate: 0,
        vx: -12 * Math.sin(from.heading), vy: 12 * Math.cos(from.heading) });
      roll.startRoll(car, 1, 12);
      return { hits: car.dmgHits || 0, rolls: car.dmgRolls || 0 };
    }, spot);
    const phases = [];
    let menu = '';
    for (let i = 0; i < 90; i++) {
      await page.waitForTimeout(100);
      const phase = await page.evaluate(() => window.__game.car.roll?.phase ?? 'wheels');
      if (phases.at(-1) !== phase) phases.push(phase);
      if (phase !== 'rolling' && i > 60) break;
    }
    const end = phases.at(-1);
    await page.waitForTimeout(2500);
    menu = await text();
    const isFailed = /RETRY/.test(menu);
    const after = await page.evaluate(() => ({ hits: window.__game.car.dmgHits || 0, rolls: window.__game.car.dmgRolls || 0 }));
    console.log(`  roll ${go}: ${phases.join(' > ')} | ground met ${after.rolls - before.rolls}, hits ${after.hits - before.hits} | ${isFailed ? 'FAILED: ' + menu : 'the run goes on'}`);
    const said = await page.evaluate(() => window.__log.splice(0));
    if (said.length) console.log('    said: ' + said.join(' | '));
    seen.add(end === 'wheels' || end === 'tipping' ? 'wheels' : 'over');
    if (isFailed) {
      await pic('sheet' + go);
      await page.waitForTimeout(3000);
      console.log('    then: ' + (await page.evaluate(() => window.__log.splice(0))).join(' | '));
      if (!isOn || (seen.has('wheels') && seen.has('over'))) break;
      await tap(/RETRY/); await cards(30); await page.waitForTimeout(3000);
    }
  }
  await context.close();
}
const sets = {
  ards: async (tap) => { await tap(/^ARDS/); await tap(/BRANDS SNATCH/, 900); await tap(/^START/, 500); },
  adv3: async (tap) => { await tap(/ADVANCED/); await tap(/DRIFT CONTROL/, 500); },
  tc2: async (tap) => { await tap(/DRIVING LICENCE/); await tap(/A LAP WITHOUT/, 500); },
};
for (const name of (process.env.SETS || 'ards,adv3,tc2').split(',')) {
  try { await run(name, sets[name]); } catch (err) { errors++; console.log(name, 'STOPPED:', String(err).slice(0, 600)); }
}
console.log('page errors:', errors);
await browser.close(); server.stop(); process.exit(0);
