// statlimitscheck.mjs - ONE LIMIT A STAT FOR ALL (?statlimits): every stock car of a bracket fits
// its event; story/carlimits.ts agrees with fitsEvent over all four stats and finds the nearest
// build (against a brute force), quickly; the limits climb with the rep; off, there are two.
//   node tools/statlimitscheck.mjs
const isOff = process.env.STATLIMITSOFF === '1';
for (const name of ['storyevents', 'morecircuits', 'moreevents', 'earlyevents', 'clearcards',
  'eventlimit', 'clearlimits', 'careerramp', 'frontrunners', 'rivalmix2', 'fieldblend',
  'allblend', ...(isOff ? [] : ['statlimits']),
  ...(isOff || process.env.OWNLIMITS !== '1' ? [] : ['onecard', 'ownlimits'])]) process.env[name.toUpperCase()] = '1';
import { spawnSync } from 'node:child_process';
const { FIX } = await import('../src/core/fixes.ts');
const { EVENTS, LIMIT_STATS, carLimitOf, fitsBracket, fitsEvent, limitOf, rawPoolOf } =
  await import('../src/story/events.ts');
const { limitsOf } = await import('../src/story/carlimits.ts');
const { LEVEL_MAX, stockLevels } = await import('../src/carlevels.ts');
const { roadIdOf } = await import('../src/raceversions.ts');
let failed = 0;
const check = (what, isOk, detail = '') => {
  console.log((isOk ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!isOk) failed++;
};
const events = EVENTS.filter((each) => !each.coming && limitOf(each));
if (isOff) {
  check('off: two stats have a limit', !FIX.statlimits && LIMIT_STATS.join() === 'engine,body'
    && events.every((each) => Object.keys(limitOf(each)).join() === 'engine,body'));
  process.exit(failed ? 1 : 0);
}
check('on: four stats have a limit', FIX.statlimits && events.length > 0
  && events.every((each) => LIMIT_STATS.length === 4 && LIMIT_STATS.every((stat) =>
    limitOf(each)[stat] >= 1 && limitOf(each)[stat] <= LEVEL_MAX)), events.length + ' events');
const shut = events.flatMap((event) => rawPoolOf(event).filter((entry) => {
  const stock = stockLevels(roadIdOf(entry));
  return stock && fitsBracket(event, roadIdOf(entry), stock)
    && !fitsEvent(event, roadIdOf(entry), stock);
}).map((entry) => event.id + ' ' + entry));
check('no stock car of a bracket is over its limit', !shut.length, shut.join(', '));
check('from rep 750 there is no limit below the top', events.filter((each) => each.rep >= 750)
  .every((each) => LIMIT_STATS.every((stat) => limitOf(each)[stat] === LEVEL_MAX)));

let seed = 4711, builds = 0, bad = 0, slowest = 0, spent = 0;
const random = (many) => (seed = (seed * 48271) % 2147483647) % many;
const note = (what) => { if (bad++ < 8) console.log('  BAD ' + what); };
const downTo = (top, least) => Array.from({ length: Math.max(0, top - least + 1) },
  (unused, at) => top - at);
for (const event of events) {
  const pool = rawPoolOf(event).map(roadIdOf).filter((id) => stockLevels(id));
  for (let nth = 0; nth < 3; nth++) {
    const carId = pool[random(pool.length)], stock = stockLevels(carId), levels = { ...stock };
    for (const stat of LIMIT_STATS) levels[stat] = Math.min(LEVEL_MAX, stock[stat] + random(6));
    const began = performance.now(), limits = limitsOf(event, carId, levels);
    const took = performance.now() - began, tag = event.id + ' ' + carId + ' '
      + Object.values(levels).join('/');
    builds++;
    spent += took;
    slowest = Math.max(slowest, took);
    let best = Infinity;
    for (const engine of downTo(levels.engine, stock.engine)) {
      for (const body of downTo(levels.body, stock.body)) {
        for (const suspension of downTo(levels.suspension, stock.suspension)) {
          for (const drivetrain of downTo(levels.drivetrain, stock.drivetrain)) {
            const off = levels.engine - engine + levels.body - body + levels.suspension
              - suspension + levels.drivetrain - drivetrain;
            if (off < best && fitsEvent(event, carId, { ...levels, engine, body, suspension,
              drivetrain })) best = off;
          }
        }
      }
    }
    if (!limits) {
      if (best < Infinity) note('no limits although a build fits ' + tag);
      continue;
    }
    const off = LIMIT_STATS.reduce((sum, stat) => sum + levels[stat] - limits.goal[stat], 0);
    if (off !== best) note('not the nearest build ' + tag + ': ' + off + ' off, ' + best + ' do');
    for (const stat of LIMIT_STATS) {
      if ((limits.take[stat] !== null) !== (levels[stat] > limits.goal[stat])) note('take ' + tag);
      for (let step = 1; step <= limits.more[stat]; step++) {
        if (!fitsEvent(event, carId, { ...levels, ...limits.goal, [stat]: levels[stat] + step })) {
          note('a level said to be allowed is not ' + tag + ' ' + stat);
        }
      }
    }
  }
}
check('the words agree with fitsEvent, the nearest build is the nearest', !bad, builds
  + ' builds, ' + (spent / builds).toFixed(1) + ' ms each, the slowest ' + slowest.toFixed(0));
// a season entered before the four limits is finished under the ones it was entered with; the next
// season, and one entered now, has the new ones. And the card's words for the car that is over
if (!FIX.ownlimits) {
  const { followOldSeasons } = await import('../src/story/events.ts');
  const RUN = await import('../src/story/eventrun.ts');
  const { newSave } = await import('../src/story/save.ts');
  const { toEvents } = await import('../src/story/eventsave.ts');
  const { limitNotesOf } = await import('../src/menu/limitwords.ts');
  const save = newSave('realish'), cup = EVENTS.find((each) => each.id === 'cheap-hatch-cup');
  const kar = { id: 'c1', carId: 'fjord-kar', condition: 'good', levels: { engine: 6, body: 4,
    suspension: 6, drivetrain: 5, quality: 6 } };
  const fits = () => fitsEvent(cup, kar.carId, kar.levels);
  save.money = 1e6;
  save.rep = 102;
  save.owned.push(kar);
  followOldSeasons((event) => RUN.isSeasonBeforeLimits(save, event));
  const notes = limitNotesOf(cup, kar, save.owned, 'TOO FAST FOR THIS ONE');
  check('the KAR is over in CHEAP HATCH CUP and the card says what to take down', !fits()
    && notes.red === 'TOO HIGH: ENGINE 6, SUSPENSION 6'
    && notes.tip.words === 'TAKE ENGINE TO 5, SUSPENSION TO 5',
  notes.red + ' / ' + notes.tip.words);
  const other = { ...kar, id: 'c2', carId: 'coarsa-c', levels: stockLevels('coarsa-c') };
  const swap = limitNotesOf(cup, kar, [kar, other], 'TOO FAST FOR THIS ONE');
  check('with another car that fits it names both', swap.red
    === 'TOO HIGH: ENGINE 6, MAX 5 · SUSPENSION 6, MAX 5', swap.red + ' / ' + swap.tip.words);
  RUN.takeEventFee(save, cup);
  const now = fits();
  delete save.events[cup.id].four;
  save.events = toEvents(JSON.parse(JSON.stringify(save.events)));
  const before = fits(), words = limitsOf(cup, kar.carId, kar.levels);
  save.events[cup.id].places = cup.venues.map(() => 3);
  const done = fits();
  RUN.takeEventFee(save, cup);
  save.events = toEvents(JSON.parse(JSON.stringify(save.events)));
  check('a season from before the four limits may be finished; the next has the new ones',
    !now && before && words.take.engine === null && words.take.suspension === null && !done
    && !fits() && save.events[cup.id].four === true, [now, before, done, fits()].join());
  followOldSeasons(() => false);
}

// every rival is inside the player's own limits on all four stats, and the better drivers are in
// the event's better cars, no model twice while another is left (story/rankcars.ts)
{
  const { frontOf } = await import('../src/story/frontrunners.ts');
  const { blendOfField, isBlended, withGradedCars } = await import('../src/story/fieldblend.ts');
  const { carRangeOf, frontLevelsFor } = await import('../src/game/aiupgrades.ts');
  const { poolOf } = await import('../src/story/events.ts');
  const { canBeRival } = await import('../src/carclass.ts');
  const { RANK_CARS } = await import('../src/story/rankcars.ts');
  let over = 0, outside = 0, twice = 0, poor = 0, better = 0, places = 0;
  const say = (kind, what) => { if (kind < 6) console.log('  BAD ' + what); };
  for (const event of events) {
    if (!isBlended(event) || !event.rivals) continue;
    for (const [season, rep] of [[1, event.rep], [2, event.rep + 200], [3, 900]]) {
      const start = frontOf(event, season, 0, rep);
      const field = blendOfField(event, rep, season * 77, start.slots);
      const front = withGradedCars(event, start, field, rep), limit = limitOf(event);
      const cars = front.slots.map((slot, order) => front.quick[front.pick[order]]);
      const list = front.quick, share = (order) => RANK_CARS[field[front.slots[order]].rank];
      const roads = cars.map(roadIdOf);
      const many = Math.max(1, list.length - 1);
      if (roads.length <= many && new Set(roads).size < roads.length) say(twice++, event.id);
      cars.forEach((entry, order) => {
        const carId = roadIdOf(entry), stock = stockLevels(carId);
        const levels = frontLevelsFor(front, entry, 1, front.slots[order]);
        if (!stock || !levels) return;
        better++;
        const own = carLimitOf(event, carId) ?? limit;
        const high = LIMIT_STATS.filter((stat) => levels[stat] > Math.max(own[stat] ?? LEVEL_MAX,
          stock[stat]));
        if (high.length) say(over++, event.id + ' ' + carId + ' over on ' + high.join());
        if (!fitsEvent(event, carId, levels)) say(outside++, event.id + ' ' + carId + ' shut out');
        const upto = Math.max(Math.ceil(share(order) * many), order + 1);
        if (list.indexOf(entry) >= upto) say(poor++, event.id + ' ' + carId);
      });
      // (each of the event's cars at the most it may be built to: the same class all the way)
      for (const entry of front.slots.length ? list : []) {
        const carId = roadIdOf(entry), stock = stockLevels(carId), at = front.slots[0];
        const most = { ...front, aims: field.map(() => Infinity) };
        const levels = stock && frontLevelsFor(most, entry, 1, at);
        if (levels && !fitsEvent(event, carId, levels)) {
          say(outside++, event.id + ' ' + carId + ' at ' + Object.values(levels).join('/'));
        }
      }
      const pool = (front.pool ?? poolOf(event)).filter(canBeRival);
      field.forEach((unused, place) => {
        const entry = pool[place % pool.length], carId = roadIdOf(entry);
        const stock = stockLevels(carId), levels = frontLevelsFor(front, entry, 1, place);
        if (!stock || !levels || front.slots.includes(place) || !carRangeOf(front, entry)) return;
        places++;
        const own = carLimitOf(event, carId) ?? limit;
        if (LIMIT_STATS.some((stat) => levels[stat] > Math.max(own[stat] ?? LEVEL_MAX,
          stock[stat]))) say(over++, event.id + ' ' + carId + ' over');
        if (!fitsEvent(event, carId, levels)) say(outside++, event.id + ' ' + carId + ' shut out');
      });
    }
  }
  check('no rival is over the player\'s limit on any of the four stats', better && !over
    && !outside,
  better + ' better drivers, ' + places + ' others, ' + over + ' over, ' + outside + ' shut out');
  check('the better drivers have the event\'s better cars, none twice while one is left', !twice
    && !poor, twice + ' twice, ' + poor + ' poor');
}

// the better rivals tend to the back of the line (story/gridplace.ts), each at most half of it off
// its own place
{
  const { rivalLine } = await import('../src/story/gridplace.ts');
  let far = 0, broken = 0, same = 0, best = 0, races = 0;
  for (let nth = 1; nth <= 300; nth++) {
    const many = 1 + nth % 20, points = Array.from({ length: many }, (unused, i) => (i * 23 % many)
      / many), line = rivalLine(points, nth);
    if (line.slice().sort((one, two) => one - two).join() !== points.map((unused, i) => i).join()
      || line.join() !== rivalLine(points, nth).join()) broken++;
    const own = points.map((point) => points.filter((other) => other < point).length);
    far = Math.max(far, ...line.map((place, i) => Math.abs(place - own[i])
      / Math.max(2, many / 2)));
    if (many > 4) {
      races++;
      best += line[own.indexOf(many - 1)] / (many - 1);
    }
    if (many > 4 && line.join() === own.join()) same++;
  }
  check('the better rivals tend to the back, a retry alike, not the same ladder', !broken
    && far <= 1 && best / races > 0.75 && same < 150, 'the best starts at '
    + (best / races).toFixed(2) + ' of the line on average, ' + same + ' of 300 in order');
}

// ?ownlimits: every car has its own limits, the same for you and a rival in it, never under its
// stock levels, never a build outside the class, no build over the event's target figure, the four
// stats within two levels of each other, a season entered before them finished under the old ones
if (FIX.ownlimits) {
  const { targetOf, paceWordsOf, reachOf } = await import('../src/story/ownlimits.ts');
  const { groundOf, paceFigure, partsWorth } = await import('../src/story/carpace.ts');
  const { specAt } = await import('../src/seriesspec.ts');
  const { frontOf } = await import('../src/story/frontrunners.ts');
  const { followOldSeasons } = await import('../src/story/events.ts');
  const figure = (id, levels, ground) => paceFigure(id, specAt(id, levels)?.kwPerTonne ?? NaN,
    ground) * partsWorth(id, levels, ground);
  let cars = 0, high = 0, under = 0, outside = 0, over = 0, apart = 0, shut = 0, differ = 0, tops = 0;
  for (const event of events) {
    const ground = groundOf(event), target = targetOf(event), front = frontOf(event, 1, 0, event.rep);
    for (const id of new Set(rawPoolOf(event).map(roadIdOf))) {
      const stock = stockLevels(id), limit = carLimitOf(event, id);
      if (!stock || !limit) continue;
      cars++;
      const top = { ...stock };
      for (const stat of LIMIT_STATS) top[stat] = Math.max(stock[stat], limit[stat]);
      if (LIMIT_STATS.some((stat) => limit[stat] < stock[stat] || limit[stat] > LEVEL_MAX)) under++;
      const reach = reachOf(event);
      if (reach && LIMIT_STATS.some((stat) => limit[stat] > Math.max(stock[stat],
        Math.min(LEVEL_MAX, stock[stat] + reach.most)))) high++;
      const isStockIn = fitsBracket(event, id, stock);
      if (isStockIn && !fitsEvent(event, id, stock)) shut++;
      if (isStockIn && !fitsBracket(event, id, top)) outside++;
      if (isStockIn && figure(id, top, ground) > Math.max(target, figure(id, stock, ground))
        * 1.0000001) over++;
      const raises = LIMIT_STATS.map((stat) => top[stat] - stock[stat]);
      if (Math.max(...raises) - Math.min(...raises) > 2) apart++;
      if (front?.own?.[id] && LIMIT_STATS.some((stat) => front.own[id][stat] !== limit[stat])) {
        differ++;
      }
      if (front?.own?.[id]) tops++;
      paceWordsOf(event, id);
    }
  }
  check('own limits: never under stock, never past the top level', cars > 0 && !under, cars + ' cars');
  check('own limits: before rep 750 no car is over its MOST levels over its own stock', !high,
    high + ' cars');
  check('own limits: a stock car of the class is never refused', !shut, shut + ' shut out');
  check('own limits: the build at the limits is still of the class', !outside, outside + ' out');
  check('own limits: no build over the event\'s target figure', !over, over + ' over');
  check('own limits: the four stats within two levels of each other', !apart, apart + ' apart');
  check('own limits: a rival in a car has that car\'s limits', tops > 0 && !differ,
    tops + ' cars, ' + differ + ' differ');
  // a season entered before ?ownlimits keeps the event's one limit for every car
  const cup = EVENTS.find((each) => each.id === 'cheap-hatch-cup');
  const kar = 'fjord-kar', one = limitOf(cup);
  const mine = carLimitOf(cup, kar);
  followOldSeasons(() => false, () => true);
  const kept = carLimitOf(cup, kar);
  followOldSeasons(() => false, () => false);
  check('own limits: a season entered before them keeps the event\'s limits', LIMIT_STATS.every(
    (stat) => kept[stat] === one[stat]) && LIMIT_STATS.some((stat) => mine[stat] !== one[stat]),
  JSON.stringify(mine) + ' vs ' + JSON.stringify(kept));
  // a folk race limits SUSPENSION and DRIVETRAIN as its rivals are held (specOf stays none)
  const { classTops, poolOf, isFolkLimited, specOf } = await import('../src/story/events.ts');
  const folks = EVENTS.filter((each) => !each.coming && each.roadCars && each.rivals);
  let folkBad = 0, folkOver = 0, folkRivals = 0;
  for (const event of folks) {
    const tops = classTops(poolOf(event), event.rep), front = frontOf(event, 1, 0, event.rep);
    if (!isFolkLimited(event) || specOf(event)) folkBad++;
    if (front && (front.suspension !== tops.suspension || front.drivetrain !== tops.drivetrain)) {
      folkRivals++;
    }
    for (const id of new Set(rawPoolOf(event).map(roadIdOf))) {
      const stock = stockLevels(id), limit = carLimitOf(event, id);
      if (!stock) continue;
      if (limit.engine !== LEVEL_MAX || limit.body !== LEVEL_MAX
        || limit.suspension < stock.suspension || limit.drivetrain < stock.drivetrain
        || (fitsBracket(event, id, stock) && !fitsEvent(event, id, stock))) folkBad++;
      const high = { ...stock, suspension: Math.min(LEVEL_MAX, limit.suspension + 1) };
      if (high.suspension > limit.suspension && fitsEvent(event, id, high)) folkOver++;
    }
  }
  check('folk races: SUSPENSION and DRIVETRAIN limited as the rivals, stock cars never refused',
    folks.length > 0 && !folkBad && !folkOver && !folkRivals, folks.length + ' events, '
    + folkBad + ' bad, ' + folkOver + ' over fit, ' + folkRivals + ' rivals differ');
}

const off = spawnSync(process.execPath, ['tools/statlimitscheck.mjs'], { encoding: 'utf8',
  env: { ...process.env, STATLIMITSOFF: '1', STATLIMITS: '', OWNLIMITS: '' } });
process.stdout.write(off.stdout + off.stderr);
check('the switch-off run', off.status === 0);
if (!FIX.ownlimits) {
  const own = spawnSync(process.execPath, ['tools/statlimitscheck.mjs'], { encoding: 'utf8',
    env: { ...process.env, OWNLIMITS: '1' } });
  process.stdout.write(own.stdout + own.stderr);
  check('the own-limits run', own.status === 0);
}
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
