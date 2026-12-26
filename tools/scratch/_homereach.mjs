// How far each Story home is: every event raced once, cheapest rep first, at one steady place.
// REPLADDER=1 FIRSTRUN=1 STORY=1 STORYEVENTS=1 MORECIRCUITS=1 MOREEVENTS=1 node <this>
import { EVENTS } from '../../src/story/events.ts';
import { HOMES } from '../../src/story/homes.ts';
import { RIVALS_MAX, RIVALS_MIN, repAt } from '../../src/story/streetrace.ts';
const STEPS = process.argv[2]?.split(',').map(Number);
const START = 5, LICENCES = [[20, 15], [100, 25]]; // first run; advanced, then ARDS and its bonus
const live = EVENTS.filter((event) => !event.coming && event.rivals)
  .sort((one, two) => one.rep - two.rep);
const all = live.reduce((sum, event) => sum + event.venues.length, 0);
console.log(live.length + ' events, ' + all + ' races');
const places = { 'always 1st': () => 1, 'always 3rd': () => 3,
  'just top half': (field) => Math.ceil(field / 2), 'bottom half': (field) => field - 1 };
for (const [name, placeOf] of Object.entries(places)) {
  let rep = START, races = 0, events = 0, extra = 0;
  const todo = [...live], due = [...LICENCES], homes = HOMES.slice(1).map((home, at) => ({ ...home, rep: STEPS?.[at] ?? home.rep })), out = [];
  while (homes.length) {
    while (due.length && rep >= due[0][0]) rep += due.shift()[1];
    const at = todo.findIndex((event) => event.rep <= rep && (event.licence !== 'ards' || due.length === 0));
    if (at < 0) { if (++extra > 3000) break; rep += 2; continue; } // a street race or a run
    const event = todo.splice(at, 1)[0], field = event.rivals + 1;
    const hard = Math.min(1, (event.rivals - RIVALS_MIN) / (RIVALS_MAX - RIVALS_MIN) * 0.5);
    events++;
    for (const _ of event.venues) { rep += repAt(placeOf(field), field, hard); races++; }
    while (homes.length && rep >= homes[0].rep) out.push(homes.shift().id + ' after ' + events
      + ' events ' + races + ' races +' + extra + ' street/runs');
  }
  console.log(name + ': ' + out.join(' | ') + ' | left ' + todo.length + ' events, rep ' + rep
    + ' homes left ' + homes.map((home) => home.id));
}
