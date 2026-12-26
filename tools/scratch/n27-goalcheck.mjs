// n27-goalcheck.mjs - THE CARD LIST PER SET (?advlessons2): every learner test, advanced lesson and
// ARDS leg opens with its goal card (WHAT, PASS IF, FAILS IF, TIME: four short lines), the deck as it
// is after it, a lesson's "how it should end" not said twice, and <id>goal is that card alone.
// node tools/scratch/n27-goalcheck.mjs   (sets ADVLESSONS2 and TCMISSIONS2 itself)
process.env.ADVLESSONS2 = '1'; process.env.TCMISSIONS2 = '1'; process.env.TCEXAMINER = '1';
const { MISSION_RULES } = await import('../../src/missions/cards.ts');
const { GOAL_IDS } = await import('../../src/missions/goalcards.ts');
let bad = 0;
const say = (isOk, text) => { if (!isOk) bad++; console.log((isOk ? 'ok   ' : 'BAD  ') + text); };
const scene = {};
for (const id of GOAL_IDS) {
  const deck = MISSION_RULES[id], alone = MISSION_RULES[id + 'goal'];
  const text = deck?.[0]?.text?.(scene) ?? '';
  const lines = text.split('\n');
  const isFour = lines.length === 4 && ['WHAT: ', 'PASS IF: ', 'FAILS IF: ', 'TIME: '].every((word, i) => lines[i].startsWith(word));
  const longest = Math.max(...lines.map((line) => line.length));
  say(deck?.[0]?.title === 'THE GOAL' && isFour && longest <= 150, `${id}: goal card first, four lines, longest ${longest} chars, deck of ${deck?.length}`);
  say(alone?.length === 1 && alone[0].text(scene) === text, `${id}goal: that card alone`);
  if (id.startsWith('adv')) say(!deck.some((card) => card.title === 'HOW IT SHOULD END'), `${id}: how-it-should-end not said twice`);
  console.log('     ' + lines.join(' | '));
}
console.log(bad ? `${bad} BAD` : 'ALL OK');
process.exit(bad ? 1 : 0);
