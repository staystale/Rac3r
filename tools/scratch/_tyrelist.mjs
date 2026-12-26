// _tyrelist.mjs - every tyre's dry and wet road grip, best in the wet first.
const { TYRES } = await import('../../src/cars.ts');
const rows = TYRES.map((tyre) => ({ id: tyre.id, name: tyre.name, brand: tyre.brand, price: tyre.price,
  dry: tyre.grip.tarmac, wet: tyre.grip.wet, fits: (tyre.fits || []).join('/') }));
rows.sort((one, two) => (two.wet ?? 0) - (one.wet ?? 0));
for (const row of rows.slice(0, 26)) console.log(row.id.padEnd(16), String(row.name).padEnd(20), '£' + row.price,
  'dry', row.dry, 'wet', row.wet, row.fits);
for (const row of rows.filter((each) => /slick|soft|medium|hard/i.test(each.name))) console.log('SLICK', row.name, row.dry, row.wet);
