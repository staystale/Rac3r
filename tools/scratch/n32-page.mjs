// n32-page.mjs - THE GRID ORDER ON THE REAL PAGE: rounds started by their card (menu/eventcard.ts
// startRound) and launched, with the order it asks for and with it taken away: only the slots may
// differ (car, build, number, name, paint by driver the same), a restart gives the same grid, your
// slot is the same, and the cars in a column keep clear of each other.
//   node tools/scratch/n32-page.mjs EVENT@REP[,EVENT@REP] CAR
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { LINK_NAMES } from './n28-link.mjs';
const [list, carId] = process.argv.slice(2);
const names = [...LINK_NAMES, 'inclass', 'earlyevents', 'mixrounds', 'fieldblend', 'allblend', 'clearcards', 'clearlimits', 'statlimits', 'rivallooks', 'ranklooks'].map((name) => '&' + name + '=1').join('');
const server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio', '--disable-gpu'] });
let bad = 0;
const check = (what, isOk, more = '') => { if (!isOk) bad++; console.log((isOk ? 'ok   ' : 'FAIL ') + what + ' ' + more); };
for (const each of list.split(',')) {
  const [eventId, rep] = each.split('@'), errors = [];
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=knobhill&ai=0${names}&skip=world,ground,car`, 'window.__game').catch((err) => { console.log('NOT READY', errors.slice(0, 3).join(' | ') || 'no page error', String(err).slice(0, 80)); process.exit(1); });
  const asked = await page.evaluate(async ([id, own, at]) => {
    const card = await import('/src/menu/eventcard.ts'), { storyStore } = await import('/src/story/store.ts'), { newSave } = await import('/src/story/save.ts'), { stockLevels } = await import('/src/carlevels.ts');
    const store = storyStore(), save = store.save = newSave('realish'), mine = { id: 'c1', carId: own, condition: 'good', levels: stockLevels(own) };
    save.owned.push(mine); save.pick = own; save.money = 1e6; save.rep = at;
    save.events = { [id]: { season: 1, places: [], paid: true, dealt: at } };
    const { EVENTS } = await import('/src/story/events.ts'), calls = [];
    const event = EVENTS.find((one) => one.id === id);
    card.startRound({ root: document.createElement('div'), profile: { livery: {} }, api: { launch: (...args) => calls.push(args) } }, event, mine);
    window.__asked = calls[0];
    return { venue: calls[0][0], line: calls[0][2].aiLine ?? null };
  }, [eventId, carId, +rep]);
  const grids = [];
  for (const how of ['line', 'line', 'dealt']) {
    await page.evaluate((way) => { const [venue, id, opts] = window.__asked; window.__game.launch(venue, id, { ...opts, story: undefined, aiLine: way === 'line' ? opts.aiLine : undefined }); }, how);
    await page.waitForFunction((many) => window.__game.ai.length === many, asked.line.length, { timeout: 120000 });
    await page.waitForTimeout(500);
    grids.push(await page.evaluate(async () => {
      const { shared } = await import('/src/game/state.ts'), { gridPos } = await import('/src/game/grid.ts'), game = window.__game;
      const cars = game.ai.map(({ car }) => ({ who: [car._dealIx, car.spec.id, car.num, car.name ?? car.driverName ?? '', car.spec.paint, car.spec.trim, JSON.stringify(car.levels ?? car.mods?.power), JSON.stringify(car.spec.livery ?? null)].join(' '), slot: car._slot, len: car.spec.len }));
      const all = [...cars.map((car) => ({ slot: car.slot, len: car.len })), { slot: shared.gridSlot, len: game.car.spec.len }].sort((one, two) => one.slot - two.slot).map((car) => ({ ...car, ...gridPos(car.slot) }));
      const gaps = all.slice(2).map((car, at) => Math.hypot(car.x - all[at].x, car.y - all[at].y) - (car.len + all[at].len) / 2);
      return { cars, mine: shared.gridSlot, slots: all.map((car) => car.slot).join(), gap: Math.min(...gaps), longest: Math.max(...all.map((car) => car.len)) };
    }));
  }
  const [line, again, dealt] = grids, tag = eventId + ' rep ' + rep + ' ' + asked.venue + ':';
  check(tag + ' the same drivers, cars, builds, numbers and looks', line.cars.map((car) => car.who).join('|') === dealt.cars.map((car) => car.who).join('|'), line.cars[0].who.slice(0, 120));
  check(tag + ' only the slots moved', line.cars.map((car) => car.slot).join() !== dealt.cars.map((car) => car.slot).join(), 'dealt ' + dealt.cars.map((car) => car.slot).join() + ' line ' + line.cars.map((car) => car.slot).join());
  check(tag + ' a retry gives the same grid', JSON.stringify(line) === JSON.stringify(again));
  check(tag + ' your slot stays', line.mine === dealt.mine && line.slots === dealt.slots, String(line.mine) + ' of ' + line.cars.length);
  check(tag + ' cars in a column clear of each other', line.gap > 8, line.gap.toFixed(1) + ' m (dealt ' + dealt.gap.toFixed(1) + '), the longest ' + line.longest.toFixed(1) + ' m');
  check(tag + ' no page error', !errors.length, errors[0] ?? '');
  await page.context().close();
}
console.log(bad ? bad + ' FAILED' : 'ALL OK');
await browser.close(); server.stop?.(); process.exit(bad ? 1 : 0);
