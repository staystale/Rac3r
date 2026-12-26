// which stock cars would the PLAIN specOf top (the rivals' top + 2) shut out of their own event?
Object.assign(process.env, { MORECIRCUITS: '1', STORYEVENTS: '1', STORY: '1' });
const E = await import('../../src/story/events.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const out = [];
for (const each of E.EVENTS) {
  const rule = E.specOf(each);
  if (!rule) continue;
  for (const carClass of E.bandClassesOf(each)) {
    for (const id of [...carClass.cars, ...(carClass.builds ?? [])]) {
      const stock = stockLevels(id.split(':')[0]);
      if (stock && (stock.engine > rule.engine.top || stock.body > rule.body.top)) {
        out.push(each.id + ':' + id + ' E' + stock.engine + '/B' + stock.body + ' top '
          + rule.engine.top + '/' + rule.body.top);
      }
    }
  }
}
console.log(out.length + ' stock cars over the plain top:\n' + out.join('\n'));
