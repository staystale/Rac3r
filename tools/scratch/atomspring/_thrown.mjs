import { wheelBits } from '../../../src/world/debris.ts';
for (const id of ['aerial-atomm', 'hatch-fwd'])
  for (const size of [0.1, 0.35, 0.5, 0.64, 0.7, 1]) {
    const car = { spec: { id, kind: id === 'aerial-atomm' ? 'atomm' : 'hatch', drive: 0 }, partSpawn: [], suspOff: [0, 0, 0, 0], heading: 0, x: 0, y: 0 };
    wheelBits(car, 2, size);
    console.log(id.padEnd(13), 'hit size', size, 'struts', car.partSpawn.filter((p) => p.kind === 'strut').length, 'all', car.partSpawn.map((p) => p.kind).join(','));
  }
