// _carlimits.mjs EVENT CAR [engine body others] - a car's own map of allowed ENGINE and BODY in an event
const { EVENTS, limitOf, fitsEvent } = await import('../../src/story/events.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { CAR_CLASSES } = await import('../../src/carclass.ts');
const [eventId, carWord] = process.argv.slice(2);
const event = EVENTS.find((each) => each.id === eventId), limit = limitOf(event);
const ids = [...new Set(CAR_CLASSES.flatMap((each) => each.cars))].filter((id) => id.includes(carWord));
console.log(event.id, limit, ids.join(' '));
for (const id of ids) {
  const stock = stockLevels(roadIdOf(id));
  if (!stock) continue;
  for (const other of [null, 6, 10]) {
    const base = other ? Object.fromEntries(Object.keys(stock).map((key) => [key, Math.max(stock[key], other)])) : stock;
    const line = (key, fixed) => Array.from({ length: 10 }, (unused, at) =>
      (fitsEvent(event, id, { ...base, ...fixed, [key]: at + 1 }) ? 'o' : 'x')).join('');
    console.log(id, 'others', other ?? 'stock', '| ENGINE at body 4', line('engine', { body: 4 }), 'at body 7', line('engine', { body: 7 }), '| BODY at engine 6', line('body', { engine: 6 }), 'at stock engine', line('body', { engine: stock.engine }));
  }
}
