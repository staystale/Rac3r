// _dakarbuild.mjs: builds the Dakar stages headless: size, counts, build ms
import { buildDakar, DAKAR_STAGES } from '../../src/dakar.ts';
for (const stage of DAKAR_STAGES) {
  const t0 = performance.now();
  const level = buildDakar(stage);
  const ms = performance.now() - t0;
  const count = (kind) => level.dakar.landmarks.filter((lm) => lm.kind === kind).length;
  console.log(stage.id, 'build', ms.toFixed(0), 'ms; stage km', (level.stage.finish / 1000).toFixed(2),
    'gates', level.dakar.gates.length, 'floor', level.floor, 'props', level.props.length,
    'cones', level.cones.length, 'zones', level.zones.length, 'bumps', level.bumps.length,
    'solids', level.solids.length, 'landmarks', ['dunes', 'village', 'well', 'butte', 'hoodoo', 'arch', 'rocks'].map((k) => k + ':' + count(k)).join(' '),
    'bounds', Object.values(level.dakar.bounds).map(Math.round).join(','));
}
