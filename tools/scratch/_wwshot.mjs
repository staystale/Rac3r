// _wwshot.mjs - ?worldweather picture: a Story highway run starting in the world's rain. The game
// clock is saved at a rainy world moment (found with worldNow), the run is started from EVENTS and
// the screen is shot after the start, with the live weather printed. WW_SIZE=844x390 or 390x844.
// BROWSER JOB: run it on the PC only. node tools/scratch/_wwshot.mjs (pictures in
// tools/scratch/ww-shots/)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { DAY_S } from '../../src/world/clock.ts';
import { worldNow, worldWetness } from '../../src/world/worldweather.ts';

const OUT = new URL('./ww-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const [WIDTH, HEIGHT] = (process.env.WW_SIZE || '844x390').split('x').map(Number);
// a midday moment in rain (steady for 2 game hours before and after), the ground wet
let start = null;
for (let day = 0; day < 60 && start === null; day++) {
  const noon = day * DAY_S + 12 * 3600;
  const steady = [-2, 0, 2].every((hours) => worldNow(noon + hours * 3600).rain > 0.4);
  if (steady && worldWetness(noon) > 0.9 && worldNow(noon).trackC > 4) start = noon;
}
console.log('rainy world moment: day ' + (start / DAY_S).toFixed(2) + ' '
  + JSON.stringify(worldNow(start)));
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 6000, rep: 20,
  licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 6, body: 4, suspension: 4, drivetrain: 4, quality: 8 } }],
  done: ['tc5'], tried: true, started: true } };
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&storycosts=1&menu=1&loadscreen=0'
  + '&noaudio=1&worldweather=1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
  isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (!localStorage.getItem('carsim.story.v1')) {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg.store));
    localStorage.setItem('carsim.clock.v1', String(arg.start));
  }
}, { store, start });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(String(err.stack || err).split('\n')[0]));
const press = (text) => page.locator('#menu button', { hasText: text }).first().click();
await page.goto(`${server.url}/?touch=1${QUERY}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 300000 });
await page.waitForTimeout(2500);
await press(/^STORY$/);
await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
  + "&& document.querySelector('.hmenu')", null, { timeout: 300000 });
await page.waitForTimeout(2000);
const weatherNow = () => page.evaluate(async () => {
  const weather = await import('/src/world/weather.ts');
  return JSON.stringify({ kind: weather.WEATHER.kind, rain: weather.WEATHER.rain,
    tempC: weather.WEATHER.tempC, trackC: weather.WEATHER.trackC,
    wetness: weather.WEATHER.wetness });
});
console.log('hub: ' + await weatherNow());
await page.screenshot({ path: `${OUT}rainhub-${WIDTH}x${HEIGHT}.png` });
await press(/^EVENTS/);
await page.waitForTimeout(900);
await press(/HIGHWAY RUN/);
await page.waitForTimeout(800);
await press(/START RUN/);
await page.waitForFunction("window.__game.flow && window.__game.start && window.__game.level "
  + "&& window.__game.level.id === 'highway'", null, { timeout: 300000 });
await page.waitForTimeout(6000);
const state = await page.evaluate(async () => {
  const weather = await import('/src/world/weather.ts');
  const clock = await import('/src/world/clock.ts');
  return { weather: { ...weather.WEATHER }, globalS: clock.CLOCK.globalS, isOn: clock.CLOCK.isOn };
});
console.log('live: ' + JSON.stringify(state));
await page.screenshot({ path: `${OUT}rainrun-${WIDTH}x${HEIGHT}.png` });
console.log('page errors: ' + errors.length + (errors.length ? ' ' + errors.join(' | ') : ''));
await browser.close();
process.exit(0);
