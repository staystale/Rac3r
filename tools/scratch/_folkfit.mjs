// _folkfit.mjs - which of the folk race's road cars may enter it, over ENGINE and BODY levels.
const ev = await import('../../src/story/events.ts');
const cls = await import('../../src/carclass.ts');
const folk = ev.EVENTS.find((one) => one.id === 'folk-friday');
for (const carId of folk.roadCars) {
  const good = [];
  for (let engine = 0; engine <= 10; engine++) {
    for (let body = 0; body <= 10; body++) {
      for (const all of [0, 1]) {
        const levels = all ? { engine, body, tyres: body, brakes: body, chassis: body } : { engine, body };
        if (ev.fitsEvent(folk, carId, levels)) good.push(`e${engine}b${body}${all ? '+' : ''}`);
      }
    }
  }
  const top = cls.racingClassOf(carId, { engine: 5, body: 5 });
  console.log(carId, 'fits at', good.length, good.slice(0, 4).join(' '), '| class at 5/5',
    top && `${top.family}/${top.type} ${top.band}`);
}
