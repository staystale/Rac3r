// n28-dealdiff.mjs - WHICH EVENTS ?fieldblend CHANGES, on the real page: every round of every event
// started by its card (menu/eventcard.ts startRound), the launch it asks for and the field the grid
// then deals (game/grid.ts dealFieldAgain: each car, its build, number, name and look, and its
// driver's traits; the first round of each event also as makeRacer builds it, tyre and all), with the link's switches and ?inclass, without and with ?fieldblend.
//   node tools/scratch/n28-dealdiff.mjs [SEASONS=3]   env FROM=, TO= switches (none, fieldblend);
// RACE: the same but for the looks (paint, stickers); over counts the road-car events with ?allblend
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { LINK_NAMES } from './n28-link.mjs';
const seasons = +(process.argv[2] || 3), server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
const NAMES = [...LINK_NAMES, 'inclass', 'rivallooks'];
const PAGES = 4, T0 = Date.now();
/** One quarter of the events, dealt on a page of its own. */
async function dealSome(more, part) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage(), errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=knobhill&ai=0${[...NAMES, ...more].map((name) => '&' + name + '=1').join('')}&skip=car`, 'window.__game');
  const rows = await page.evaluate(async ([count, at, parts]) => {
    const card = await import('/src/menu/eventcard.ts'), note = await import('/src/menu/storyevents.ts'), { storyStore } = await import('/src/story/store.ts');
    const { newSave } = await import('/src/story/save.ts'), { EVENTS, fitsEvent } = await import('/src/story/events.ts'), { shared, game } = await import('/src/game/state.ts');
    const grid = await import('/src/game/grid.ts'), { frontLevelsFor } = await import('/src/game/aiupgrades.ts'), { stockLevels } = await import('/src/carlevels.ts'), { aiTraits } = await import('/src/ai/traits.ts');
    const { FIX } = await import('/src/core/fixes.ts');
    const store = storyStore(), out = [], plain = game.car.spec;
    store.save = newSave('realish');
    const mine = { id: 'c1', carId: 'coarsa-c', condition: 'good', levels: stockLevels('coarsa-c') };
    store.save.owned.push(mine); store.save.pick = 'coarsa-c'; store.save.money = 1e6;
    for (const event of EVENTS.filter((each) => each.rivals && !each.coming && each.venues.length).filter((unused, ix) => ix % parts === at)) {
      const deals = [], races = [], words = [note.eventNoteOf(event, 5000)];
      const overs = [];
      let rivals = 0, over = 0;
      for (const dealt of [event.rep, event.rep + 300]) for (let season = 1; season <= count; season++) for (let round = 0; round < event.venues.length; round++) {
        store.save.rep = dealt;
        store.save.events = { [event.id]: { season, places: Array.from({ length: round }, () => 5), paid: true, dealt } };
        const calls = [], menu = { root: document.createElement('div'), profile: { livery: {} }, api: { launch: (...args) => calls.push(args) } };
        if (!card.startRound(menu, event, mine)) throw new Error('not started ' + event.id);
        const [venue, , opts] = calls[0];
        let state = 7;
        Math.random = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
        Object.assign(shared, { aiCount: opts.ai, aiDiff: opts.diff, aiCarMode: 'class', aiTune: opts.aiTune ?? null, aiPool: opts.aiPool ?? null, dealSeed: opts.dealSeed ?? null, aiUp: opts.aiUp ?? null, aiFront: opts.aiFront ?? null, aiTypes: opts.aiTypes ?? null, fixedSlot: opts.gridSlot ?? null });
        game.car.spec = plain;
        const deal = grid.dealFieldAgain(event.rivals, opts.dealSeed), field = [];
        for (let i = 0; i < event.rivals; i++) {
          const levels = (opts.aiFront && frontLevelsFor(opts.aiFront, deal.ids[i], opts.dealSeed, i)) || stockLevels(deal.ids[i]);
          rivals++;
          if (event.bands.length && (!event.roadCars || FIX.allblend) && levels && !fitsEvent(event, deal.ids[i], levels)) { over++; overs.push(deal.ids[i] + ' E' + levels.engine + ' B' + levels.body); }
          field.push([deal.dealt[i], levels, aiTraits(opts.diff, i, event.rivals, opts.dealSeed, opts.aiTune)]);
          if (dealt === event.rep && season === 1 && round === 0) { const { car, drv } = grid.makeRacer(deal, i); field.push([car.num, car.spec, car.mods, car.fuel, drv.traits]); }
        }
        deals.push(JSON.stringify([venue, opts, deal.nums, deal.driverNames, deal.looks, deal.liveries, field]));
        races.push(JSON.stringify([venue, { ...opts, aiTypes: 0, story: 0 }, field.filter((each) => typeof each[0] === 'string')]));
      }
      const hashOf = async (text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].slice(0, 8).map((byte) => byte.toString(16).padStart(2, '0')).join('');
      const hash = await hashOf(deals.join('\n')), race = await hashOf(races.join('\n'));
      out.push({ id: event.id, rounds: deals.length, rivals, over, overs, hash, race, chars: deals.join('').length, words: words[0] });
    }
    return { out, isOn: [FIX.inclass, FIX.fieldblend, FIX.frontrunners, FIX.rivalmix2, FIX.rivallooks] };
  }, [seasons, part, PAGES]);
  await page.context().close();
  return { ...rows, errors };
}
/** Every event, four pages at a time. */
async function dealAll(more) {
  const parts = await Promise.all(Array.from({ length: PAGES }, (unused, part) => dealSome(more, part)));
  console.log('dealt', more.join() || 'without', Math.round((Date.now() - T0) / 1000), 's');
  return { out: parts.flatMap((each) => each.out), isOn: parts[0].isOn, errors: parts.flatMap((each) => each.errors) };
}
const listOf = (text) => text.split(',').filter(Boolean), FROM = listOf(process.env.FROM ?? ''), TO = listOf(process.env.TO ?? 'fieldblend');
const before = await dealAll(FROM), again = await dealAll(FROM), after = await dealAll(TO);
console.log('switches inclass, fieldblend, frontrunners, rivalmix2, rivallooks: without', before.isOn.join(), 'with', after.isOn.join());
let changed = [], unsteady = [];
before.out.forEach((row, at) => {
  const other = after.out[at];
  if (again.out[at].hash !== row.hash) unsteady.push(row.id);
  if (other.hash !== row.hash || other.words !== row.words) changed.push(row.id);
  console.log(other.hash === row.hash ? 'SAME   ' : other.race === row.race ? 'LOOKS  ' : 'CHANGED', row.id, row.rounds, 'rounds', row.rivals, 'rivals', row.hash, other.hash, 'over', row.over, other.over, other.overs.join(', '), other.words === row.words ? '' : 'ROW: ' + (row.words + ' => ' + other.words).replace(/\n/g, ' / '));
});
const sum = (list, key) => list.reduce((total, row) => total + row[key], 0);
console.log('EVENTS', before.out.length, 'ROUNDS', sum(before.out, 'rounds'), 'RIVALS', sum(before.out, 'rivals'), '| changed by ' + TO.join() + ':', changed.join(', ') || 'none', '| not the same twice without it:', unsteady.join(', ') || 'none', '| over class without', sum(before.out, 'over'), 'with', sum(after.out, 'over'));
console.log('ERRORS', JSON.stringify([...before.errors, ...after.errors]));
await browser.close(); await server.stop?.();
process.exit(0);
