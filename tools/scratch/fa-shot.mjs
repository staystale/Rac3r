// fa-shot.mjs (worker FA, ?tyres2): the tyre shop with the new tyres and RELIABILITY, and the
// garage's stats panel, at 844x390 (and a text-overlap check at 844x390 and 390x844). Pictures
// print as base64 lines "PNG <name> <data>" (the job runs on the second PC; the caller decodes).
//   CHECK_PORT=8097 node tools/scratch/fa-shot.mjs [car] [tyre name]
import { startServer, launchBrowser } from '../lib/browser.mjs';
const carId = process.argv[2] || 'rally-4x4', tyreName = process.argv[3] || 'Mud Claw';
const server = await startServer();
process.on('exit', server.stop);
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
/** Pairs of visible text boxes in the menu that overlap without one holding the other. */
const overlaps = () => {
  const boxes = [];
  for (const node of document.querySelectorAll('#menu *')) {
    const own = [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim());
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    if (!own || rect.width < 2 || rect.height < 2 || style.visibility === 'hidden'
      || style.display === 'none') continue;
    boxes.push({ node, rect, text: node.textContent.trim().slice(0, 24) });
  }
  const out = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (a.node.contains(b.node) || b.node.contains(a.node)) continue;
    const w = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
    const h = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
    if (w > 3 && h > 3) out.push(`${a.text} | ${b.text} (${w.toFixed(0)}x${h.toFixed(0)})`);
  }
  return out;
};
for (const [width, height] of [[844, 390], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
    isMobile: true, hasTouch: true });
  await context.addInitScript((id) => localStorage.setItem('carsim.profile.v1',
    JSON.stringify({ active: id })), carId);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&tyres2=1`);
  await page.waitForSelector('#menu button', { timeout: 30000 });
  await page.waitForTimeout(800);
  const tap = async (text) => {
    await page.locator('#menu button', { hasText: text }).first().click();
    await page.waitForTimeout(600);
  };
  const shot = async (name) => {
    const data = await page.screenshot({ type: 'png' });
    console.log(`PNG ${name}-${width}x${height} ${data.toString('base64')}`);
  };
  const seeRow = async (text) => {
    await page.locator('#menu', { hasText: text }).locator('text=' + text).first()
      .scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  };
  for (const step of ['TEST MODE', 'OVALS', 'Naffcar', 'GARAGE', 'TYRES']) await tap(step);
  await page.locator('#menu button', { hasText: tyreName }).first().scrollIntoViewIfNeeded();
  await tap(tyreName);
  // the list with the new brands, then the chosen tyre's stats with RELIABILITY in view
  await shot('shoplist');
  await seeRow('RELIABILITY');
  await shot('shop');
  console.log(`${width}x${height} shop overlaps: ${(await page.evaluate(overlaps)).join(' ; ') || 'none'}`);
  console.log(await page.evaluate(() => document.querySelector('#menu').innerText.split('\n')
    .filter((line) => /RELIABILITY|WEARS|PRICE|HEATS/.test(line)).join(' | ')));
  await tap('TRY');
  await seeRow('RELIABILITY');
  await shot('stats');
  console.log(`${width}x${height} stats overlaps: ${(await page.evaluate(overlaps)).join(' ; ') || 'none'}`);
  console.log(await page.evaluate(() => document.querySelector('#menu').innerText.split('\n')
    .filter((line) => /RELIABILITY|FITTED/.test(line)).join(' | ')));
  console.log(`${width}x${height} page errors: ${errors.join(' | ') || 'none'}`);
  bad += errors.length;
  await context.close();
}
await browser.close();
server.stop();
process.exit(bad ? 1 : 0);
