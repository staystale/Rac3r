// _sparkroof.mjs - NIGHT SPARKS BESIDE A ROOF: the car held facing a petrol station's canopy (a
// highway) and the pit garages (a circuit), lights on, with and without sparks flying; again with
// render/light.ts's second trace taken out (the fault put back). -> playtest/roof-*.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser();
mkdirSync('tools/scratch/playtest', { recursive: true });
try {
  for (const fault of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 700, height: 700 } });
    page.on('pageerror', (err) => console.log('ERROR', err.message));
    if (fault) await page.route('**/render/light.ts*', async (route) => {
      const answer = await route.fetch(), text = await answer.text();
      const cut = text.replace(/(rubCoverLamps\(pools\);[\s\S]{0,140}?)lightCtx\.beginPath\(\);\s*traceOverheads\(lightCtx, pools\);/, '$1');
      console.log('fault put back:', cut !== text);
      await route.fulfill({ response: answer, body: cut });
    });
    await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0&noaudio=1&night=0.9`);
    await page.waitForTimeout(800); await page.mouse.click(350, 350); await page.waitForTimeout(800);
    const highways = await page.evaluate(async () => (await import('/src/lab.ts')).LEVELS.filter((level) => level.endless).map((level) => level.id));
    if (!fault) console.log('highways', highways.join(' '));
    for (const [name, ids, kinds] of [['petrol', highways, ['canopy', 'gasstation']], ['pits', ['brands-snatch', 'sillystone', 'spa'], ['garagerow']]]) {
      let placed = null;
      for (const id of ids.slice(0, 6)) {
        await page.evaluate((levelId) => window.__game.launch(levelId, 'hatch-rwd', { ai: 0 }), id);
        await page.waitForTimeout(7000);
        placed = await page.evaluate(async (wanted) => {
          const game = window.__game, { PROPS } = await import('/src/world/state.ts');
          const { shared } = await import('/src/game/state.ts');
          const roof = PROPS.find((prop) => wanted.includes(prop.kind));
          if (!roof) return null;
          const turn = (roof.rot || 0) + Math.PI / 2, off = 11;
          const at = { x: roof.x - Math.cos(turn) * off, y: roof.y - Math.sin(turn) * off, heading: turn };
          clearInterval(window.__hold);
          window.__spark = false;
          window.__hold = setInterval(() => Object.assign(game.car, at, { vx: 0, vy: 0, yawRate: 0, lightsOn: true, sparks: window.__spark }), 4);
          (shared.renderer ?? game.renderer).debugZoom?.(0.9);
          return `${roof.kind} ${roof.x | 0},${roof.y | 0}`;
        }, kinds);
        if (placed) { console.log(name, id, placed); break; }
      }
      if (!placed) { console.log(name, 'NO ROOF FOUND'); continue; }
      await page.waitForTimeout(3000);
      for (const sparks of [false, true]) {
        await page.evaluate((on) => { window.__spark = on; }, sparks);
        await page.waitForTimeout(1500);
        await page.screenshot({ path: `tools/scratch/playtest/roof-${name}-${fault ? 'before' : 'after'}-${sparks ? 'sparks' : 'none'}.png` });
      }
      await page.evaluate(() => clearInterval(window.__hold));
    }
    await page.close();
  }
} finally { await browser.close(); server.stop(); }
console.log('DONE');
