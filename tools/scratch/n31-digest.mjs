// n31-digest.mjs - a digest of every rival livery with ?ranklooks off (run on the base and on the
// branch: the two lines must be equal). node tools/scratch/n31-digest.mjs
import { createHash } from 'node:crypto';
for (const name of ['STICKERS', 'RIVALLOOKS', 'STORY', 'STORYEVENTS', 'MOREEVENTS', 'RIVALMIX2',
  'FRONTRUNNERS', 'REPLADDER', 'CARS26', 'CARS27', 'MORECIRCUITS']) process.env[name] = '1';
const R = await import('../../src/rivallooks.ts');
const G = await import('../../src/game/grid.ts');
const { game, shared } = await import('../../src/game/state.ts');
const E = await import('../../src/story/events.ts');
const S = await import('../../src/stickers.ts');
const { setActiveLevel } = await import('../../src/world/state.ts');
const { DRIVER_NAMES } = await import('../../src/drivernames.ts');
S.setStickersOn(true);
const hash = createHash('sha256');
for (const name of DRIVER_NAMES) for (const type of ['rookie', 'amateur', 'pro']) {
  for (const scene of ['street', 'banger', 'club', 'big']) {
    const body = R.favouritesOf(name, type)[0];
    hash.update(JSON.stringify(R.liveryOf({ name, type, scene, carId: 'hatch-fwd' }, body)));
  }
}
setActiveLevel({ id: 'stub' });
shared.aiCarMode = 'class';
shared.aiDiff = 2;
for (const event of E.EVENTS.filter((each) => each.rivals && each.venues.length)) {
  for (let seed = 1; seed <= 4; seed++) {
    game.car = { spec: { id: 'fiester-mk7', num: 7, paint: '#c8342a' }, levels: null };
    shared.aiPool = E.poolOf(event);
    shared.aiTypes = null;
    hash.update(JSON.stringify(G.dealFieldAgain(event.rivals, seed * 7919).liveries));
  }
}
console.log('DIGEST ' + hash.digest('hex'));
