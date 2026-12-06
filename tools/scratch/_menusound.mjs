// _menusound.mjs: the race behind the menu has sound. Fresh page (menu race), before any tap: no context; after one tap
// anywhere: context running, the engine and road voices alive, the race bus at MENU_RACE_LEVEL; launching a race: bus 1;
// back to the menu: bus back to MENU_RACE_LEVEL. CHECK_PORT=8099 node tools/scratch/_menusound.mjs
import { openSync, closeSync, writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const LOCK = 'C:/Users/Admin/Desktop/G/.browser-busy';
let fd = -1;
for (let t = 0; t < 3600 && fd < 0; t++) { try { fd = openSync(LOCK, 'wx'); } catch { await new Promise((r) => setTimeout(r, 1000)); } }
if (fd < 0) throw new Error('lock busy');
writeFileSync(LOCK, 'I'); closeSync(fd);
let srv, browser;
try {
  srv = await startServer();
  // NO autoplay flag: a real browser policy, so the first tap is what unlocks
  browser = await launchBrowser({});
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await gotoGame(page, `${srv.url}/?menu=1&guide=0&menuai=3`);
  await page.waitForTimeout(2500);
  const snap = (label) => page.evaluate((lab) => { const a = window.__game.audio; return { label: lab, mode: window.__game.mode, ctx: a.state, gains: a.groupGains, engine: !!a.newSound, roadVoices: !!a.roadLevels, sirens: a.sirensOn }; }, label);
  console.log(JSON.stringify(await snap('menu race, before any tap')));
  await page.mouse.click(30, 30);
  await page.waitForTimeout(2500);
  const afterTap = await snap('menu race, 2.5 s after the first tap');
  console.log(JSON.stringify(afterTap));
  await page.waitForTimeout(2000);
  console.log(JSON.stringify(await snap('menu race, 4.5 s after the tap')));
  await page.evaluate(() => window.__game.launch('test-track', 'hatch-rwd', { ai: 0 }));
  await page.waitForTimeout(3500);
  console.log(JSON.stringify(await snap('in a race (launched)')));
  await page.evaluate(async () => { const m = await import('/src/game/menuflow.ts'); m.enterMenu(); });
  await page.waitForTimeout(2500);
  console.log(JSON.stringify(await snap('back in the menu race')));
  console.log(errs.length ? 'ERRS ' + errs.join('|') : 'no page errors');
} finally { if (browser) await browser.close(); if (srv) srv.stop(); try { if (readFileSync(LOCK, 'utf8').trim() === 'I') unlinkSync(LOCK); } catch {} }
