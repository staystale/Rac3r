// cs-idle.mjs - an idle run of each Test Centre mission for N seconds: none may fail on time.
// CHECK_PORT=8194 node tools/scratch/cs-idle.mjs <seconds>
import { startServer, launchBrowser } from '../lib/browser.mjs';
const secs = Number(process.argv[2] || 400);
const srv = await startServer();
const browser = await launchBrowser();
const errors = [];
async function one(mission) {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  page.on('pageerror', (err) => errors.push(String(err).slice(0, 200)));
  await page.goto(srv.url + '/?pc=1&guide=0&rules=0&menu=1&tcmap=1&tcmissions=1&tclicence=1&tcpark=1&parkedsys=1&level=testcentre');
  await page.waitForFunction('window.__game', null, { timeout: 40000 });
  await page.mouse.click(400, 200);
  await page.waitForTimeout(1500);
  await page.evaluate((id) => {
    const root = document.querySelector('#menu'); root.className = 'gone'; root.innerHTML = '';
    window.__game.launch('testcentre', 'kiya-pickanto', { mission: id });
  }, mission);
  const t0 = Date.now();
  let text = '';
  while (Date.now() - t0 < secs * 1000 && !/PASSED|FAILED/.test(text)) {
    await page.waitForTimeout(1000);
    text = await page.evaluate(() => { const root = document.querySelector('#menu');
      return root && root.className !== 'gone' ? root.innerText.replace(/\s+/g, ' ').trim() : ''; });
  }
  const running = await page.evaluate(async () => (await import('/src/missions/engine.ts')).missionRunning());
  console.log(mission, 'after', Math.round((Date.now() - t0) / 1000), 's wall: running=', running, 'sheet=', text.slice(0, 120) || 'none');
  return running && !text;
}
const oks = await Promise.all((process.argv[3] || 'tc1,tc2,tc3,tc4').split(',').map(one));
console.log('errors', errors.length, errors.join('|'));
console.log(oks.every(Boolean) ? 'IDLE OK: none failed' : 'IDLE FAIL');
await browser.close(); await srv.close?.();
