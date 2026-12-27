// cleartestscheck.mjs - THE TESTS MADE CLEAR (?cleartests): the loose cones of other tests come off while a test
// runs and stand back on every way out (end, restart, retry, another test, leaving, the level made new),
// never twice; the other tests' paint is hidden and the test's own is not; off, nothing is touched.
//   set CLEARTESTS=1&& set TCMISSIONS2=1&& set ADVLICENCE=1&& set ADVLESSONS2=1&& node tools/cleartestscheck.mjs
import * as L from '../src/lab.ts';
L.setLevel('testcentre');
const { game } = await import('../src/game/state.ts');
const { createCones } = await import('../src/cones.ts');
const { setMission, startMission } = await import('../src/missions/engine.ts');
const { hiddenPaint, testArrows } = await import('../src/world/testmarks.ts');
const { TEST_CENTRE_MISSIONS } = await import('../src/missions/testcentre.ts');
const { ADV_MISSIONS } = await import('../src/missions/advancedata.ts');
game.cones = createCones();
let bad = 0;
const check = (label, isOk, extra = '') => { if (!isOk) bad++; console.log((isOk ? 'ok   ' : 'FAIL ') + label + extra); };
const total = () => game.cones.list.filter((obj) => obj.kind === 'cone').length;
const start = total();
const at = (x, y) => game.cones.list.some((obj) => obj.kind === 'cone' && Math.hypot(obj.x - x, obj.y - y) < 0.5);
check('the level has cones (' + start + ')', start >= 11);
setMission('tc1'); startMission();
check('tc1: the practice cones and the slalom are away', total() === start - 11, ' (' + total() + ')');
check('tc1: another test\'s paint is hidden', hiddenPaint.size > 0, ' (' + hiddenPaint.size + ')');
check('tc1: its own paint is not', TEST_CENTRE_MISSIONS.find((one) => one.id === 'tc1').paint.every((mark) => !hiddenPaint.has(mark)));
startMission(); startMission();
check('restart x3: no cone twice, none more taken', total() === start - 11, ' (' + total() + ')');
setMission('tc6'); startMission();
check('tc6: its own slalom cones stand (50, 100)', at(50, 100) && total() === start - 6, ' (' + total() + ')');
check('tc6: its own paint is not hidden', TEST_CENTRE_MISSIONS.find((one) => one.id === 'tc6').paint.every((mark) => !hiddenPaint.has(mark)));
setMission('adv2'); startMission();
check('adv2: the slalom is away', !at(50, 100) && total() === start - 11, ' (' + total() + ')');
check('adv2: the slalom\'s paint is hidden', TEST_CENTRE_MISSIONS.find((one) => one.id === 'tc6').paint.every((mark) => hiddenPaint.has(mark)));
setMission(null);
check('leaving: all the cones stand again', total() === start && hiddenPaint.size === 0 && testArrows.length === 0, ' (' + total() + ')');
setMission('tc5'); startMission(); game.cones.reset(); setMission(null);
check('the level made new while parked: no cone twice', total() === start, ' (' + total() + ')');
setMission('adv3'); startMission(); setMission('tc2'); startMission(); setMission(undefined);
check('test to test to free drive: all stand', total() === start, ' (' + total() + ')');
console.log(bad ? 'FAILED ' + bad : 'ALL OK');
process.exit(bad ? 1 : 0);
