// tyresizes.mjs - the contact radius (m) of every kind of single tyre and the diameter drawn,
// with and without ?realtyres: [REALTYRES=1] node tools/tyresizes.mjs
import { FLAT_RADIUS_M, STACK_RADIUS_M, TYRE_DIA_M } from '../src/core/tyresize.ts';
import { FIX } from '../src/core/fixes.ts';

const real = FIX.realtyres, PPM = 17.3;
// sprite outer radii, px: stack 8.2, flat / rolling-on-rim 7.2 (today); the real tyre otherwise
const drawn = (px) => (real ? TYRE_DIA_M : 2 * px / PPM).toFixed(2);
console.log(real ? 'WITH ?realtyres' : 'TODAY');
console.log(`  tyre stack, bare stack     drawn ${drawn(8.2)} m  contact ${STACK_RADIUS_M} m`);
console.log(`  tyre on its rim, bare tyre drawn ${drawn(7.2)} m  contact ${FLAT_RADIUS_M} m`);
console.log(`  rolling tyre (burst stack) long ${real ? TYRE_DIA_M : (15 / PPM).toFixed(2)} m  contact ${FLAT_RADIUS_M} m`);
console.log(`  thrown wheel: its car's own size, contact ${real ? 'half of it' : FLAT_RADIUS_M + ' m'}`);
process.exit(0);
