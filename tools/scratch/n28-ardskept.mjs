// n28-ardskept.mjs - all three ARDS parts passed on the owner's save, saved and read back: the
// licence kept, and which events needing it are open before and after. SAVE_CODE=... (never printed)
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const S = await import('../../src/story/savecode.ts'), A = await import('../../src/story/ards.ts');
const E = await import('../../src/story/events.ts');
const { ARDS_LEGS } = await import('../../src/missions/ardsdata.ts');
const save = S.decodeSave(process.env.SAVE_CODE.trim()).save;
const cars = JSON.stringify(save.owned);
const locked = (one) => E.EVENTS.filter((event) => event.licence === 'ards').map((event) => [event.id, E.lockReasonOf(event, one.licences, one.rep)]);
const show = (tag, one) => { const all = locked(one), shut = all.filter((each) => each[1]); console.log(tag, 'rep', one.rep, 'licences', one.licences.join('+'), '| ARDS events open', all.length - shut.length, 'of', all.length, '| shut:', [...new Set(shut.map((each) => each[1]))].join(', ')); };
show('before', save);
for (const leg of ARDS_LEGS) { S.recordMissionPass(save, leg.id); A.earnArds(save, leg.id); }
show('earned', save);
const code = S.decodeSave(S.encodeSave(save)).save;
show('from the save code', code);
const kept = S.sanitise(JSON.parse(JSON.stringify(save)));
show('from the stored save', kept);
console.log('own cars unchanged', JSON.stringify(save.owned) === cars && JSON.stringify(kept.owned) === cars);
