// namefiltercheck.mjs - THE NAME FILTER'S TABLE (src/namefilter.ts, ?names): rude spellings that
// must be caught, innocent names that must pass (the Scunthorpe problem), the length and character
// rules, and every AI driver name passing the filter. node tools/namefiltercheck.mjs
import { checkName, isRude } from '../src/namefilter.ts';
import { DRIVER_NAMES } from '../src/drivernames.ts';

// [text, why it must be turned down: rude / long / chars / empty]
const BLOCKED = [
  ['fuck', 'rude'], ['FUCK', 'rude'], ['f u c k', 'rude'], ['f.u.c.k', 'rude'], ['f-u-c-k', 'rude'],
  ['f_u_c_k', 'rude'], ['fuuuuck', 'rude'], ['phuck', 'rude'], ['fvck', 'rude'], ['fck', 'rude'],
  ['motherfucker', 'rude'], ['sh1t', 'rude'], ['sh!t', 'rude'], ['5hit', 'rude'], ['$h1t', 'rude'],
  ['s h i t', 'rude'], ['bullshit', 'rude'], ['b1tch', 'rude'], ['biatch', 'rude'],
  ['c.u.n.t', 'rude'], ['cvnt', 'rude'], ['kunt', 'rude'], ['a s s', 'rude'], ['a55', 'rude'],
  ['@ss', 'rude'], ['ass', 'rude'], ['asss', 'rude'], ['my a s s', 'rude'], ['as s', 'rude'],
  ['asshole', 'rude'], ['a55h0le', 'rude'], ['d1ck', 'rude'], ['d.i.c.k', 'rude'], ['dickhead', 'rude'],
  ['c0ck', 'rude'], ['Big Cock', 'rude'], ['tw4t', 'rude'], ['wank', 'rude'], ['w4nker', 'rude'],
  ['whore', 'rude'], ['slut', 'rude'], ['pussy', 'rude'], ['p1ss', 'rude'], ['n1gger', 'rude'],
  ['n i g g e r', 'rude'], ['nigga', 'rude'], ['n.i.g.g.a', 'rude'], ['f4ggot', 'rude'],
  ['fag', 'rude'], ['retard', 'rude'], ['r3tard', 'rude'], ['paki', 'rude'], ['kike', 'rude'],
  ['ch1nk', 'rude'], ['sp1c', 'rude'], ['kkk', 'rude'], ['k k k', 'rude'], ['1488', 'rude'],
  ['hitler', 'rude'], ['H1tl3r', 'rude'], ['n4zi', 'rude'], ['sieg heil', 'rude'], ['rapist', 'rude'],
  ['porn', 'rude'], ['Dr Fuck', 'rude'],
  ['', 'empty'], ['   ', 'empty'], ['ABCDEFGHIJKLMNO', 'long'], ['Johan Kristofson', 'long'],
  ['Sam!', 'chars'], ['Zoe-Ann', 'chars'], ['Jo_Jo', 'chars'], ['Emoji \u{1F600}', 'chars'],
];

// innocent: must pass (the Scunthorpe problem, real names, car and place names)
const PASSED = [
  'Scunthorpe', 'Dickens', 'Cassidy', 'Hancock', 'Essex', 'Sussex', 'Middlesex', 'Wessex',
  'Matsuda', 'Shitake', 'Shiitake', 'Class', 'Pass', 'Bass', 'Mass', 'Assist', 'Passion', 'Grape',
  'Cocoon', 'Peacock', 'Cocktail', 'Cockpit', 'Titan', 'Title', 'Cumin', 'Circumference',
  'Analyst', 'Canal', 'Arsenal', 'Sparse', 'Penistone', 'Therapist', 'Torpedo', 'Wankel',
  'Swank', 'Fukuda', 'Fagan', 'Nazir', 'Japan', 'Pakistan', 'Negroni', 'Hitchcock', 'Nigeria',
  'Kasumi', 'Dale Earnhart', 'Racer 5', 'Zoe 99', 'YOU', 'Max', 'Anna Smith', 'Slutsky',
  'Mister Bean', 'O Brien', 'Lando', 'Wacky Races',
];

let bad = 0, caught = 0, passed = 0;
for (const [text, why] of BLOCKED) {
  const got = checkName(text);
  const ok = !got.ok && got.why === why;
  // (a rude text is also rude on its own, whatever its length or characters)
  if (ok) caught++; else { bad++; console.log('NOT CAUGHT as ' + why + ':', JSON.stringify(text), got); }
}
for (const text of PASSED) {
  const got = checkName(text);
  if (got.ok) passed++; else { bad++; console.log('FALSE POSITIVE:', JSON.stringify(text), got); }
}
let driverBad = 0;
for (const name of DRIVER_NAMES) if (isRude(name)) { driverBad++; console.log('DRIVER NAME RUDE:', name); }
bad += driverBad;
const trimmed = checkName('  Zoe   Ann ');
if (!trimmed.ok || trimmed.name !== 'Zoe Ann') { bad++; console.log('TRIM', trimmed); }
console.log(`name filter: ${caught}/${BLOCKED.length} caught, ${passed}/${PASSED.length} innocent`
  + ` passed, ${DRIVER_NAMES.length - driverBad}/${DRIVER_NAMES.length} driver names clean`);
process.exit(bad ? 1 : 0);
