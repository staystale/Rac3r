// n27-goalcheck.mjs - THE CARD LIST PER SET (?advlessons2): every learner test, advanced lesson and ARDS
// leg opens with its goal card: one sentence, then the other ways to fail (every rule said exactly once on
// the card, no words without a rule, a row on one line); <id>goal is that card alone;
// a lesson's "how it should end" is not said twice. node tools/scratch/n27-goalcheck.mjs
process.env.ADVLESSONS2 = '1'; process.env.TCMISSIONS2 = '1'; process.env.TCEXAMINER = '1';
const { MISSION_RULES } = await import('../../src/missions/cards.ts');
const { goalMissions, goalView } = await import('../../src/missions/goalcards.ts');
const { LESSON_FAILS } = await import('../../src/missions/lessoncore.ts');
const { FIX } = await import('../../src/core/fixes.ts');
// a row's letters on one line of the narrow card (300 px less its padding, 7 px a letter)
const ROW_CHARS = 38;
let bad = 0;
const say = (isOk, text) => { if (!isOk) bad++; console.log((isOk ? 'ok   ' : 'BAD  ') + text); };
/** The rules that fail a mission, by the names the rows cover. */
function rulesOf(mission) {
  const { rules, goal } = mission, steps = goal.kind === 'steps' ? goal.steps : [];
  if (mission.advanced) return Object.keys(LESSON_FAILS[mission.id]).filter((key) => (key !== 'reset' || !FIX.licflow) && (key !== 'rolled' || FIX.rolledit));
  const out = ['contact', 'cones', 'courseCones', 'speed', 'road', 'cuts', 'keepLeft'].filter((key) => rules[key]);
  if (rules.minors !== undefined) out.push('minors');
  if (FIX.rolledit) out.push('rolled');
  if (rules.reset && (!FIX.licflow || mission.lent)) out.push('reset');
  if (goal.kind === 'stop') out.push('stop');
  if (steps.some((step) => step.kind === 'weave')) out.push('weave');
  if (steps.some((step) => step.kind === 'park')) out.push('park', 'keepOut');
  if (steps.some((step) => step.kind === 'gate' && !step.soft)) out.push('gate');
  return out;
}
for (const mission of goalMissions()) {
  const id = mission.id, deck = MISSION_RULES[id], alone = MISSION_RULES[id + 'goal'], view = goalView(id);
  say(deck?.[0]?.title === 'THE GOAL' && !!deck[0].goal?.(), id + ': goal card first, deck of ' + deck?.length);
  say(alone?.length === 1 && alone[0].text({}) === deck[0].text({}), id + 'goal: that card alone');
  const covers = [...view.fails.flatMap((fail) => fail.covers), ...(view.covers ?? [])].sort(), want = rulesOf(mission).sort();
  say(JSON.stringify(covers) === JSON.stringify(want), id + ': each rule said once: ' + covers.join(' ') + (covers.join() === want.join() ? '' : ' / WANTED ' + want.join(' ')));
  const long = view.fails.filter((fail) => (fail.why + '  ' + (fail.limit ?? '')).length > ROW_CHARS);
  say(!long.length, id + ': ' + view.fails.length + ' rows, each on one line' + long.map((fail) => ' TOO LONG ' + fail.why));
  if (mission.advanced) say(!deck.some((card) => card.title === 'HOW IT SHOULD END'), id + ': how it should end not said twice');
  console.log('     ' + deck[0].text({}).replace(/\n/g, ' | '));
}
console.log(bad ? bad + ' BAD' : 'ALL OK');
process.exit(bad ? 1 : 0);
