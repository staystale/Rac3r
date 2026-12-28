// n28-overclass.mjs - WHICH RIVALS RACE A CAR THE PLAYER WOULD BE REFUSED IN, on the live grid: an
// event's round started by the card's own START (menu/eventcard.ts startRound) on the real page
// with the link's switches, each rival's build read back from its car, the same build put to the
// card's test (story/events.ts fitsEvent), and the race driven to the flag by the game's own AI at
// the player's wheel (fake clock, nothing drawn).
//   SAVE_CODE=... node tools/scratch/n28-overclass.mjs EVENT[,EVENT] [REP=102] [SEEDS=6] [CAR=coarsa-c]
//   env EXTRA (more switches), CONC (2), MAX_MIN (14), DIFF (2: the player's driver), SEED0 (0)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS } from '../lib/determinism.mjs';
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { decodeSave } = await import('../../src/story/savecode.ts');
const base = decodeSave(process.env.SAVE_CODE.trim()).save;
const [events, rep = '102', seeds = '6', carId = 'coarsa-c'] = process.argv.slice(2);
const T0 = Date.now(), errors = [], rows = [], jobs = [];
for (const event of events.split(',')) for (let nth = +(process.env.SEED0 || 0); nth < +(process.env.SEED0 || 0) + +seeds; nth++) jobs.push({ event, nth });
const server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
const SWITCHES = [...LINK_NAMES, ...(process.env.EXTRA || '').split(',').filter(Boolean)].map((name) => '&' + name + '=1').join('');
async function run(job) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  const save = structuredClone(base);
  save.rep = +rep; save.money = 9000;
  if (!save.licences.includes('ards')) save.licences.push('ards');
  await page.addInitScript(installDeterminism);
  await page.addInitScript((arg) => localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg })), save);
  try {
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=lab${SWITCHES}&skip=world,ground,car`, 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    const launched = await page.evaluate(async ([eventId, nth, car, dealt]) => {
      const card = await import('/src/menu/eventcard.ts'), { storyStore } = await import('/src/story/store.ts');
      const { EVENTS, fitsEvent, lapsOf } = await import('/src/story/events.ts');
      const event = EVENTS.find((one) => one.id === eventId), store = storyStore().save, rounds = event.venues.length;
      const round = nth % rounds, season = 1 + Math.floor(nth / rounds), mine = store.owned.find((one) => one.carId === car);
      // (its own tyres, new: a set worn through crawls round, and the places would tell nothing)
      delete mine.owed; delete mine.hurt; if (mine.set) mine.set.wear = [0, 0, 0, 0];
      store.events = { ...store.events, [eventId]: { season, places: Array.from({ length: round }, () => 5), paid: true, dealt: Math.max(dealt, event.rep) } };
      const calls = [], menu = { root: document.createElement('div'), profile: { livery: {} }, api: { launch: (...args) => { calls.push(args); window.__game.launch(...args); } } };
      const isStarted = card.startRound(menu, event, mine);
      return { isStarted, season, round, opens: event.rep, dealt: Math.max(dealt, event.rep), mine: [mine.carId, Object.values(mine.levels).join('/'), fitsEvent(event, mine.carId, mine.levels)], venue: calls[0]?.[0], laps: calls[0]?.[2]?.laps ?? lapsOf(event, event.venues[round]), slot: calls[0]?.[2]?.gridSlot };
    }, [job.event, job.nth, carId, +rep]);
    await page.waitForTimeout(SETTLE_MS);
    // (the race waits for a first touch or key: game/loop.ts)
    await page.evaluate((value) => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); window.__rt.seed(value); }, job.nth * 11);
    const out = await page.evaluate(async ([eventId, laps, diff]) => {
      const game = window.__game, { shared } = await import('/src/game/state.ts'), { LEVEL } = await import('/src/world/state.ts');
      const { EVENTS, fitsEvent, fitsBracket } = await import('/src/story/events.ts'), { racingClassOf } = await import('/src/carclass.ts'), { bandKeyOf } = await import('/src/story/eventladder.ts');
      const { levelMods, stockLevels } = await import('/src/carlevels.ts'), { specAt } = await import('/src/seriesspec.ts'), { querySubtrack } = await import('/src/lab.ts');
      const { createAIDriver } = await import('/src/ai/circuit.ts'), { aiTraits } = await import('/src/ai/traits.ts');
      const event = EVENTS.find((one) => one.id === eventId), sub = LEVEL.subtrack, total = sub.totalDist;
      const rivals = game.ai.map(({ car, drv }, at) => {
        const id = car.spec.id.split('#')[0], stock = stockLevels(id), power = car.mods.power / (drv.traits.power ?? 1);
        // its build read back from the car: the ENGINE and BODY whose mods are the ones on it
        let levels = null, off = Infinity;
        for (let engine = 1; engine <= 10; engine++) for (let body = 1; body <= 10; body++) {
          const tried = { ...stock, engine, body }, mods = levelMods(id, tried);
          const miss = Math.abs(mods.power - power) + Math.abs((mods.mass ?? 1) - (car.mods.mass ?? 1)) * 3 + (mods.topLimit === car.mods.topLimit ? 0 : 0.01) + (Math.abs(engine - stock.engine) + Math.abs(body - stock.body)) * 1e-6;
          if (miss < off) { off = miss; levels = tried; }
        }
        const cls = racingClassOf(id, levels), own = racingClassOf(id, stock);
        return { at, id, engine: levels.engine, body: levels.body, miss: +off.toFixed(4), kw: +specAt(id, levels)?.kwPerTonne?.toFixed(1), stockKw: +specAt(id, stock)?.kwPerTonne?.toFixed(1), power: +power.toFixed(2),
          cls: cls && bandKeyOf(cls), own: own && bandKeyOf(own), isFront: !!shared.aiFront?.slots.includes(car._dealIx ?? at), may: fitsEvent(event, id, levels), why: fitsEvent(event, id, levels) ? '' : fitsBracket(event, id, levels) ? 'TOO FAST FOR THIS ONE' : 'NO SUITABLE CAR' };
      });
      const driver = createAIDriver(LEVEL, aiTraits(diff, 0, 1, 4));
      const { doReset } = await import('/src/game/session.ts');
      let resets = 0, still = 0, moved = 0;
      const seenMe = [];
      game.input.update = (dt) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: game.ai.map((one) => one.car), hold: !game.start.green, lap: game.lap.lap, laps }), reverse: 0, shiftUp: false, shiftDown: false });
      const cars = [game.car, ...game.ai.map((one) => one.car)], marks = cars.map(() => ({ last: null, gone: 0, fin: null, lapAt: 0, best: null, laps: 0 }));
      let frame = 0, doneAt = null;
      for (; frame < 60 * 60 * 12; frame++) {
        window.__rt.step(1);
        const now = frame / 60, pace = Math.hypot(game.car.vx, game.car.vy);
        moved = Math.max(moved, pace);
        // (stood for 3 s after the green: the RESET button, as a player would)
        still = game.start.green && pace < 1 && marks[0].fin === null ? still + 1 : 0;
        if (still > 180) { doReset(); driver.relocate?.(); still = 0; resets++; }
        if (frame % 600 === 599 && seenMe.length < 6) seenMe.push([Math.round(now), pace.toFixed(1), game.start.green ? 'green' : 'held', (marks[0].gone ?? 0).toFixed(0) + ' m', 'gear ' + game.car.gear].join(' '));
        cars.forEach((car, at) => {
          const mark = marks[at], s = querySubtrack(sub, car.x, car.y).trackDist;
          if (!Number.isFinite(s)) return;
          if (mark.last === null) { mark.last = s; mark.gone = s > total / 2 ? s - total : s; return; }
          let step = s - mark.last;
          if (step > total / 2) step -= total;
          if (step < -total / 2) step += total;
          mark.gone += step; mark.last = s;
          const lap = Math.floor(mark.gone / total);
          if (lap > mark.laps) { if (mark.laps > 0 || mark.lapAt) { const took = now - mark.lapAt; if (!mark.best || took < mark.best) mark.best = took; } mark.laps = lap; mark.lapAt = now; }
          if (mark.fin === null && mark.gone >= total * laps) mark.fin = now;
        });
        if (marks[0].fin !== null && doneAt === null) doneAt = now;
        if (marks.every((mark) => mark.fin !== null) || (doneAt !== null && now > doneAt + 25) || marks.filter((mark) => mark.fin !== null).length >= cars.length - 1 && now > Math.max(...marks.map((mark) => mark.fin ?? 0)) + 60) break;
      }
      const order = marks.map((mark, at) => at).sort((one, two) => (marks[one].fin ?? 1e6 - marks[one].gone) - (marks[two].fin ?? 1e6 - marks[two].gone));
      rivals.forEach((one, at) => { one.place = order.indexOf(at + 1) + 1; one.gap = marks[at + 1].fin !== null && marks[0].fin !== null ? +(marks[0].fin - marks[at + 1].fin).toFixed(1) : null; one.best = marks[at + 1].best && +marks[at + 1].best.toFixed(1); });
      return { rivals, mine: { place: order.indexOf(0) + 1, best: marks[0].best && +marks[0].best.toFixed(1), fin: marks[0].fin, resets, moved: +moved.toFixed(1), seenMe }, mode: shared.mode, level: LEVEL.id, simS: Math.round(frame / 60) };
    }, [job.event, launched.laps, +(process.env.DIFF || 2)]);
    return { ...job, ...launched, ...out, my: out.mine, card: launched.mine };
  } finally { await context.close(); }
}
let next = 0;
await Promise.all(Array.from({ length: +(process.env.CONC || 2) }, async () => {
  while (next < jobs.length && Date.now() - T0 < +(process.env.MAX_MIN || 14) * 60000) {
    const job = jobs[next++];
    try {
      const row = await run(job);
      rows.push(row);
      const over = row.rivals.filter((one) => !one.may);
      console.log('GRID', row.event, 'season', row.season, 'round', row.round + 1, row.level, 'rep', row.dealt, 'laps', row.laps, 'you', JSON.stringify(launchedOf(row)), 'finished', row.my.place, 'best', row.my.best, 'resets', row.my.resets, 'top m/s', row.my.moved, 'over class', over.length, 'of', row.rivals.length);
      for (const one of row.rivals.slice().sort((a, b) => a.place - b.place)) console.log('  P' + one.place, one.may ? '    ' : 'OVER', one.isFront ? 'FRONT' : '     ', one.id, 'E' + one.engine + ' B' + one.body, one.kw + ' kW/t (stock ' + one.stockKw + ')', 'power x' + one.power, one.cls, one.may ? 'may enter' : one.why, 'best', one.best, 'ahead of you by', one.gap === null ? '-' : one.gap + ' s', one.miss > 0.02 ? 'BUILD NOT READ ' + one.miss : '');
      console.log('ROW ' + JSON.stringify(row));
    } catch (err) { console.log('FAILED', JSON.stringify(job), String(err).slice(0, 500)); }
  }
}));
function launchedOf(row) { return { car: carId, slot: (row.slot ?? 0) + 1, started: row.isStarted, mayEnter: row.card[2], trace: row.my.seenMe }; }
console.log('page errors', errors.length, errors.slice(0, 3).join(' | '), Math.round((Date.now() - T0) / 1000) + ' s');
await browser.close(); server.stop(); process.exit(0);
