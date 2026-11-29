// _overviewq.mjs - a level's whole-map overview (tools/overview.mjs's painter, the menu thumbnail)
// with the switches in RAC3R_QUERY, for several levels, to OUT/<level>-overview<TAG>.png.
// [LEVELS=a,b] [OUT=tools/scratch/_overview] [TAG=-on] [CHECK_PORT] [RAC3R_QUERY]
// node tools/scratch/_overviewq.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const LEVELS = (process.env.LEVELS || 'thruston').split(',');
const OUT = process.env.OUT || 'tools/scratch/_overview', TAG = process.env.TAG || '';
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const level of LEVELS) {
    const page = await (await browser.newContext({ viewport: { width: 960, height: 676 } })).newPage();
    await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&level=${level}${extraQuery()}`,
      'window.__game.renderer');
    await page.waitForTimeout(1500);
    const url = await page.evaluate(() => {
      window.__game.selectLevel(window.__game.level.id);
      return window.__game.renderer.thumbnail(960).toDataURL();
    });
    writeFileSync(`${OUT}/${level}-overview${TAG}.png`, Buffer.from(url.split(',')[1], 'base64'));
    console.log(`${level}: ${OUT}/${level}-overview${TAG}.png`);
    await page.close();
  }
} finally {
  await browser.close();
  server.stop();
}
