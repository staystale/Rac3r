// _cargosnap.mjs - THE STRAP SNAP ON A HIGH LEAN (scratch; CARGO=1 CARGOMORE=1 CARGOLOOSE=1): each loaded trailer held
// 'tipping' at a share of its balance angle (physics/tip.ts: atan2(half track, CG height)) for 2 s, the load's state
// stepped by stepLoad: the lean that first breaks the straps, and the pieces gone after the second. node tools/scratch/_cargosnap.mjs
import { makeCar, reset } from '../../src/vehicle.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import { stepLoad } from '../../src/physics/cargoloose.ts';

for (const id of ['curtain', 'flatbed-pallets', 'flatbed-pipes', 'flatbed-container', 'haulage-logs', 'military-tarp', 'transporter-loaded']) {
  const row = {};
  for (const share of [0.4, 0.55, 0.65, 0.8, 0.95]) {
    const cab = makeCar('scanyah-r450'); reset(cab, 0, 0, 0);
    cab.trailerChoice = id === 'curtain' ? undefined : id; attachTrailer(cab);
    const trailer = cab.trailer, spec = trailer.spec;
    const balance = Math.atan2((spec.trackWidth || 1.5) / 2, spec.cg || 1.5);
    trailer.roll = { phase: 'tipping', phi: share * balance, w: 0, still: 0 };
    for (let tick = 0; tick < 240; tick++) stepLoad(cab, trailer, 1 / 120, Math.random);
    row[share] = trailer.load.broken ? 'SNAP(' + trailer.load.lost + ' of ' + trailer.load.pieces.length + ')' : 'holds';
  }
  console.log(id.padEnd(20), JSON.stringify(row));
}
