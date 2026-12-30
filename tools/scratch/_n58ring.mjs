// _n58ring.mjs - the mansion's ring drive against the longest vehicles that park there: the
// swept band of a vehicle whose front axle follows the ring's centre line (a walking-pace turn:
// the rear axle cuts in, the front corner swings out), measured against the fountain, the
// parterre hedges, the lamps and the parked rows. Kinematic bicycle model from the roster's
// wheelbase (lf + lr) and length; the steering needed is wheelbase / radius, against a 35 deg lock.
// node tools/scratch/_n58ring.mjs [radius m] [fountain radius m] [road width m]
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';

const RING = Number(process.argv[2] || 13), FOUNT = Number(process.argv[3] || 7);
const WIDE = Number(process.argv[4] || 5.5);
// the parterre hedges' nearest corner and the rows' nearest edge to the ring's middle, m
const HEDGE_AWAY = 17.95, ROW_AWAY = 21.5, LOCK_DEG = 35;
const IDS = ['transfit-lwb', 'routemonster', 'kamass-4326', 'skool-bus', 'mershady-citarro'];
const rows = ROSTER.filter((row) => CAR_VALUES[row.id])
  .filter((row) => row.len > 5.5).sort((one, two) => one.len - two.len);
console.log(`ring r ${RING} road ${WIDE} (edges ${RING - WIDE / 2}..${RING + WIDE / 2}) fountain r ${FOUNT}`);
for (const row of rows) {
  if (!IDS.includes(row.id) && row.len < 5.9) continue;
  const base = row.lf + row.lr, over = (row.len - base) / 2, half = row.wid / 2;
  const turnR = Math.sqrt(Math.max(0, RING * RING - row.lr * row.lr));
  const inner = turnR - half;
  const outer = Math.hypot(turnR + half, base + over);
  const lock = Math.atan(base / turnR) * 180 / Math.PI;
  console.log(`${row.id.padEnd(18)} len ${row.len.toFixed(1)} wb ${base.toFixed(2)} swept ${inner.toFixed(2)}..${outer.toFixed(2)}`
    + `  to fountain ${(inner - FOUNT).toFixed(2)}  to hedge ${(HEDGE_AWAY - outer).toFixed(2)}`
    + `  steer ${lock.toFixed(1)} of ${LOCK_DEG}`);
}
