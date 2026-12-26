// n28-blendtable.mjs - ?fieldblend's fields as dealt, no racing: every event with rivals at some
// reps, its card words, and each driver's level, point, pace, skill, mistake chance and build.
//   node tools/scratch/n28-blendtable.mjs [REP,REP] [EVENT]   (an event: driver by driver)
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
process.env.FIELDBLEND = '1';
const [reps = '5,102,350,600,1000', only] = process.argv.slice(2);
const { EVENTS } = await import('../../src/story/events.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const { frontOf } = await import('../../src/story/frontrunners.ts');
const B = await import('../../src/story/fieldblend.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { rampTune } = await import('../../src/story/careerramp.ts');
for (const event of EVENTS.filter((each) => each.rivals && (!only || each.id === only))) {
  for (const rep of reps.split(',').map(Number)) {
    const seed = dealSeedOf(event.id, 1, 0), front = frontOf(event, 1, 2, rep), blend = B.blendOfField(event, rep, seed, front.slots);
    const again = JSON.stringify(B.blendOfField(event, rep, seed, front.slots)) === JSON.stringify(blend);
    console.log(event.id.padEnd(24), String(event.rivals).padStart(2), 'rep', String(rep).padStart(4), B.blendWords(blend), again ? '' : 'NOT THE SAME TWICE', blend.some((each) => each.level === 'ROOKIES') ? '' : 'NO ROOKIE');
    if (!only) continue;
    const tune = { ...rampTune(2, rep, seed, 0, true), kinds: B.blendDials(event, 2, rep, blend) };
    front.slots.forEach((at) => { tune.kinds[at] = { ceiling: 0 }; });
    blend.map((each, i) => ({ ...each, i, traits: aiTraits(2, i, event.rivals, seed, tune) })).sort((one, two) => two.point - one.point).forEach(({ level, point, manner, i, traits: t }) => console.log('   ', String(i).padStart(2), (front.slots.includes(i) ? 'FRONT' : level).padEnd(10), point.toFixed(2), (manner ?? '').padEnd(11), 'pace', t.pace.toFixed(3), 'plan x', t.paceK, 'skill', t.skill.toFixed(2), 'mistake', t.mistake.toFixed(3), 'aggr', t.aggression.toFixed(2), 'def', t.defence.toFixed(2), t.persona));
  }
}
