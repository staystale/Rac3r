// _bentshots.mjs - ?bentarms on a wheel still ON: an open-wheeler and a closed car (corners opened by
// side crush) at damage 0.3/0.6/0.9, upright and rolled, switch off / on, dsf 3, both phone sizes.
// One contact sheet per size and car in the out dir. CHECK_PORT=8091 node tools/scratch/_bentshots.mjs [outdir]
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/bentarms2';
mkdirSync(out, { recursive: true });
const DMGS = [0.3, 0.6, 0.9], CARS = ['track-rwd', 'hatch-rwd'], CW = 150, CH = 110;
const srv = await startServer(); const browser = await launchBrowser();
for (const [W, H] of [[844, 390], [390, 844]]) {
  const tiles = {};
  for (const [label, query] of [['off', ''], ['on', '&bentarms=1']]) {
    const page = await (await browser.newContext({ viewport: { width: W, height: H },
      deviceScaleFactor: 3 })).newPage();
    page.on('pageerror', e => console.log('ERR', e.message));
    await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + query);
    await page.mouse.click(W / 2, H / 2); await page.waitForTimeout(500);
    for (const carId of CARS) {
      await page.evaluate(async (id) => {
        const st = await import('/src/game/state.ts');
        st.shared.started = true; window.__game.launch('test-track', id, { ai: 0, time: 12 });
        await new Promise(r => setTimeout(r, 3500));
        st.shared.paused = true;
        const car = st.game.car; car.vx = car.vy = 0; car.heading = 0; window.__game.renderer.debugZoom(4);
      }, carId);
      for (const phi of [0, 3.14]) for (const d of DMGS) {
        await page.evaluate(async ([d, phi]) => {
          const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
          const car = st.game.car; dm.damageInit(car);
          car.dmg = [d, d, d, d]; car.crushS = [0.5, 0.5, 0.5, 0.5]; car.crushL = [0, 0, 0, 0];
          car.roll = phi ? { phase: 'rolling', phi, w: 0, still: 0 } : null;
        }, [d, phi]);
        await page.waitForTimeout(700);
        const cx = W / 2 + (carId === "track-rwd" ? 140 : 110), cy = H / 2;
        const buf = await page.screenshot({ clip: { x: cx - CW / 2, y: cy - CH / 2, width: CW, height: CH } });
        (tiles[`${carId}|${label}|${phi}|${d}`] = buf);
      }
    }
    await page.context().close();
  }
  for (const carId of CARS) {
    const rows = [];
    for (const phi of [0, 3.14]) for (const label of ['off', 'on']) rows.push([label, phi]);
    const html = `<body style="margin:0;background:#222"><canvas id=c width=${CW * 3 * 3} height=${CH * 3 * 4}></canvas><script>
const imgs=${JSON.stringify(rows.map(([l, p]) => DMGS.map(d => tiles[`${carId}|${l}|${p}|${d}`].toString('base64'))))};
const g=document.getElementById('c').getContext('2d');let n=0;const tot=12;
imgs.forEach((row,r)=>row.forEach((b,c)=>{const i=new Image();i.onload=()=>{g.drawImage(i,c*${CW * 3},r*${CH * 3});if(++n==tot)document.title='ok'};i.src='data:image/png;base64,'+b;}));</script>`;
    const sheet = await browser.newPage();
    await sheet.setContent(html); await sheet.waitForFunction('document.title==="ok"', null, { timeout: 120000 });
    writeFileSync(`${out}/sheet-${W}x${H}-${carId}.png`, await (await sheet.$('#c')).screenshot());
    await sheet.close();
  }
}
await browser.close(); srv.stop();
