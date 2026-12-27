// _limits.mjs - inside an event's ENGINE and BODY limit, which upgrades still shut a car out?
const { EVENTS, limitOf, rawPoolOf, fitsEvent, fitsBracket } = await import('../../src/story/events.ts');
const { stockLevels, LEVEL_MAX } = await import('../../src/carlevels.ts');
const { racingClassOf, classLabel } = await import('../../src/carclass.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
let pairs = 0, clean = 0, shutPairs = 0, gaps = 0, none = 0;
const rows = [];
for (const event of EVENTS) {
  if (event.coming) continue;
  const limit = limitOf(event);
  if (!limit) { none++; rows.push([event.id, 'NO LIMIT RULE', event.roadCars ? 'road cars' : '']); continue; }
  const shut = [];
  for (const carId of rawPoolOf(event)) {
    const stock = stockLevels(roadIdOf(carId));
    if (!stock) continue;
    pairs++;
    let isShut = false, hasGap = false; const out = [];
    for (const other of [null, 10]) {
      const base = other ? Object.fromEntries(Object.keys(stock).map((key) => [key, other])) : stock;
      for (let body = stock.body; body <= limit.body; body++) {
        let lost = false;
        for (let engine = stock.engine; engine <= limit.engine; engine++) {
          const levels = { ...base, engine, body };
          const ok = fitsBracket(event, carId, levels);
          if (!ok) { if (!isShut) { const own = racingClassOf(carId, levels); out.push('E' + engine + ' B' + body + (other ? ' others 10' : '') + ' -> ' + (own ? own.family + ' ' + classLabel(own) : 'none')); } isShut = true; lost = true; }
          else if (lost) hasGap = true;
        }
      }
    }
    if (isShut) { shutPairs++; shut.push(carId + ' (stock E' + stock.engine + ' B' + stock.body + ') ' + out[0]); } else clean++;
    if (hasGap) gaps++;
  }
  rows.push([event.id, 'E' + limit.engine + ' B' + limit.body, 'pool ' + rawPoolOf(event).length, 'shut inside limit ' + shut.length, shut.slice(0, 2).join(' ; ')]);
}
rows.forEach((row) => console.log(row.join(' | ')));
console.log({ pairs, clean, shutPairs, gaps, eventsWithoutRule: none, LEVEL_MAX });
