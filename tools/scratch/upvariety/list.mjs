import { ROSTER } from '../../../src/cars.ts';
import { stockLevels, engineKindOf, engineLitresOf, peakPowerKw } from '../../../src/carlevels.ts';
import { carClassOf, classLabel } from '../../../src/carclass.ts';
for (const r of ROSTER) {
  const s = stockLevels(r.id);
  console.log([r.id, r.name, classLabel(carClassOf(r.id)), engineKindOf(r.id), engineLitresOf(r.id), Math.round(peakPowerKw(r.curve)), r.mass, r.drive>=0.99?'F':r.drive<=0.01?'R':'4', s.engine+''+s.body+s.suspension+s.drivetrain+s.quality].join('|'));
}
