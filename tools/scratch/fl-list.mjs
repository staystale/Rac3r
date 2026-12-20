// fl-list.mjs - prints every level id with what drives it (subtrack = autodrive works), for the fl sweep.
import * as L from '../../src/lab.ts';
import { LEVELS } from '../../src/world/levels/index.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { addHighwayLevel } from '../../src/highway.ts';
addStageLevels(); addHighwayLevel();
for (const l of LEVELS) console.log(l.id + '|' + (l.subtrack ? 'sub' : 'nosub') + '|' + (l.endless ? 'endless' : '') + '|' + (l.learners ? 'learners' : '') + '|' + (l.stage ? 'stage' : '') + '|' + (l.joker ? 'joker' : ''));
