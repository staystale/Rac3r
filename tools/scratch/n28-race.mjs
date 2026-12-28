// n28-race.mjs - STORY EVENT ROUNDS RACED HEADLESS with a stand-in player in the owner's own cars,
// the field dealt as the game deals it (menu/eventcard.ts, game/grid.ts): the pool, the front
// runners, the mix by rep, the levels, the tyres each driver fits (?aityres), the start slot. The
// race loop is n25-evrace.mjs's (full contact, wake, damage). Dry, wear on, no joker laps, no fuel.
//   env: the link's switches (n28-env.sh, or set here from n28-link.mjs)
//   node tools/scratch/n28-race.mjs EVENT[,EVENT] CAR[,CAR] REP[,REP] [WHO[,WHO]] [SEEDS] [TYRE[,TYRE]]
//     CAR  kar | coarsa (the owner's levels) | any roster id (stock levels)
//     WHO  weak | middling | strong (the AI at the difficulties 1, 2, 4, one persona)
//     TYRE pre-spun by default
//   env: CONC (4) children, DIFF (2, the owner's), MAX_S: no new race is begun after so long
//        FROM: the first seed (0), to go on from an unfinished run
//        VENUES=id[,id]: each race on these tracks instead of its round's own, the same field
//        WEAR=a,b,c,d the set's wear at the start; SOLO=1: the player's car alone, 3 laps
// Prints one JSON line a race, then a table a cell. A hill or a stage is a solo run for each car.
import { spawn } from 'node:child_process';
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
// BLEND=1: with ?fieldblend; EVEN=1: and ?evenfront
process.env.FIELDBLEND = process.env.BLEND ? '1' : '0';
process.env.ALLBLEND = process.env.ALL ? '1' : '0';
// STATLIMITS=1: with what it needs
if (process.env.STATLIMITS) process.env.CLEARCARDS = process.env.CLEARLIMITS = '1';
const CARS = { kar: ['fjord-kar', { engine: 6, body: 4, suspension: 6, drivetrain: 5, quality: 6 }],
  // (the cars at an event's middling build and at its limit: id@engine/body/suspension/drivetrain/quality)
  coarsa: ['coarsa-c', { engine: 4, body: 4, suspension: 4, drivetrain: 5, quality: 5 }] };
// (your stand-in: middling drives as a PRO, expert as an EXPERT, strong as the hardest difficulty; quick is strong with OWNGRIP more tyre grip, a human quicker than any rival alone: a measuring aid, no part of the game)
const OWNGRIP = +(process.env.OWNGRIP || 1.08), WHO = { weak: 1, middling: 2, expert: 3, strong: 4, quick: 4 }, PERSONA_SEED = 4, DIFF = +(process.env.DIFF || 2);
const [events, cars, reps, whos = 'weak,middling,strong', seeds = '5', tyres = 'pre-spun'] = process.argv.slice(2);
// SETS=today,now,83/-,... (today: ?fieldblend off, now: the event's own row): each race once per setting of the blended cars, front/rest in kW per tonne
const SETS = (process.env.SETS || 'now').split(',');
// a car as id@engine/body/suspension/drivetrain/quality is raced at those levels
for (const car of cars.split(',')) if (car.includes('@')) {
  const [id, given] = car.split('@'), [engine, body, suspension, drivetrain, quality] = given.split('/').map(Number);
  CARS[car] = [id, { engine, body, suspension, drivetrain, quality }];
}
const jobs = [];
for (const event of events.split(',')) for (const car of cars.split(',')) for (const rep of reps.split(','))
  for (const tyre of tyres.split(',')) for (let nth = +(process.env.FROM || 0); nth < +seeds; nth++) for (const who of whos.split(',')) for (const set of SETS)
    for (const at of (process.env.VENUES || '-').split(',')) jobs.push({ event, car, rep: +rep, who, nth, tyre, set, at });
const CONC = +(process.env.CONC || 4), T0 = Date.now(), MAX_S = +(process.env.MAX_S || 100000);

if (process.env.CHILD === undefined) {
  const rows = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(CONC, jobs.length) }, () => new Promise((done) => {
    const child = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, CHILD: '1' }, stdio: ['pipe', 'pipe', 'inherit'] });
    const give = () => { if (next < jobs.length && (Date.now() - T0) / 1000 < MAX_S) child.stdin.write(next++ + '\n'); else child.stdin.end(); };
    let kept = '';
    child.stdout.on('data', (data) => {
      kept += data;
      const lines = kept.split('\n'); kept = lines.pop();
      for (const line of lines) {
        if (line.startsWith('ROW ')) { rows.push(JSON.parse(line.slice(4))); console.log(line); }
        if (line === 'READY') give();
      }
    });
    child.on('exit', done); give();
  })));
  const mean = (list) => { const good = list.filter((each) => each != null && isFinite(each)); return good.length ? good.reduce((sum, each) => sum + each, 0) / good.length : NaN; };
  const cells = {};
  for (const row of rows) (cells[[row.event, row.car, row.tyre, 'rep' + row.rep, row.who, row.set, row.venue].join(' ')] ||= []).push(row);
  console.log('cell | n | place mean (each) of field | start mean | gained | gap to winner s/lap | own best lap | front best | rest best | best lap % off the front | big hits | resets | repairs | wear a race | race s');
  for (const [cell, list] of Object.entries(cells)) console.log(['CELL ' + cell, list.length,
    mean(list.map((r) => r.place)).toFixed(1) + ' (' + list.map((r) => r.place).join(' ') + ') of ' + list[0].field, mean(list.map((r) => r.slot)).toFixed(1),
    mean(list.map((r) => r.slot - r.place)).toFixed(1), mean(list.map((r) => r.gapLap)).toFixed(2), mean(list.map((r) => r.best)).toFixed(1),
    mean(list.map((r) => r.frontBest)).toFixed(1), mean(list.map((r) => r.restBest)).toFixed(1), mean(list.map((r) => (r.best / r.frontBest - 1) * 100)).toFixed(1),
    mean(list.map((r) => r.big)).toFixed(1), mean(list.map((r) => r.resets)).toFixed(1), mean(list.map((r) => r.bill)).toFixed(0),
    mean(list.map((r) => r.wearMax)).toFixed(3), mean(list.map((r) => r.fin)).toFixed(0)].join(' | '));
  // the ladder of each race: its rivals by best lap; first to last, the biggest hole
  console.log('LADDER cell | race | first | last | gap | biggest hole | passes (yours) | big hits, resets, whole field | laps by kind');
  for (const row of rows) {
    const laps = row.ladder.map((each) => each.split(' ')).filter((each) => each[0] !== '-' && each[1] !== 'YOU').map((each) => +each[0]);
    const hole = Math.max(...laps.slice(1).map((lap, i) => lap - laps[i]));
    console.log(['LADDER ' + [row.event, row.venue, row.car, 'rep' + row.rep, row.who].join(' '), row.nth, laps[0], laps.at(-1), (laps.at(-1) - laps[0]).toFixed(1), hole.toFixed(1), row.passes + ' (' + row.myPasses + ')', row.bigAll + ', ' + row.resetsAll, 'rank ' + row.rank + (row.clean ? ' CLEAN' : ''),
      row.ladder.map((each) => { const [lap, kind] = each.split(' '); return lap + (kind === 'YOU' ? 'YOU' : kind[0]); }).join(' ')].join(' | '));
  }
  console.log('RACES', rows.length, 'of', jobs.length, 'in', ((Date.now() - T0) / 1000).toFixed(0), 's');
  process.exit(0);
}

let state = 1;
Math.random = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { lapReadOf } = await import('../lib/lapread.mjs');
const { carContact } = await import('../../src/contact.ts');
const { clampWorld } = await import('../../src/world/crossings.ts');
const { sameLevel } = await import('../../src/world/crossinggeo.ts');
const { wakeStep } = await import('../../src/physics/wake.ts');
const { hit, repair, tooInjured } = await import('../../src/damage.ts');
const { firstFree, lapStepBack } = await import('../../src/game/resetspot.ts');
const { clearOfUnder } = await import('../../src/world/trackunder.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { tuneOf } = await import('../../src/ai/tune.ts');
const { rampTune } = await import('../../src/story/careerramp.ts');
const { EVENTS, poolOf, lapsOf, fitsEvent } = await import('../../src/story/events.ts');
const { dealSeedOf, gridSlotOf } = await import('../../src/story/eventrun.ts');
const { startSlotByRep, rivalLine } = await import('../../src/story/gridplace.ts');
const { seededRandom } = await import('../../src/story/storyday.ts');
const { frontOf, frontClimbAt } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor, carsByDriver } = await import('../../src/game/aiupgrades.ts');
const { uniqueModels } = await import('../../src/game/gridlook.ts');
const { heatOf, rivalDialsOfField, kindsByRep } = await import('../../src/story/rivalmix2.ts');
const { withBlendCars, withGradedCars, blendDials, blendOfField, blendWords } = await import('../../src/story/fieldblend.ts');
const { stockLevels, levelMods, faultMods } = await import('../../src/carlevels.ts');
const { steerLockOf } = await import('../../src/levelspec.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { canBeRival } = await import('../../src/carclass.ts');
const { applyTyre, fittedTyre, ROSTER } = await import('../../src/cars.ts');
const { conditionTyreFitter } = await import('../../src/ai/tyrechoice.ts');
const { hurtOf, repairCost } = await import('../../src/story/repairbill.ts');
const { lcg } = await import('../../src/core/random.ts');
const RESET_BACK = 4, RESET_ANG = 10 * Math.PI / 180;

/** The field's cars as game/grid.ts aiCarIds deals them. */
function deal(event, mine, seed, front) {
  const whole = front.pool ?? poolOf(event), others = whole.filter((id) => roadIdOf(id) !== roadIdOf(mine)), all = others.length ? others : whole;
  const pool = all.filter(canBeRival).length ? all.filter(canBeRival) : all, rnd = lcg(seed >>> 0), out = [];
  while (out.length < event.rivals) {
    const deck = pool.slice();
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    out.push(...deck);
  }
  const dealt = out.slice(0, event.rivals), quick = front.quick.filter((id) => canBeRival(id) && roadIdOf(id) !== roadIdOf(mine));
  front.slots.forEach((slot, order) => { if (quick.length && slot < event.rivals) dealt[slot] = quick[front.pick[order] % quick.length]; });
  const field = uniqueModels(dealt, pool, front.slots);
  return front.aims ? carsByDriver(field, front) : field;
}
// (plans: its driver uses the grip its SUSPENSION gives, as a player does and, with ?statlimits, a rival)
function build(id, levels, name, plans) {
  const car = makeCar(roadIdOf(id));
  car.spec = { ...car.spec, id: roadIdOf(id) + '#' + name };
  if (levels) { Object.assign(car.mods, levelMods(roadIdOf(id), levels), faultMods(levels)); Object.assign(car.spec, steerLockOf(roadIdOf(id), levels)); if (plans && car.mods.gripLat !== 1) car.spec.planGrip = car.mods.gripLat; }
  return car;
}
/** Spearman's rank correlation of pairs. */
function rankOf(pairs) {
  const ranks = (at) => { const order = pairs.map((pair, i) => i).sort((x, y) => pairs[x][at] - pairs[y][at]), out = []; order.forEach((i, rank) => { out[i] = rank; }); return out; };
  const one = ranks(0), two = ranks(1), n = pairs.length;
  return n > 2 ? +(1 - 6 * one.reduce((sum, rank, i) => sum + (rank - two[i]) ** 2, 0) / (n * (n * n - 1))).toFixed(2) : null;
}
const { carRangeOf } = await import('../../src/game/aiupgrades.ts');
const { paceFigure, partsWorth } = await import('../../src/story/carpace.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const isHurtNow = (car) => Object.values(hurtOf(car)).flat().reduce((sum, each) => sum + (+each || 0), 0) > 0.001;
/** Each car's race: its place at a third, two thirds and the flag, its build as a share of the way to the limit, the seconds it spent close behind another car (and behind one of a lower rank), its tries (nose level with the car ahead) and passes, places lost, put backs and near stops. */
function carsOf(track, all, order, front, laps) {
  const placeAt = (row, i) => !row ? null : 1 + row.filter((each) => each[0] > row[i][0]).length, level = (i) => (all[i].role === 'me' ? null : all[i].point);
  return all.map((f, i) => {
    const id = roadIdOf(f.id), ground = front.ground ?? 'tarmac', range = f.role === 'me' ? null : carRangeOf(front, f.id), figure = f.levels ? paceFigure(id, specAt(id, f.levels)?.kwPerTonne ?? 0, ground) * partsWorth(id, f.levels, ground) : null;
    let held = 0, slower = 0, tries = 0, made = 0, lost = 0, near = null, stops = 0, wasSlow = false;
    track.forEach((row, t) => {
      if (t < 3) return;
      const mine = row[i][0], ahead = row.map((each, j) => [each[0] - mine, j]).filter(([gap, j]) => j !== i && gap > 0).sort((x, y) => x[0] - y[0])[0];
      if (ahead && ahead[0] < 14) { held++; if (level(ahead[1]) !== null && f.point !== null && level(ahead[1]) < f.point - 0.02) slower++; }
      const before = track[t - 1];
      row.forEach((each, j) => { if (j === i) return; const was = before[j][0] > before[i][0], is = each[0] > mine; if (was && !is) made++; if (!was && is) lost++; });
      const close = ahead && ahead[0] < 4 ? ahead[1] : null;
      if (close !== null && close !== near) tries++;
      near = close;
      const isSlow = t > 6 && row[i][1] < 4; if (isSlow && !wasSlow) stops++; wasSlow = isSlow;
    });
    return { grid: f.grid, rank: f.rank, id, ups: f.levels ? [f.levels.engine, f.levels.body, f.levels.suspension, f.levels.drivetrain].join('/') : '', figure: figure && +figure.toFixed(2), stock: range && +range[0].toFixed(2), top: range && +range[1].toFixed(2), place: order.indexOf(f) + 1, third: placeAt(track[Math.floor(track.length / 3)], i), two: placeAt(track[Math.floor(track.length * 2 / 3)], i), best: f.laps.length ? +Math.min(...f.laps.slice(f.laps.length > 1 ? 1 : 0)).toFixed(2) : null, mean: f.laps.length ? +(f.laps.reduce((sum, lap) => sum + lap, 0) / f.laps.length).toFixed(2) : null, held, slower, tries, made, lost, fin: f.fin && +f.fin.toFixed(1), hurt: f.hurt || isHurtNow(f.car), resets: f.resets, stops, hard: f.big, laps };
  });
}
const RANK_ORDER = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
/** What the touches after the first 20 s come from: a knot (one of the two nearly stopped), a pass (the two change places within 5 s), and by the better driver or not; the rest is running side by side or nose to tail. And the first jam: how many cars nearly stopped, second by second. */
function causesOf(hits, track, all) {
  const out = { knot: 0, passBetter: 0, passWorse: 0, passYou: 0, alongside: 0, hardKnot: 0, hardPass: 0, hardAlongside: 0 }, pairs = new Set(), slow = track.map((row, at) => (at < 6 ? 0 : row.filter((each) => each[1] < 4).length));
  for (const [t, a, b, least, speed] of hits) {
    if (t < 20) continue;
    pairs.add(a * 100 + b);
    const from = track[Math.max(0, Math.floor(t) - 3)], to = track[Math.min(track.length - 1, Math.floor(t) + 5)], before = Math.sign(from[a][0] - from[b][0]), after = Math.sign(to[a][0] - to[b][0]), hard = speed > 6;
    if (least < 6) { out.knot++; if (hard) out.hardKnot++; continue; }
    if (before === after) { out.alongside++; if (hard) out.hardAlongside++; continue; }
    if (hard) out.hardPass++;
    const winner = after > 0 ? a : b, loser = after > 0 ? b : a;
    if (all[a].role === 'me' || all[b].role === 'me') out.passYou++;
    else if (RANK_ORDER.indexOf(all[winner].rank) > RANK_ORDER.indexOf(all[loser].rank)) out.passBetter++; else out.passWorse++;
  }
  const first = slow.slice(0, 90), jam = first.map((many, at) => (many >= 4 ? at : -1)).filter((at) => at >= 0);
  return { ...out, pairs: pairs.size, jamFrom: jam[0] ?? null, jamTo: jam.at(-1) ?? null, jamSeconds: jam.length, jamMost: Math.max(0, ...first), slowLater: slow.slice(90).reduce((most, many) => Math.max(most, many), 0) };
}
// (FRONT=.87: ?statlimits' early fields with their front there on the climb, the slowest where he was)
if (process.env.FRONT) { const { RANKED_BY_REP } = await import('../../src/story/fieldblend.ts'); for (const row of RANKED_BY_REP.slice(0, 3)) { const at = +process.env.FRONT; row.slowest = Math.min(1, row.slowest / at); row.front = at; } }
// (RANKSHARE=.6: their cars built that part of the way at every rep)
if (process.env.RANKSHARE) { const { RANK_BUILD } = await import('../../src/story/rankcars.ts'); for (const row of RANK_BUILD) row.share = +process.env.RANKSHARE; }
// (NORANKCARS=1: the better drivers' cars as before story/rankcars.ts, to compare)
if (process.env.NORANKCARS) { const { RANK_CARS } = await import('../../src/story/rankcars.ts'); for (const rank of Object.keys(RANK_CARS)) delete RANK_CARS[rank]; }
// (BUILDTOP=1: the front's cars built all the way to the limit; MORELAPS=1.6: so many times the laps)
if (process.env.BUILDTOP) { const { BUILD_BY_REP } = await import('../../src/story/fieldblend.ts'); for (const row of BUILD_BY_REP) row.front = +process.env.BUILDTOP; }
function race(job) {
  const event = EVENTS.find((each) => each.id === job.event);
  const rounds = event.venues.length, season = 1 + Math.floor(job.nth / rounds), round = job.nth % rounds, venue = job.at && job.at !== '-' ? job.at : event.venues[round];
  const seed = dealSeedOf(event.id, season, round), isStage = event.kind === 'hill' || event.kind === 'rally';
  state = (seed % 2147483646) + 1;
  L.setLevel(venue); L.clearWear();
  const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn, offLap = L.querySubtrack(sub, sp.x, sp.y).dist > sub.width / 2;
  const LAPS = process.env.SOLO ? 3 : Math.round(lapsOf(event, venue) * +(process.env.MORELAPS || 1)), goal = isStage ? L.LEVEL.stage?.finish ?? total - 5 : total * LAPS;
  const slot = isStage ? gridSlotOf(event.id, season, round, event.rivals) : process.env.SLOT ? Math.round(+process.env.SLOT * event.rivals) : startSlotByRep(event.ladder ? 'ladder' : 'lower', job.rep, event.rivals, seed, event.rep);
  let front = frontOf(event, season, slot, job.rep);
  const blend = process.env.BLEND && job.set !== 'today' ? blendOfField(event, job.rep, seed, front.slots) : null,
    named = blend ? blend.map((each) => each.level) : kindsByRep(event, job.rep, seed), kinds = blend ? blendDials(event, DIFF, job.rep, blend) : rivalDialsOfField(event, job.rep, seed);
  // (SET=front/rest, kW per tonne, - for none: the cars' figures tried, in place of the event's row)
  // (SET=x1.8: the front runners' figure as a multiple of the middle stock one)
  const tried = job.set?.[0] === 'x' ? { share: +job.set.slice(1) } : job.set && job.set !== 'now' ? Object.fromEntries(job.set.split('/').map((each, i) => [['front', 'rest'][i], each === '-' ? undefined : +each])) : undefined;
  const isGraded = blend && process.env.ALL && !tried?.front && !tried?.rest;
  if (blend) front = isGraded ? withGradedCars(event, front, blend, job.rep, tried?.share) : withBlendCars(event, front, blend, tried);
  // (PROAIM=.8: the front's cars are dealt from the class's best fifth and built to that figure, inside the same limits)
  if (process.env.PROAIM && isGraded) {
    const tops = poolOf(event).filter(canBeRival).map((entry) => [entry, carRangeOf(front, entry)?.[1] ?? 0]).sort((one, two) => one[1] - two[1]), aim = tops[Math.floor(+process.env.PROAIM * (tops.length - 1))][1];
    front = { ...front, aims: front.aims.map((each, i) => (front.slots.includes(i) ? aim : each)), quick: tops.filter(([, top]) => top >= aim).map(([entry]) => entry), pick: front.slots.map((unused, order) => front.pick[0] + order) };
  }
  if (!isGraded) front.slots.forEach((at) => { kinds[at] = { ceiling: frontClimbAt(job.rep), ...heatOf(event, job.rep) }; });
  const tune = { ...rampTune(DIFF, job.rep, seed, 0, true), kinds };
  const [myId, myLevels] = CARS[job.car] ?? [job.car, stockLevels(job.car)];
  // (FRONTS=1, with CLEAN=1: the field is every model a front runner may be dealt, one driver for all)
  if (process.env.FRONTS) front.slots = front.quick.map((unused, i) => i);
  const ids = process.env.FRONTS ? Array.from({ length: event.rivals }, (unused, i) => front.quick[i % front.quick.length]) : deal(event, myId, seed, front), fit = conditionTyreFitter(), all = [], tyresOut = [];
  // (SLOT=0..1: your start place, 0 pole, 1 last)
  // (RANKGRID=1: the rivals line up slowest first, as menu/eventcard.ts asks)
  // (STRAY=.5: the same rule, each rival up to that share of the line from its own place, to compare)
  const strayed = (points) => { const random = seededRandom(seed + 7919), out = []; points.map((point, i) => i).sort((one, two) => points[one] - points[two]).map((rival, at) => [rival, at + (random() * 2 - 1) * process.env.STRAY * points.length]).sort((one, two) => one[1] - two[1]).forEach(([rival], at) => { out[rival] = at; }); return out; };
  const lineRule = process.env.STRAY ? strayed : (points) => rivalLine(points, seed);
  const line = process.env.RANKGRID && blend && !isStage ? lineRule(blend.map(({ point }) => point)) : null;
  for (let grid = 0; grid <= event.rivals; grid++) {
    const isMe = grid === slot, stand = grid < slot ? grid : grid - 1, i = line && !isMe ? line.indexOf(stand) : stand;
    if (process.env.SOLO && !isMe || process.env.FRONTS && (isMe || i >= front.quick.length)) continue;
    const levels = isMe ? myLevels : frontLevelsFor(front, ids[i], seed, i), car = build(isMe ? myId : ids[i], levels, grid + 1, isMe || front.suspension !== undefined);
    const traits = isMe ? aiTraits(WHO[job.who], 0, 1, PERSONA_SEED, tuneOf(WHO[job.who])) : aiTraits(DIFF, process.env.FRONTS ? front.slots[0] : i, event.rivals, seed, process.env.FRONTS ? { ...tune, kinds: tune.kinds.map(() => ({ ceiling: 0 })) } : tune);
    const stock = fittedTyre(ROSTER.find((each) => each.id === String(car.spec.id).split('#')[0])).id;
    applyTyre(car.spec, isMe ? job.tyre : stock);
    if (!isMe) { fit(car.spec, car.mods, traits.skill, seed + (process.env.FRONTS ? 0 : i)); }
    if (isMe && process.env.WEAR) car.tyreWear = process.env.WEAR.split(',').map(Number);
    if (isMe && job.who === 'quick') { car.mods.gripLat *= OWNGRIP; car.mods.gripLong *= OWNGRIP; car.spec.planGrip = car.mods.gripLat; }
    const drv = createAIDriver(L.LEVEL, traits);
    if (!isMe) car.mods.power *= drv.traits.power ?? 1;
    const lat = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8)), at = isStage ? 0 : grid, side = isStage ? 0 : at % 2 ? lat : -lat, back = at * 7;
    if (offLap) { const c = Math.cos(sp.heading), s = Math.sin(sp.heading); reset(car, sp.x - c * back - s * side, sp.y - s * back + c * side, sp.heading); }
    else if (isStage) reset(car, sp.x, sp.y, sp.heading);
    else { const p = L.onTrack(sub, ((L.querySubtrack(sub, sp.x, sp.y).trackDist - back) % total + total) % total, side, {}); reset(car, p.x, p.y, p.rot); }
    const role = isMe ? 'me' : front.slots.includes(i) ? 'front' : 'rest';
    if (!isMe) tyresOut.push((role === 'front' ? '*' : '') + (car.spec.tyre?.id ?? 'pre-spun'));
    all.push({ touches: 0, touch20: 0, big20: 0, slow20: false, rank: isMe ? 'YOU' : blend?.[i].rank ?? named[i], role, point: isMe ? null : blend?.[i].point, grid: grid + 1, kind: isMe ? 'YOU' : role === 'front' ? 'FRONT' : named[i], car, drv, id: isMe ? myId : ids[i], levels, prog: null, lastQ: 0, laps: [], tl: 0, stuck: 0, resets: 0, big: 0, bill: 0, fin: null });
  }
  const isHurt = isHurtNow;
  const bill = (f) => { if (f.role === 'me') f.bill += repairCost(f.id, f.levels, hurtOf(f.car)); };
  const putBack = (f, field) => {
    const c = f.car, rec = f.lastOn || { dist: 0, off: 1 }, side = Math.sign(rec.off) || 1;
    let dist = isStage ? Math.max(0, rec.dist - RESET_BACK) : clearOfUnder(sub, (rec.dist - RESET_BACK + total) % total);
    const others = field.filter((o) => o !== f).map((o) => o.car);
    if (!isStage) dist = firstFree(dist, (at) => { const p = L.onTrack(sub, at, side * sub.width / 2, {}); return { x: p.x, y: p.y, heading: p.rot - side * RESET_ANG }; }, lapStepBack(sub), 0, { spec: c.spec, others });
    const p = L.onTrack(sub, dist, side * sub.width / 2, {});
    bill(f); f.hurt ||= isHurt(c); repair(c); reset(c, p.x, p.y, p.rot - side * RESET_ANG); f.drv.relocate(); f.stuck = 0; f.resets++;
    f.lastOn = { dist, off: side * (sub.width / 2 - 0.5) };
  };
  // (every touch, and each second every car's way along and speed: what the touches come from)
  const hitsLog = [], track = [];
  let passes = 0, myPasses = 0;
  const run = (field) => {
    let t = 0, touching = new Set(), stop = Infinity, order = null, nextLook = 10;
    const N = field.length, isDone = () => field.some((f) => f.role === 'me') ? field.find((f) => f.role === 'me').fin !== null : field.every((f) => f.fin !== null);
    while (t < 240 + (isStage ? 900 : LAPS * 150) && t < stop) {
      for (const f of field) {
        const c = f.car, vx = c.vx, vy = c.vy;
        if (L.LEVEL.crossings?.length) clampWorld(c, DT); else { L.barrierClamp(c); L.solidClamp(c); }
        hit(c, vx, vy, DT);
        L.applyGround(c, DT);
        step(c, f.drv.drive(c, DT, { cars: field.filter((o) => o !== f).map((o) => o.car), lap: Math.max(1, Math.floor((f.prog ?? 0) / total) + 1), laps: LAPS }), DT);
        f.stuck = Math.hypot(c.vx, c.vy) < 1 ? f.stuck + DT : 0;
        if (t > 6 && t < 25 && Math.hypot(c.vx, c.vy) < 4) f.slow20 = true;
        if (f.stuck > 3 || f.drv.state.giveUp || tooInjured(c)) putBack(f, field);
        const q = lapReadOf(L.LEVEL, sub, c) || { trackDist: NaN, dist: NaN };
        if (isFinite(q.dist) && q.dist <= sub.width / 2) f.lastOn = { dist: q.trackDist, off: (q.side === 'left' ? 1 : -1) * q.dist };
        if (isFinite(q.trackDist) && isFinite(q.dist)) {
          if (f.prog === null) f.prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist;
          else {
            let gone = q.trackDist - f.lastQ;
            // (a stage's cars start behind its line too, at the end of the loop it is laid on)
            if (gone > total / 2) gone -= total; if (gone < -total / 2) gone += total;
            const before = Math.floor(f.prog / total);
            f.prog += gone;
            if (!isStage && Math.floor(f.prog / total) > before && f.prog > 0) { if (before >= 0) f.laps.push(t - f.tl); f.tl = t; }
          }
          f.lastQ = q.trackDist;
        }
        if (f.fin === null && f.prog !== null && f.prog >= goal) { f.fin = t; if (f.role === 'me') f.wear = [...(c.tyreWear || [0, 0, 0, 0])]; }
      }
      if (N > 1) {
        wakeStep(field.map((f) => f.car));
        const v = field.map((f) => [f.car.vx, f.car.vy]), now = new Set();
        for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
          const A = field[a].car, B = field[b].car;
          if (Math.abs(A.x - B.x) > 7 || Math.abs(A.y - B.y) > 7 || !sameLevel(A, B)) continue;
          const speed = Math.hypot(A.vx - B.vx, A.vy - B.vy);
          if (!carContact(A, B)) continue;
          const key = a * 100 + b;
          if (!touching.has(key)) for (const f of [field[a], field[b]]) { f.touches++; if (f === field[a]) hitsLog.push([t, a, b, Math.min(Math.hypot(A.vx, A.vy), Math.hypot(B.vx, B.vy)), speed]); if (t < 20) f.touch20++; if (speed > 6) { f.big++; if (t < 20) f.big20++; } }
          now.add(key);
        }
        touching = now;
        field.forEach((f, i) => hit(f.car, v[i][0], v[i][1], DT));
      }
      if (N > 1 && Math.floor(t + DT) > Math.floor(t)) track.push(field.map((f) => [f.prog ?? 0, Math.hypot(f.car.vx, f.car.vy)]));
      t += DT;
      // (passes: neighbours that changed order since the last look, once a second)
      if (N > 1 && t >= nextLook) {
        nextLook = t + 1;
        const now = field.map((f, i) => i).filter((i) => field[i].prog !== null && field[i].fin === null).sort((x, y) => field[y].prog - field[x].prog);
        if (order) for (let i = 0; i < now.length; i++) for (let j = i + 1; j < now.length; j++) {
          if (order.indexOf(now[i]) <= order.indexOf(now[j])) continue;
          passes++;
          if (field[now[i]].role === 'me' || field[now[j]].role === 'me') myPasses++;
        }
        order = now;
      }
      // (a winner waits for the second car, to read the gap)
      if (isDone() && stop === Infinity) stop = N > 1 && field.filter((f) => f.fin !== null).length < 2 ? t + 40 : t;
    }
  };
  // (CLEAN=1: every car drives its laps alone, so a lap has no traffic and no hit in it)
  if (isStage || process.env.CLEAN) for (const f of all) run([f]); else run(all);
  if (process.env.FRONTS) return { ...job, venue, fronts: all.map((f) => [f.laps.length ? +Math.min(...f.laps).toFixed(1) : null, f.id, f.levels ? f.levels.engine + '/' + f.levels.body : '-', f.car.spec.tyre?.id ?? 'pre-spun'].join(' ')).sort((x, y) => parseFloat(x) - parseFloat(y)), ladder: [], place: 0, field: all.length };
  const me = all.find((f) => f.role === 'me'), others = all.filter((f) => f !== me);
  bill(me);
  const order = all.slice().sort((x, y) => (x.fin ?? Infinity) - (y.fin ?? Infinity) || (y.prog ?? 0) - (x.prog ?? 0));
  const start = { touch20: all.reduce((sum, f) => sum + f.touch20, 0) / all.length, big20: all.reduce((sum, f) => sum + f.big20, 0) / all.length, slow20: all.filter((f) => f.slow20).length, touches: all.reduce((sum, f) => sum + f.touches, 0) / all.length, bigs: all.reduce((sum, f) => sum + f.big, 0) / all.length,
    ranks: order.map((f, at) => f.rank + ' ' + f.grid + '>' + (at + 1)).join(', ') };
  start.causes = causesOf(hitsLog, track, all);
  start.cars = carsOf(track, all, order, front, LAPS);
  const place = 1 + others.filter((f) => f.fin !== null && (me.fin === null || f.fin < me.fin)).length;
  const firstOther = Math.min(...others.map((f) => f.fin ?? Infinity)), bestOf = (list) => { const best = list.flatMap((f) => isStage ? (f.fin ? [f.fin] : []) : f.laps.length ? [Math.min(...f.laps.slice(LAPS > 2 ? 0 : 0))] : []).sort((x, y) => x - y); return best.length ? best : [null]; };
  const mid = (list) => list[Math.floor(list.length / 2)];
  const wear = me.wear ?? [0, 0, 0, 0];
  return { ...job, venue, laps: LAPS, field: all.length, slot: slot + 1, place, fin: me.fin && +me.fin.toFixed(1),
    gapLap: me.fin === null || !isFinite(firstOther) ? null : +((me.fin - firstOther) / LAPS).toFixed(2), best: bestOf([me])[0], frontBest: bestOf(others.filter((f) => f.role === 'front'))[0],
    restBest: mid(bestOf(others.filter((f) => f.role === 'rest'))), big: me.big, resets: me.resets, bill: me.bill, wear: wear.map((each) => +each.toFixed(3)), wearMax: Math.max(...wear) - (process.env.WEAR ? Math.max(...process.env.WEAR.split(',').map(Number)) : 0), tyres: tyresOut.join(','), words: blend ? blendWords(blend) : '', passes, myPasses, start, bigAll: all.reduce((sum, f) => sum + f.big, 0) / 2, resetsAll: all.reduce((sum, f) => sum + f.resets, 0),
    // (the rivals put back on the track, and at the player's flag: a lap or more behind, standing still)
    putBack: others.filter((f) => f.resets).length, lapDown: others.filter((f) => f.fin === null && (f.prog ?? 0) < goal - total).length, still: others.filter((f) => f.fin === null && Math.hypot(f.car.vx, f.car.vy) < 1).length,
    clean: !!process.env.CLEAN, may: fitsEvent(event, roadIdOf(me.id), me.levels), refused: others.filter((f) => !fitsEvent(event, roadIdOf(f.id), f.levels ?? stockLevels(roadIdOf(f.id)))).map((f) => f.id + ' ' + (f.levels ? f.levels.engine + '/' + f.levels.body : 'stock')), rank: blend ? rankOf(all.filter((f) => f.role === 'rest' && f.laps.length).map((f) => [f.point, -Math.min(...f.laps)])) : null,
    builds: all.map((f) => f.grid + ':' + f.kind[0] + ' ' + f.id + ' ' + (f.levels ? f.levels.engine + '/' + f.levels.body : '-')).join(', '),
    ladder: all.map((f) => [isStage ? f.fin : f.laps.length ? Math.min(...f.laps) : null, f.kind, f.grid, f.id]).sort((x, y) => (x[0] ?? 999) - (y[0] ?? 999)).map(([lap, ...more]) => [lap ? +lap.toFixed(1) : '-', ...more].join(' ')) };
}
console.log('READY'.slice(0, 0));
let queue = '';
for await (const data of process.stdin) {
  queue += data;
  const lines = queue.split('\n'); queue = lines.pop();
  for (const line of lines) {
    const from = Date.now();
    try { console.log('ROW ' + JSON.stringify({ ...race(jobs[+line]), took: Math.round((Date.now() - from) / 1000) })); }
    catch (err) { console.error('FAIL', JSON.stringify(jobs[+line]), String(err.stack).slice(0, 400)); }
    console.log('READY');
  }
}
process.exit(0);
