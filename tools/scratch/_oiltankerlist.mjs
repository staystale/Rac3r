// _oiltankerlist.mjs - the TRAILER row and the highway tanker mix with and without ?oiltanker
// (OILTANKER=1 node tools/scratch/_oiltankerlist.mjs)
import { TRAILER_CHOICES } from '../../src/physics/trailer.ts';
import { pickTrailer } from '../../src/ai/trafficRig.ts';
let seed = 7;
const ctx = { rnd: () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; } };
const count = {};
for (let n = 0; n < 100000; n++) { const id = pickTrailer(ctx); count[id] = (count[id] || 0) + 1; }
console.log(TRAILER_CHOICES.map((choice) => choice.id).join(','));
console.log(JSON.stringify(count));
