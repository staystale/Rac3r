// _goalshots.mjs - every goal card as the guide draws it, side by side, at a tall phone, a short one
// and a phone on its side. RAC3R_QUERY=... node tools/scratch/_goalshots.mjs  -> tools/scratch/goalshots/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./goalshots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
page.on('console', (msg) => /DOES NOT FIT/.test(msg.text()) && console.log(msg.text()));
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
await page.goto(`${server.url}/?menu=1&loadscreen=0${extraQuery()}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
for (const [name, width, height, per] of [['tall', 390, 844, 5], ['short', 390, 660, 5],
  ['wide', 844, 390, 2]]) {
  const url = await page.evaluate(async ([viewW, viewH, perRow]) => {
    const { createGuide } = await import('/src/guide.ts');
    const { GOAL_IDS } = await import('/src/missions/goalcards.ts');
    const { shared, game } = await import('/src/game/state.ts');
    for (const face of ['12px R3Title', '16px R3Small', '700 14px R3Head']) {
      await document.fonts.load(face, 'RAC3R 0123456789');
    }
    const sheet = document.createElement('canvas'), rows = Math.ceil(GOAL_IDS.length / perRow);
    sheet.width = viewW * perRow; sheet.height = viewH * rows;
    const paper = sheet.getContext('2d');
    GOAL_IDS.forEach((mission, at) => {
      const one = document.createElement('canvas');
      one.width = viewW; one.height = viewH;
      const ctx = one.getContext('2d');
      ctx.fillStyle = '#5c7a3c'; ctx.fillRect(0, 0, viewW, viewH);
      const guide = createGuide();
      guide.openRules(mission + (at % 2 ? 'goal' : ''));
      guide.draw(ctx, game, shared.hud.layout, viewW, viewH, 0.1, shared.renderer);
      const box = guide.last.box;
      if (box.y < 4 || box.y + box.h > viewH - 4) console.log('DOES NOT FIT', mission);
      paper.drawImage(one, (at % perRow) * viewW, Math.floor(at / perRow) * viewH);
      paper.strokeRect((at % perRow) * viewW, Math.floor(at / perRow) * viewH, viewW, viewH);
    });
    return sheet.toDataURL('image/png');
  }, [width, height, per]);
  const { writeFileSync } = await import('node:fs');
  writeFileSync(`${OUT}${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
  console.log('sheet', name);
}
await browser.close(); server.stop(); process.exit(0);
