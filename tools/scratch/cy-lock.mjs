// cy-lock.mjs - the steering lock ladder (?upvariety: UPVARIETY=1): lock by SUSPENSION level per car
const CL = await import('../../src/carlevels.ts');
const { levelSpecOf } = await import('../../src/levelspec.ts');
const { ROSTER } = await import('../../src/cars.ts');
const ids = (process.argv[2] || 'drift-s13,sylvya-s15,truenoh-ae86,saloon-rwd,hatch-fwd,wrz-awd,muscle-rwd,naffcar,tractor').split(',');
for (const id of ids) {
  const stock = CL.stockLevels(id); if (!stock) { console.log(id, 'no levels'); continue; }
  const row = ROSTER.find((r) => r.id === id);
  const out = [];
  for (let s = 1; s <= 10; s++) out.push(((levelSpecOf(id, { ...stock, suspension: s }).steerMax) ?? row?.steerMax ?? 0.56).toFixed(2));
  console.log(id.padEnd(16), 'drive', row?.drive, 'stock susp', stock.suspension, 'lock by SUSPENSION 1..10:', out.join(' '));
}
