// cn-bays.mjs - lists the Test Centre's bays with their parked cars (to choose the missions' bays)
import { baysOf, fillBays } from '../../src/world/levels/tcbays.ts';
import { ALL_ROWS, FULL_SHARE } from '../../src/world/levels/tcparks.ts';
const bays = baysOf(ALL_ROWS);
fillBays(bays, FULL_SHARE, 31);
const lot = process.argv[2];
bays.forEach((b, i) => { if (b.lot === lot) console.log(i, b.x.toFixed(2), b.y.toFixed(2), b.heading.toFixed(2), b.len, b.wid, b.kind, b.carId || '-'); });
