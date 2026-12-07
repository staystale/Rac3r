process.env.DAKAR = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
setLevel('dakar-1');
const f = world.LEVEL.groundField;
const t0 = performance.now(); let runs = 0, prev = null;
for (let cy = 0; cy < 64; cy++) { let last = null; for (let cx = 0; cx < 64; cx++) { const id = f.idAt(cx * 0.5 + 100, cy * 0.5 + 100); if (id !== last) runs++; last = id; } }
console.log('one 32 m chunk: idAt x4096', (performance.now() - t0).toFixed(1), 'ms; runs (all materials)', runs, 'anchors', f.spec.anchors.length);
