// lessonfigurescheck.mjs - THE FIGURES OF THE ADVANCED LESSONS AGREE EVERYWHERE: every number with a
// unit (MPH, SECONDS, DEG, CONES) in a lesson's lines, brief, goal card and ways to fail is one the
// lesson's own numbers (NUM) allow, so a card, a line and a rule cannot say 35 and 40 again.
//   set ADVLICENCE=1&& set ADVLESSONS2=1&& set LESSONPATH=1&& node tools/lessonfigurescheck.mjs
import * as Lab from '../src/lab.ts';
Lab.setLevel('testcentre');
const { FIX } = await import('../src/core/fixes.ts');
const { NUM } = await import('../src/missions/advanced.ts');
const { LESSON_LINES } = await import('../src/missions/lessonlines.ts');
const { LESSON_BRIEFS } = await import('../src/missions/lessonbrief.ts');
const { LESSON_FAILS, MPS_PER_MPH } = await import('../src/missions/lessoncore.ts');
const { goalView } = await import('../src/missions/goalcards.ts');
const mph = (mps) => Math.round(mps / MPS_PER_MPH);
const ALLOWED = {
  adv1: { MPH: [mph(NUM.L1_LINE_MPS)], S: [], DEG: [] },
  adv2: { MPH: [mph(NUM.L2_PULL_MPS), mph(NUM.L2_GATE_MPS)], S: [NUM.L2_TIME_S, NUM.L2_OUT_S, NUM.L2_WARN_S],
    DEG: [Math.round(NUM.L2_MAX_RAD * 57.3), Math.round(NUM.L2_OUT_RAD * 57.3)], CONES: [NUM.L2_CONES_MAX] },
  adv3: { MPH: [20, 25], S: [NUM.DRIFT_CHAIN_S, NUM.DRIFT_TIMEOUT_S, NUM.L3_STALL_S, NUM.DRIFT_SPIN_S],
    DEG: [], CONES: [NUM.L3_CONES_MAX] },
  adv4: { MPH: [], S: [NUM.L4_TIME_S, NUM.L4_WARN_S, NUM.LIGHTS_S, NUM.L4_LOST_M], DEG: [], CONES: [NUM.L4_CONES_MAX] },
};
const lessonOfIdea = (idea) => (/^(lesSkid|lesPath|lesTipPath|lesWeave)|lesCounterSkid/.test(idea) ? 'adv1'
  : /^(lesHb|lesTipHb|lesBox)|lesTipOut|lesTipNose|lesTipWay|lesTipTooFar/.test(idea) ? 'adv2'
  : /^(lesDrift|lesRing|lesNightP)|lesCounterDrift/.test(idea) ? (/^lesNight/.test(idea) ? 'adv4' : 'adv3')
  : /^(lesNight|lesLap)|lesCounterNight/.test(idea) ? 'adv4' : null);
// (?clearlessons: the lines of ?lessonpath it replaces are not said)
const RETIRED_COURSE = /^(lesPathOpen|lesHbOpenP|lesHbZone|lesHbFasterP|lesNightOpenP|lesNightP[1235]|lesNightRound|lesNightAlong|lesNightTime|lesDriftOpen|lesDriftSlowIn)/;
// (the lines of the other setting: not said now, so not held to the figures)
const RETIRED_BY_PATH = /^(lesSkid(Open|Foot|Brake|Stopped|Slide|Power|Into|Counter|Caught1|Done)|lesTipSlow|lesHbOpen$|lesHbFaster$|lesHbBack|lesNightOpen$|lesNightLeft|lesNightBox)/;
const PATH_ONLY = /^(lesPath|lesTipPath|lesHbOpenP|lesHbOneOf|lesHbZone|lesHbFasterP|lesHbOutP|lesCounter|lesNightOpenP|lesNightP)/;
const bad = [];
const check = (lessonId, where, text) => {
  for (const hit of String(text).matchAll(/(\d+(?:\.\d+)?)\s*(MPH|SECONDS?|S\b|DEG|CONES?)/g)) {
    const unit = /^S/.test(hit[2]) ? 'S' : /^CONE/.test(hit[2]) ? 'CONES' : hit[2], value = Number(hit[1]);
    const allowed = ALLOWED[lessonId][unit] ?? [];
    if (!allowed.includes(value)) bad.push(`${lessonId} ${where}: ${hit[0]} (the lesson's figures: ${unit} ${allowed.join(', ') || 'none'})`);
  }
};
let looked = 0;
for (const [idea, lines] of Object.entries(LESSON_LINES)) {
  const lessonId = lessonOfIdea(idea);
  if (!lessonId) continue;
  if (FIX.lessonpath ? RETIRED_BY_PATH.test(idea) : PATH_ONLY.test(idea)) continue;
  if (FIX.clearlessons && RETIRED_COURSE.test(idea)) continue;
  lines.forEach((line, i) => { looked++; check(lessonId, idea + '#' + (i + 1), line); });
}
for (const [lessonId, brief] of Object.entries(LESSON_BRIEFS)) { looked++; check(lessonId, 'brief', brief.join(' ')); }
for (const lessonId of Object.keys(ALLOWED)) {
  const view = goalView(lessonId);
  if (view) { looked++; check(lessonId, 'goal card', [view.head, view.how, ...view.fails.map((one) => one.why + ' ' + (one.limit ?? ''))].join(' ')); }
  for (const [key, way] of Object.entries(LESSON_FAILS[lessonId])) {
    if (FIX.lessonpath && lessonId === 'adv1' && ['late', 'notcaught', 'barrier', 'spin'].includes(key)) continue;
    looked++; check(lessonId, 'fail ' + key, (way.why + ' ' + (way.limit ?? ''))); }
}
// (the one number of lesson 1 is 35 under ?lessonpath, and no line of it says another)
if (FIX.lessonpath && mph(NUM.L1_LINE_MPS) !== 35) bad.push('adv1: L1_LINE_MPS is not 35 mph');
for (const line of bad) console.log('FAIL ' + line);
console.log(looked + ' texts read; ' + (bad.length ? bad.length + ' FAILED' : 'OK')
  + (FIX.lessonpath ? '' : ' (?lessonpath off: the old lessons disagree on purpose, this is what it fixes)'));
process.exit(bad.length && FIX.lessonpath ? 1 : 0);
