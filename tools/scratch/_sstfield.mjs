// _sstfield.mjs - who the AI field is when you race a Super truck on an SST track (?sst1 ?sst2): launch it and list the AI cars' ids
//   CHECK_PORT=8095 node tools/scratch/_sstfield.mjs [level]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const level = process.argv[2] || 'sst-wobbly';
const srv = await startServer(); const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&sst=1&sst1=1&sst2=1&seed=1&level=${level}&car=stadyum-sst1`);
  await page.waitForFunction(() => window.__game && window.__game.car, null, { timeout: 60000 });
  await page.evaluate((id) => window.__game.launch(id, 'stadyum-sst1', { ai: 7, laps: 3, diff: 3, aiCars: 'class' }), level);
  await page.waitForTimeout(1500);
  const ids = await page.evaluate(() => window.__game.ai.map((entry) => String(entry.car.spec.id).split('#')[0]));
  const counts = {};
  for (const id of ids) counts[id] = (counts[id] || 0) + 1;
  console.log(level, 'you: stadyum-sst1; AI field:', JSON.stringify(counts));
} finally { await browser.close(); srv.stop(); }
