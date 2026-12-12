// _decksidenode.mjs - THE DECK ON A LYING TRAILER, node only (scratch): a loaded transporter on its side,
// every strap free: when does each car leave and from which row? node tools/scratch/_decksidenode.mjs [phi]
import { buildLoad } from '../../src/physics/cargoloose.ts';
import { stepDeck, leanOf, rowOf } from '../../src/physics/cargodeck.ts';

const phi = Number(process.argv[2] || 4.712);
const spec = { len: 13.6, wid: 2.55, mass: 19400, cargo: 'transporter-loaded', cg: 1.8 };
const body = { vx: 0, vy: 0, heading: 0, yawRate: 0, x: 0, y: 0, spec, roll: { phase: 'side', phi } };
body.load = buildLoad(spec);
for (const piece of body.load.pieces) piece.strap = 0;
let t = 0;
const lean = leanOf(body);
for (let step = 0; step < 600; step++, t += 1 / 120) {
  stepDeck(body, body.load.deck, 1 / 120, (piece, how) => {
    piece.aboard = false;
    console.log(t.toFixed(2), piece.carId, piece.deck, how, 'row', piece.across.toFixed(2), 'vc', (piece.vc || 0).toFixed(2), 'side', piece.side);
  });
}
console.log('lean', lean.toFixed(2), 'left', body.load.pieces.filter((p) => p.aboard).map((p) => `${p.carId}: cross ${p.cross?.toFixed(2)} row ${rowOf(p, lean).toFixed(2)}`));
