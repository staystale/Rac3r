// _n38off.mjs - a hash of every event's dealt field with ?packstyle OFF (the dials by driver, the
// blend, the words), for comparing two commits: the hashes must be the same.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'onecard', 'clearcards', 'clearlimits', 'allblend',
  'statlimits'];
for (const name of SW) process.env[name.toUpperCase()] = '1';
delete process.env.PACKSTYLE;
const E = await import('../../src/story/events.ts');
const M = await import('../../src/story/eventmix.ts');
const R = await import('../../src/story/rivalmix2.ts');
const B = await import('../../src/story/fieldblend.ts');
const out = [];
for (const event of E.EVENTS) {
  out.push(event.id, E.mixWords(event.mix));
  for (const rep of [0, 150, 400, 800, 1300]) {
    for (const seed of [11, 4242]) {
      out.push(M.kindDialsOfField(event.mix, event.rivals, seed), R.rivalDialsOfField(event, rep,
        seed));
      const blend = B.blendOfField(event, rep, seed, [0]);
      out.push(blend, B.blendDials(event, 2, rep, blend), B.blendWords(blend));
    }
  }
}
const text = JSON.stringify(out);
console.log('OFFHASH', createHash('sha1').update(text).digest('hex'), text.length, E.EVENTS.length);
