// _tyrebalance.mjs - the tyre range's balance: the best tyre by surface and wetness, and the tyres
// another one beats everywhere for no more money.
const { TYRES } = await import('../../src/cars.ts');
const { TYRE_USE, usesOf } = await import('../../src/tyreuse.ts');
const { setPrice } = await import('../../src/story/tyrebuy.ts').catch(() => ({}));
const SURF = ['tarmac', 'wet', 'gravel', 'dirt', 'grass', 'mud', 'sand', 'snow', 'ice'];
const sold = TYRES.filter((tyre) => usesOf(tyre.id).length);
const cost = (tyre) => setPrice ? setPrice(tyre.id) : tyre.price;
const wear = (tyre) => tyre.wearK ?? 1;
console.log(sold.length, 'tyres'); console.log('id'.padEnd(16), 'price', 'wear', SURF.map((s) => s.slice(0, 5).padStart(6)).join(''), ' fits');
for (const tyre of [...sold].sort((a, b) => usesOf(a.id)[0].localeCompare(usesOf(b.id)[0]) || cost(a) - cost(b))) {
  console.log(tyre.id.padEnd(16), String(cost(tyre)).padStart(5), wear(tyre).toFixed(2), SURF.map((s) => (tyre.grip[s] ?? 1).toFixed(2).padStart(6)).join(''), usesOf(tyre.id).join('+'), '|', (tyre.fits || ['(own)']).join('/'), tyre.punct ?? '');
}
const shares = (a, b) => (b.fits || []).every((fit) => (a.fits || []).includes(fit));
console.log('\nBEATEN EVERYWHERE by a tyre that costs no more, fits all the same cars, wears no faster:');
for (const tyre of sold) {
  const by = sold.filter((other) => other !== tyre && shares(other, tyre) && cost(other) <= cost(tyre)
    && wear(other) <= wear(tyre) && SURF.every((s) => (other.grip[s] ?? 1) >= (tyre.grip[s] ?? 1)));
  if (by.length) console.log(' ', tyre.id, '<', by.map((o) => o.id).join(', '));
}
console.log('\nBEATEN ON WHAT IT IS FOR by one that costs no more (same cars):');
const FOR = { dry: ['tarmac'], wet: ['wet'], gravel: ['gravel'], dirt: ['dirt'], mud: ['mud'], sand: ['sand'], snow: ['snow'], mix: SURF };
for (const tyre of sold) for (const use of usesOf(tyre.id).slice(0, 1)) {
  const mean = (t) => FOR[use].reduce((sum, s) => sum + (t.grip[s] ?? 1), 0) / FOR[use].length;
  const by = sold.filter((other) => other !== tyre && shares(other, tyre) && cost(other) <= cost(tyre) && mean(other) >= mean(tyre));
  if (by.length) console.log(' ', tyre.id, use, mean(tyre).toFixed(2), '£' + cost(tyre), '<', by.map((o) => `${o.id} ${mean(o).toFixed(2)} £${cost(o)} wear ${wear(o)}`).join('; '));
}
for (const cls of ['road', 'gt', 'rally', 'offroad', 'touring', 'single']) {
  const mine = sold.filter((t) => (t.fits || []).includes(cls));
  console.log('\nBEST for', cls, `(${mine.length})`);
  for (let wetPct = 0; wetPct <= 100; wetPct += 20) {
    const at = (t) => t.grip.tarmac + (t.grip.wet - t.grip.tarmac) * wetPct / 100;
    const top = [...mine].sort((a, b) => at(b) - at(a)).slice(0, 3);
    console.log('  road', wetPct + '% wet:', top.map((t) => `${t.id} ${at(t).toFixed(2)}`).join(', '));
  }
  for (const s of SURF.slice(2)) console.log('  ' + s + ':', [...mine].sort((a, b) => (b.grip[s] ?? 1) - (a.grip[s] ?? 1)).slice(0, 3).map((t) => `${t.id} ${(t.grip[s] ?? 1).toFixed(2)} £${cost(t)}`).join(', '));
}
