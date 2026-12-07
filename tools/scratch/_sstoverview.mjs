// _sstoverview.mjs - a level's whole-map overview (the menu thumbnail painter) to tools/scratch/out/sst/<level>-overview.png
//   CHECK_PORT=8095 node tools/scratch/_sstoverview.mjs <level> [extra query]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const level = process.argv[2], extra = process.argv[3] || '';
mkdirSync('tools/scratch/out/sst', { recursive: true });
const srv = await startServer(); const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 960, height: 676 } })).newPage();
  await page.goto(`${srv.url}/?pc=1&guide=0&menu=0&level=${level}${extra}`);
  await page.waitForFunction(() => window.__game && window.__game.level, null, { timeout: 60000 });
  const url = await page.evaluate(() => { window.__game.selectLevel(window.__game.level.id); return window.__game.renderer.thumbnail(960).toDataURL(); });
  writeFileSync(`tools/scratch/out/sst/${level}-overview.png`, Buffer.from(url.split(',')[1], 'base64'));
} finally { await browser.close(); srv.stop(); }
