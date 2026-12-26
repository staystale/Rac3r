// prints the ?moreevents rows: rounds, laps, pool, pace spread, fee and prize (n27-events)
const E = await import('../../src/story/events.ts');
const { MORE_EVENTS, BIGGER_GRIDS } = await import('../../src/story/moreevents.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { LEVELS } = await import('../../src/world/levels/index.ts');
const ids = new Set(LEVELS.map((l) => l.id));
const ids2 = new Set(MORE_EVENTS.map((e) => e.id).concat(Object.keys(BIGGER_GRIDS)));
for (const e of E.EVENTS.filter((x) => ids2.has(x.id))) {
  const pool = E.poolOf(e), raw = E.rawPoolOf(e);
  const kw = pool.map(E.kwPerTonneOf).filter((v) => v !== null).sort((a, b) => a - b);
  const m = E.eventMoney(e, e.rep);
  console.log([e.id, e.kind, 'rep' + e.rep, 'grid' + (e.rivals + 1), e.venues.length + 'r',
    e.venues.map((v) => (ids.has(v) ? '' : '!') + v + ':' + E.lapsOf(e, v)).join(','),
    'pool' + pool.length + '/' + raw.length, 'kwt ' + Math.round(kw[0]) + '-' + Math.round(kw[kw.length - 1]),
    'fee' + m.fee, 'win' + m.pay.ladder[0], 'bonus' + m.bonus, 'last' + m.pay.ladder.at(-1), 'paid' + m.pay.ladder.length].join(' | '));
}
