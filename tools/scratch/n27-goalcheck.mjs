// n27-goalcheck.mjs - THE CARD LIST PER SET (?advlessons2): every learner test, advanced lesson and ARDS
// leg opens with its goal card: WHAT, PASS IF, FAILS IF with one line for each rule that fails that
// mission (and no line without a rule), TIME; <id>goal is that card alone; a lesson's "how it should
// end" is not said twice. node tools/scratch/n27-goalcheck.mjs  (sets the switches itself)
process.env.ADVLESSONS2 = '1'; process.env.TCMISSIONS2 = '1'; process.env.TCEXAMINER = '1';
const { MISSION_RULES } = await import('../../src/missions/cards.ts');
const { goalMissions, failLinesOf } = await import('../../src/missions/goalcards.ts');
const { LESSON_FAILS } = await import('../../src/missions/lessoncore.ts');
let bad = 0;
const say = (isOk, text) => { if (!isOk) bad++; console.log((isOk ? 'ok   ' : 'BAD  ') + text); };
const steps = (mission) => (mission.goal.kind === 'steps' ? mission.goal.steps : []);
// each kind of fail line and the rule that must stand behind it
const RULES = [
  ['YOU HIT SOMETHING', (m) => m.rules.contact], ['YOU KNOCKED A CONE', (m) => m.rules.cones],
  ['TOO MANY CONES', (m) => m.rules.courseCones], ['PAST THE END OF THE BOX', (m) => m.goal.kind === 'stop'],
  ['OVER ', (m) => m.rules.speed], ['OFF THE ', (m) => m.rules.road], ['TRACK LIMITS', (m) => m.rules.cuts],
  ['YOU DROVE ON THE WRONG SIDE OF THE ROAD', (m) => m.rules.keepLeft], ['MINOR FAULTS', (m) => m.rules.minors !== undefined],
  ['YOU USED RESET', (m) => m.rules.reset], ['YOU DID NOT WEAVE THE CONES', (m) => steps(m).some((s) => s.kind === 'weave')],
  ['ACROSS THE NEXT BAY', (m) => steps(m).some((s) => s.kind === 'park' && s.keepOut)],
  ['BADLY PARKED', (m) => steps(m).some((s) => s.kind === 'park')],
  ['YOU MISSED A GATE', (m) => steps(m).some((s) => s.kind === 'gate' && !s.soft)],
];
for (const mission of goalMissions()) {
  const id = mission.id, deck = MISSION_RULES[id], alone = MISSION_RULES[id + 'goal'];
  const lines = (deck?.[0]?.text?.({}) ?? '').split('\n');
  const head = lines[0].startsWith('WHAT: ') && lines[1].startsWith('PASS IF: ') && lines[2] === 'FAILS IF:' && lines[lines.length - 1].startsWith('TIME: ');
  const fails = lines.slice(3, -1), wrapped = lines.reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / 34)), 0);
  say(deck?.[0]?.title === 'THE GOAL' && head && wrapped <= 22, `${id}: goal card first, ${fails.length} fail lines, ${lines.length} lines, about ${wrapped} wrapped lines, deck of ${deck?.length}`);
  say(alone?.length === 1 && alone[0].text({}) === lines.join('\n'), `${id}goal: that card alone`);
  say(JSON.stringify(fails) === JSON.stringify(failLinesOf(mission)), `${id}: the card's fail lines are the mission's`);
  if (mission.advanced) {
    say(!deck.some((card) => card.title === 'HOW IT SHOULD END'), `${id}: how-it-should-end not said twice`);
    const want = Object.keys(LESSON_FAILS[id]).length;
    say(fails.length === want, `${id}: a line for each of the ${want} ways it fails (got ${fails.length})`);
  } else {
    // every rule has its line, and no line has no rule
    for (const [word, ruleOf] of RULES) {
      const lineHas = fails.some((line) => line.startsWith(word));
      say(!!ruleOf(mission) === lineHas, `${id}: "${word.trim()}" ${ruleOf(mission) ? 'is a rule and has its line' : 'is no rule and has no line'}`);
    }
    const known = fails.filter((line) => !RULES.some(([word]) => line.startsWith(word)));
    say(known.length === 0, `${id}: no fail line outside the table ${JSON.stringify(known)}`);
  }
  console.log('     ' + lines.join(' | '));
}
console.log(bad ? `${bad} BAD` : 'ALL OK');
process.exit(bad ? 1 : 0);
