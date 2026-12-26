import { startSlotByRep } from '../../src/story/gridplace.ts';
import { dealSeedOf } from '../../src/story/eventrun.ts';
import { frontOf } from '../../src/story/frontrunners.ts';
import { EVENTS } from '../../src/story/events.ts';
const e = EVENTS.find((x) => x.id === 'banger-bash');
for (const rep of [20, 100]) for (const s of [0, 1, 2]) { const seed = dealSeedOf(e.id, s, 0); const p = startSlotByRep('lower', rep, e.rivals, seed); const f = frontOf(e, s); console.log('rep', rep, 'season', s, 'player slot', p, 'of 0..' + e.rivals, 'front rival places', f.slots.join(',')); }
