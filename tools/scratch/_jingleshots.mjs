// _jingleshots.mjs - the podium and table of a finish at a chosen place (the results rows are
// reordered after the race is ended), with ?jingleclear on: bright and normal frames of the
// player's plate. SHOTS dir; PLACES "1,8".
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const shots = process.env.SHOTS, places = (process.env.PLACES ?? '1,8').split(',').map(Number);
const server = await startServer(), browser = await launchBrowser();
const run = async (width, height, place) => {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
    isMobile: width < 500, hasTouch: true })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await gotoGame(page, `${server.url}/?touch=1&menu=1&guide=0&rules=0&finishplace=1&jingleclear=1`);
  await page.mouse.click(width / 2, height / 2);
  await page.waitForTimeout(1500);
  const info = await page.evaluate(async (want) => {
    const game = window.__game, wait = (ms) => new Promise((done) => setTimeout(done, ms));
    game.launch('stock-car', 'hatch-rwd', { ai: 8, laps: 1 });
    for (let i = 0; i < 80 && !(game.flow && game.mode === 'session'); i++) await wait(250);
    await wait(3000);
    for (let i = 0; i < 160 && game.raceHeld; i++) await wait(250);
    await wait(1500);
    game.flow.flags.push(game.flow.t);
    await wait(100);
    game.flow.end();
    const rows = game.flow.results, me = rows.find((row) => row.player);
    rows.splice(rows.indexOf(me), 1);
    rows.splice(want - 1, 0, me);
    rows.forEach((row, i) => { row.pos = i + 1; });
    game.flow.myPlace = want;
    game.flowDoneAt = performance.now();
    window.__mark = performance.now();
    return { rows: rows.length };
  }, place);
  const tag = `p${place}-${width}x${height}`;
  // the podium (cheer still playing), then the table: the jingle and the pulse start with it
  await page.waitForSelector('#menu .res .me', { timeout: 20000 });
  const real = await page.waitForSelector('#menu .res .me.beat', { timeout: 1000 }).then(() => true, () => false);
  if (real) await page.screenshot({ path: `${shots}/${tag}-table-bright-real.png` });
  await page.waitForTimeout(3300);
  await page.evaluate(() => { for (const el of document.querySelectorAll('#menu .res .me')) el.classList.add('beat'); });
  await page.screenshot({ path: `${shots}/${tag}-table-bright.png` });
  await page.evaluate(() => { for (const el of document.querySelectorAll('#menu .res .me')) el.classList.remove('beat'); });
  await page.screenshot({ path: `${shots}/${tag}-table-normal.png` });
  const real2 = real;
  console.log(tag, 'rows', info.rows, 'sawBeat', real2, 'errors', errors.join('|') || 'none');
  await page.context().close();
};
try {
  for (const place of places) for (const [width, height] of [[844, 390], [390, 844]]) await run(width, height, place);
} finally { await browser.close(); server.stop(); }
