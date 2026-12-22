// stagesigns.mjs - every sign board of every level: how many are road warnings (STOP, CREST,
// JUMP, DIP: the "banners" column, what ?stagesigns removes), how many stay, how many of those
// stand upside down (turned half a circle when drawn under ?stagesigns), and for a rally stage
// the crest signs.
// STAGESIGNS=1 [SPONSORBOARDS=1] node tools/stagesigns.mjs [levelId ...]
import * as L from '../src/lab.ts';
import { addStageLevels } from '../src/stagegen.ts';
import { isRoadWarning } from '../src/sponsorboards.ts';

addStageLevels();
const only = process.argv.slice(2);
const totals = { levels: 0, boards: 0, banners: 0, upside: 0 };
for (const entry of L.LEVELS) {
  if (only.length && !only.includes(entry.id)) continue;
  L.setLevel(entry.id);
  const boards = (L.LEVEL.props || []).filter((prop) => prop.kind === 'board');
  const banners = boards.filter((prop) => isRoadWarning(prop));
  const kept = boards.filter((prop) => !isRoadWarning(prop));
  const upside = kept.filter((prop) => Math.cos(prop.rot || 0) < -0.01).length;
  const crest = (L.LEVEL.cones || []).filter((cone) => cone.kind === 'chevron'
    && (cone.face === 'crest' || cone.face === 'dip')).length;
  totals.levels++; totals.boards += boards.length; totals.banners += banners.length;
  totals.upside += upside;
  if (boards.length || crest) {
    console.log(`${entry.id.padEnd(28)} boards ${String(boards.length).padStart(3)} banners `
      + `${String(banners.length).padStart(3)} kept ${kept.length} (upside down ${upside}) `
      + `crest signs ${crest} | ${banners.map((prop) => prop.label).slice(0, 6).join(', ')}`);
  }
}
console.log('TOTAL', JSON.stringify(totals));
process.exit(0);
