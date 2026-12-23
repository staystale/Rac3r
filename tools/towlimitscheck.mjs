// towlimitscheck.mjs - the towing limits table (src/towlimits.ts): every roster car has a row
// with a source, the numbers are sane (unbraked never over braked, nothing over 3,500 / 750, a
// car not approved has both at 0), the real rows name cars that exist, and the advice function
// reads the table. Prints the counts: real, EST, not approved.
import { ROSTER } from '../src/cars.ts';
import { HEAVY_TOW_IDS, NOT_APPROVED_IDS, REAL_TOW_IDS, TOW_LIMITS, towAdvice, towLimitOf } from '../src/towlimits.ts';

let bad = 0;
const check = (name, ok) => { if (!ok) { bad++; console.log('FAIL ' + name); } };
const rows = ROSTER.map((car) => [car.id, TOW_LIMITS[car.id]]);
for (const [id, limit] of rows) {
  check(`${id}: a row`, !!limit);
  if (!limit) continue;
  check(`${id}: source`, limit.source === 'real' || limit.source === 'EST');
  check(`${id}: unbraked <= braked`, limit.unbrakedKg <= limit.brakedKg);
  check(`${id}: caps`, limit.brakedKg <= 3500 && limit.unbrakedKg <= 750);
  check(`${id}: not approved is 0 and 0`, limit.brakedKg > 0 || limit.unbrakedKg === 0);
}
check('no row for an id that is not a car', Object.keys(TOW_LIMITS).every(
  (id) => ROSTER.some((car) => car.id === id)));
check('every real row names a roster car', REAL_TOW_IDS.every(
  (id) => ROSTER.some((car) => car.id === id)));
check('every not-approved and heavy id names a roster car', [...NOT_APPROVED_IDS,
  ...HEAVY_TOW_IDS].every((id) => ROSTER.some((car) => car.id === id)));
const real = rows.filter(([, limit]) => limit?.source === 'real').length;
const none = rows.filter(([, limit]) => limit && limit.brakedKg === 0).length;
console.log(`towing limits: ${rows.length} cars, ${real} real, ${rows.length - real} EST, ${none} not approved`);
// the advice: the 900 kg caravan behind a Golf GTI (1,600), a Jimny (1,300) and a Panda 4x4 (800),
// the same without brakes (750 / 350 / 400), and a supercar
const caravan = { massKg: 900, brakes: 'overrun' };
const cases = [['hatch-fwd', caravan], ['suzooki-jimminy', caravan], ['fyat-pandah4x4', caravan],
  ['hatch-fwd', { massKg: 900, brakes: 'none' }], ['lamburghini-diabolo', caravan]];
for (const [id, body] of cases) {
  const advice = towAdvice(id, body);
  console.log(`${id} + ${body.massKg} kg ${body.brakes}: ${advice.status}, ${advice.words}`);
}
check('advice: golf ok', towAdvice('hatch-fwd', caravan).status === 'ok');
check('advice: jimny ok at 400 under', towAdvice('suzooki-jimminy', caravan).marginKg === 400);
check('advice: panda over by 100', towAdvice('fyat-pandah4x4', caravan).marginKg === -100);
check('advice: unbraked golf over by 150', towAdvice('hatch-fwd',
  { massKg: 900, brakes: 'none' }).marginKg === -150);
check('advice: diabolo not approved', towAdvice('lamburghini-diabolo', caravan).status === 'notapproved');
check('an AI id reads its car', towLimitOf('hatch-fwd#3')?.brakedKg === 1600);
console.log(bad ? `towlimitscheck: ${bad} FAILED` : 'towlimitscheck: OK');
process.exit(bad ? 1 : 0);
