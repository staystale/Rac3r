// _tc4mission.mjs - round 4, in the real game with the examiner on: (1) a restart brings the mission's start card
// again; (2) mission 4 (PARKING, tc3) walked step by step: what the examiner's box says at each place and
// after each park; (3) mission 5: the hold and the move-off after the hill stop and the parallel park.
// The car is put on the spot (the game's own judges read it); nothing is faked in the judges.
//   RAC3R_QUERY="&tcmissions2=1&tcexaminer=1&rules=1" node tools/scratch/_tc4mission.mjs
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(err.message.slice(0, 150)));
await page.goto(`${srv.url}/?pc=1&guide=0&menu=0&tcmap=1&level=testcentre${extraQuery()}`);
await page.waitForFunction('window.__game', null, { timeout: 60000 });
await page.mouse.click(195, 420);
await page.waitForTimeout(3000);
const lines = await page.evaluate(async () => {
  const E = await import('/src/missions/engine.ts');
  const S = await import('/src/game/state.ts');
  const game = window.__game, car = game.car, log = [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const inp = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
  game.input.update = () => ({ ...inp });
  const put = (x, y, h, kmh = 0) => { car.x = x; car.y = y; car.heading = h; car.vx = Math.cos(h) * kmh / 3.6; car.vy = Math.sin(h) * kmh / 3.6; car.yawRate = 0; };
  const say = () => { const p = E.missionProgress(); return `step ${p && p.step} ${E.missionRunning() ? '' : '(ENDED) '}| ${E.examinerLine()}`; };
  const closeCards = async () => { for (let i = 0; i < 12 && S.shared.guide.active; i++) { S.shared.guide.close ? S.shared.guide.close() : S.shared.guide.next && S.shared.guide.next(); await wait(200); } };
  // (1) restart cards
  S.shared.settings.rules = '1';
  E.setMission('tc6'); game.restart(); await wait(2500);
  log.push(`first start: rulesPending ${S.shared.rulesPending} guide.active ${S.shared.guide.active}`);
  game.restart(); await wait(2500);
  log.push(`restart: rulesPending ${S.shared.rulesPending} guide.active ${S.shared.guide.active} deck ${S.shared.guide.kind}`);
  await closeCards();
  S.shared.settings.rules = '0';   // (the hint cards would stop the game under the walk)
  // (2) mission 4
  E.setMission('tc3'); game.restart(); await wait(2500); await closeCards();
  const at = async (label, x, y, h, ms = 700) => { put(x, y, h); await wait(ms); log.push(`${label.padEnd(34)} ${say()}`); };
  await at('start (car park A entrance)', -146, -40.55, 0);
  await at('near the bay, moving past', -118, -40.55, 0);
  put(-112.2, -46.95 + 1.5, -Math.PI / 2 + 0.25, 0); await wait(900);
  log.push(`in the bay, 14 deg crooked        ${say()}`);
  put(-112.2 + 0.9, -46.95, -Math.PI / 2, 0); await wait(900);
  log.push(`in the bay, 0.9 m off to the side  ${say()}`);
  put(-112.2, -46.95, -Math.PI / 2, 0); await wait(600); log.push(`in the bay, square, still 0.6 s   ${say()}`);
  await wait(900); log.push(`  ... 1.5 s later                  ${say()}`);
  await wait(3500); log.push(`  ... 5 s later (WELL PARKED over) ${say()}`);
  await at('aisle going west', -135, -40.55, Math.PI);
  await at('service road going south', -150, -20, Math.PI / 2);
  await at('past the T, going east', -120, 0, 0);
  await at('on the cross road', -40, 0, 0);
  await at('on the spine going north', 0, -70, -Math.PI / 2);
  await at('car park B entrance road', 20, -133.5, 0);
  await at('near the reverse bay', 48, -128, 0);
  put(50.8, -139.55, Math.PI / 2, -1); await wait(500); put(50.8, -139.55, Math.PI / 2, 0); await wait(1800);
  log.push(`reversed into the bay, still       ${say()}`);
  await wait(1500); log.push(`  ... 3 s later                    ${say()}`);
  await at('leaving the bay, on the road', 24, -133.5, Math.PI, 300);
  await wait(1200); log.push(`in the finish box, still           ${say()} mission ${E.missionRunning() ? 'running' : 'ended'}`);
  // (3) mission 5: hold and move off
  E.missionById('tc5').rules.minors = 99;   // (the walk teleports: no signals, so the minors must not end it)
  E.setMission('tc5'); game.restart(); await wait(2500); await closeCards();
  const gate = async (x, y, h) => { put(x - Math.cos(h) * 2.5, y - Math.sin(h) * 2.5, h, 5); await wait(120); put(x + Math.cos(h) * 2.5, y + Math.sin(h) * 2.5, h, 5); await wait(150); };
  const S0 = Math.PI / 2;
  for (const [x, y, h] of [[-150, -18, S0], [-120, 0, 0], [-60, 0, 0], [-23, 0, 0], [23, 0, 0]]) await gate(x, y, h);
  log.push(`at the hill, before the box        ${say()}`);
  inp.handbrake = 1;   // (on the 8 % slope a car left alone rolls back)
  put(57.5, -2, 0, 0); await wait(1300); log.push(`hill box, still 1.3 s              ${say()}`);
  await wait(1500); log.push(`  ... 2.8 s                        ${say()}`);
  await wait(1500); log.push(`  ... 4.3 s (hold over?)           ${say()}`);
  inp.handbrake = 0;
  put(66, -2, 0, 3); await wait(300); put(74, -2, 0, 3); await wait(500); log.push(`moved off 16 m                     ${say()}`);
  await wait(1200); { const sh = E.dueSheet(); log.push('   sheet: ' + (sh ? sh.headline + ' | ' + sh.lines.filter((l) => !l.ok || l.advisory).map((l) => l.label + ': ' + l.value).join('; ') : 'none yet')); }
  for (const [x, y, h] of [[180, 0, 0], [204, 30, S0], [188, 62, Math.PI]]) await gate(x, y, h);
  put(135, 66.4, Math.PI, 0); await wait(300);
  put(128.9, 66.4, Math.PI, -1.5); await wait(500); put(128.9, 66.4, Math.PI, 0); await wait(1500);
  log.push(`parallel bay, still 1.5 s          ${say()}`);
  await wait(2800); log.push(`  ... 4.3 s                        ${say()}`);
  put(124, 64, Math.PI, 3); await wait(300); put(118, 63.5, Math.PI, 3); await wait(500);
  log.push(`moved off 11 m                     ${say()}`);
  return log;
});
console.log(lines.join('\n'));
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close(); srv.stop(); process.exit(0);
