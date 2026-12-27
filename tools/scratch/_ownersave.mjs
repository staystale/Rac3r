// prints a SAVE CODE: realish, all three licences, the least rep they leave, start money, no car
import * as Save from '../../src/story/save.ts';
import * as SaveCode from '../../src/story/savecode.ts';
import { ADV_IDS } from '../../src/missions/advanced.ts';
import { ADVANCED_REP_BONUS } from '../../src/story/advanced.ts';
import { ARDS_REP_BONUS, ardsFeeDue, ardsPassed } from '../../src/story/ards.ts';
import { RUNG_ARDS } from '../../src/story/eventladder.ts';
const S = { ...Save, ...SaveCode };
const save = S.newSave('realish', [...S.LICENCES]);
save.rep = Math.max(RUNG_ARDS, ADVANCED_REP_BONUS) + ARDS_REP_BONUS;
save.done = ['tc1', 'tc2', 'tc3', 'tc4', 'tc5', ...ADV_IDS, ...S.ARDS_PARTS, S.ARDS_FEE_MARK];
save.tried = true; save.started = true;
save.card = { helmet: 0, visor: 0, day: 1 };
const code = S.encodeSave(save), back = S.decodeSave(code);
console.log(JSON.stringify(back), 'same', JSON.stringify(back.save) === JSON.stringify(save));
console.log('fee due', ardsFeeDue(back.save), 'ards parts', ardsPassed(back.save));
console.log(code);
