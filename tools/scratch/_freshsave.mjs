// prints a SAVE CODE for a career restart: realish, the driving licence only, rep 0, start money,
// no car, the first highway run still to do
import * as Save from '../../src/story/save.ts';
import * as SaveCode from '../../src/story/savecode.ts';
const S = { ...Save, ...SaveCode };
const save = S.newSave('realish', ['driving']);
save.done = ['tc1', 'tc2', 'tc3', 'tc4', 'tc5'];
save.tried = true;
save.started = true;
save.card = { helmet: 0, visor: 0, day: 1 };
const code = S.encodeSave(save), back = S.decodeSave(code);
console.log(JSON.stringify(back), 'same', JSON.stringify(back.save) === JSON.stringify(save));
console.log(code);
