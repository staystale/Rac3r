// _homebalance.mjs - THE HOME SOUNDS BESIDE YOUR CAR'S ENGINE, as a phone's small speaker gives them
// (high-pass 450 Hz twice, low-pass 9 kHz, then the K shelf): the engine idling at home for some
// cars, every bed and one-shot at its row's level, the passing cars, and the beds as really played
// (the CAR group muted) to check the sums. All in dB at the speakers, the game's default volumes.
// env CARS=id,id HOMES=caravan,... PASS_S=80 HARD_S; node tools/scratch/_homebalance.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 23 === 3).map((row) => row.id).slice(0, 6);
const CARS = (process.env.CARS || POOL.join(',')).split(',');
const HOMES = (process.env.HOMES || 'caravan,flat,terrace,semi,detached,mansion,carstle').split(',');
const PASS_S = Number(process.env.PASS_S) || 80;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu',
  '--autoplay-policy=no-user-gesture-required'] });
const closeAll = async (code) => {
  try { await browser.close(); } catch { /* (gone) */ }
  try { server.stop?.(); } catch { /* (gone) */ }
  process.exit(code);
};
setTimeout(() => { console.log('HARD END: time limit'); closeAll(3); },
  (Number(process.env.HARD_S) || 1500) * 1000);
for (const kind of ['uncaughtException', 'unhandledRejection']) {
  process.on(kind, async (err) => {
    console.log('FAILED', String(err).slice(0, 400));
    const page = browser.contexts().at(-1)?.pages()[0];
    await page?.screenshot({ path: '../_homebalance.png' }).catch(() => {});
    console.log(await page?.evaluate(() => [window.__game?.level?.id,
      document.querySelector('#menu')?.innerText.slice(0, 300)].join(' / ')).catch(() => ''));
    closeAll(2);
  });
}

/** In the page: a level meter through the phone's ear on every way to the speakers. */
function installMeter() {
  const connect = AudioNode.prototype.connect;
  window.__blocks = [];
  window.__ear = (ctx, from) => {
    let node = from;
    for (const [type, frequency, gain] of [['highpass', 450, 0], ['highpass', 450, 0],
      ['lowpass', 9000, 0], ['highshelf', 1500, 4]]) {
      const filter = ctx.createBiquadFilter();
      filter.type = type; filter.frequency.value = frequency; filter.gain.value = gain;
      connect.call(node, filter);
      node = filter;
    }
    return node;
  };
  AudioNode.prototype.connect = function (dest, ...rest) {
    if (dest instanceof AudioDestinationNode && !this.__tapped
      && !(this.context instanceof OfflineAudioContext)) {
      this.__tapped = true;
      const meter = this.context.createScriptProcessor(4096, 1, 1);
      meter.onaudioprocess = (event) => {
        const input = event.inputBuffer.getChannelData(0);
        let sum = 0;
        for (const val of input) sum += val * val;
        window.__blocks.push(sum / input.length);
      };
      connect.call(window.__ear(this.context, this), meter);
      connect.call(meter, dest);
    }
    return connect.call(this, dest, ...rest);
  };
}

/**
 * Opens a home with one car in it.
 * @param id the home
 * @param carId the car on the drive
 * @returns the page
 */
async function openHome(id, carId) {
  const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000, rep: 4,
    licences: [], done: ['tc1', 'tc2'], tried: true, started: true,
    owned: [{ id: 'c1', carId, condition: 'fair', levels: stockLevels(carId), uses: 0 }] } };
  const context = await browser.newContext({ viewport: { width: 440, height: 746 },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await context.addInitScript(installMeter);
  await context.addInitScript((data) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(data));
  }, store);
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => console.log('PAGE ERROR', id, String(err).slice(0, 200)));
  const shown = id === 'caravan' ? '' : `&homeshow=${id}`;
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&menu=1&homepass=1&homesounds=1&night=0${shown}`);
  const at = (step) => console.log('at', id, carId, step);
  at('page open');
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  at('game');
  await page.mouse.click(220, 373);
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: /^STORY/ }).first().click();
  at('story tapped');
  const levelId = id === 'caravan' ? 'storyhub' : 'storyhub-' + id;
  await page.waitForFunction(`window.__game.level && window.__game.level.id === '${levelId}' `
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  at('home');
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase')
    .catch(() => console.log('the fly never ended'));
  await page.evaluate(() => {
    const audio = window.__game.audio, ask = audio.homeSounds;
    window.__quiet = false;
    audio.homeSounds = (frame) => ask(window.__quiet ? { ...frame, isOn: false } : frame);
  });
  return page;
}

/**
 * Listens for some seconds: the median and the loudest 0.4 s, dB.
 * @param page the page
 * @param seconds how long
 * @returns the text and the numbers
 */
async function listen(page, seconds) {
  await page.evaluate(() => { window.__blocks.length = 0; });
  await page.waitForTimeout(seconds * 1000);
  return page.evaluate(() => {
    const blocks = window.__blocks.slice(), out = [];
    for (let i = 0; i + 4 <= blocks.length; i += 2) {
      out.push(10 * Math.log10((blocks[i] + blocks[i + 1] + blocks[i + 2] + blocks[i + 3]) / 4
        + 1e-12));
    }
    out.sort((one, two) => one - two);
    const at = (share) => +(out[Math.floor((out.length - 1) * share)] ?? -99).toFixed(1);
    return { median: at(0.5), p95: at(0.95), max: at(1), blocks: blocks.length };
  });
}

/** In the page: every bed clip and take of the table at its row's level, dB at the speakers. */
async function tableLevels() {
  const audio = window.__game.audio, groups = audio.groupGains;
  const { LIMITER } = await import('/src/audiogroups.ts');
  const data = await (await fetch('/assets/sound/home/homes.json')).json(), heard = new Map();
  const chain = 20 * Math.log10(audio.masterGainNow * groups.world * groups.raceBus)
    + LIMITER.trimDb + data.masterDb;
  const hear = async (file) => {
    if (heard.has(file)) return heard.get(file);
    const bytes = await (await fetch('/assets/sound/' + file)).arrayBuffer();
    const buffer = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(bytes);
    const ctx = new OfflineAudioContext(1, buffer.length, 44100), source = ctx.createBufferSource();
    source.buffer = buffer;
    window.__ear(ctx, source).connect(ctx.destination);
    source.start();
    const samples = (await ctx.startRendering()).getChannelData(0), size = 17640, levels = [];
    for (let from = 0; from === 0 || from + size <= samples.length; from += size / 2) {
      let sum = 0;
      for (let i = from; i < Math.min(from + size, samples.length); i++) sum += samples[i] ** 2;
      levels.push(sum / size);
    }
    const mean = levels.reduce((sum, val) => sum + val, 0) / levels.length;
    const found = { mean: 10 * Math.log10(mean + 1e-12),
      top: 10 * Math.log10(Math.max(...levels) + 1e-12) };
    heard.set(file, found);
    return found;
  };
  const mid = (list) => list.sort((one, two) => one - two)[Math.floor(list.length / 2)];
  const lines = ['gains ' + JSON.stringify(groups) + ' master ' + audio.masterGainNow
    + ' chain ' + chain.toFixed(1)];
  for (const [home, sets] of Object.entries(data.homes)) for (const when of ['day', 'night']) {
    const parts = [];
    for (const bed of sets[when].beds) {
      const all = [];
      for (const clip of data.pools[bed.pool]) all.push((await hear(clip.file)).mean);
      parts.push(`${bed.pool} ${(mid(all) + bed.db + chain).toFixed(1)}`);
    }
    parts.push('|');
    for (const [kind, row] of Object.entries(sets[when].shots)) {
      const all = [], rules = data.kinds[kind];
      for (const group of rules.groups) for (const take of group) {
        all.push((await hear(data.takes[take])).top);
      }
      const far = (rules.far[0] + rules.far[1]) / 2 * 6;
      const level = (val) => (val + row.db + chain - far).toFixed(1);
      const middle = mid(all);
      parts.push(`${kind} ${level(middle)} (takes ${level(all[0])}..${level(all[all.length - 1])},`
        + ` spread ${rules.spread ?? data.spreadDb})`);
    }
    lines.push(`TABLE ${home} ${when}: ${parts.join('  ')}`);
  }
  return lines;
}

for (const [index, carId] of (process.env.ONLY_PLAYED ? [] : CARS).entries()) {
  const page = await openHome('caravan', carId);
  await page.evaluate(() => { window.__quiet = true; });
  await page.evaluate(() => window.__game.audio.setGroupVolume('world', 0));
  await page.waitForTimeout(9000);
  const heard = await listen(page, 12);
  const state = await page.evaluate(() => { const car = window.__game.car;
    return { rpm: Math.round(car.rpm ?? 0), running: car.engineOn ?? null }; });
  console.log('ENGINE', carId, JSON.stringify(heard), JSON.stringify(state));
  if (index === 0) {
    await page.evaluate(() => window.__game.audio.setGroupVolume('world', 1));
    await page.waitForTimeout(1500);
    for (const line of await page.evaluate(tableLevels)) console.log(line);
  }
  await page.context().close();
}
for (const home of HOMES) {
  const page = await openHome(home, CARS[0]);
  const engine = await page.evaluate(() => window.__game.audio.groupVolume('car'));
  await page.evaluate(() => window.__game.audio.setGroupVolume('car', 0));
  await page.waitForTimeout(25000);
  console.log('PLAYED', home, JSON.stringify(await listen(page, 25)), 'car volume was', engine);
  if (!['mansion', 'carstle'].includes(home)) {
    await page.evaluate((volume) => { window.__quiet = true;
      window.__game.audio.setGroupVolume('car', volume); }, engine);
    await page.waitForTimeout(6000);
    console.log('CARS + ENGINE', home, JSON.stringify(await listen(page, PASS_S)));
  }
  await page.context().close();
}
await closeAll(0);
