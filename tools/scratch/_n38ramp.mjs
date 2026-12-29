// _n38ramp.mjs - walks every event and every challenge at the ramp's reps: the rules of three (at
// most two styles, no CLEAN with DIRTY or NERVOUS, never NERVOUS from rep 400) and the table of
// what each event is at each rep. PACKSTYLE=1 STORYEVENTS=1 ... node tools/scratch/_n38ramp.mjs
const E = await import('../../src/story/events.ts');
const P = await import('../../src/story/packstyle.ts');
const C = await import('../../src/story/challenge.ts');
const REPS = [0, 100, 150, 400, 592, 700, 900, 1100, 1350, 1500, 2000];
const short = (styles) => styles.map(([name, level]) => name[0] + level).join('') || '-';
let bad = 0, styled = 0;
const rows = [];
for (const event of E.EVENTS.filter((each) => each.rivals)) {
  const cells = REPS.map((rep) => {
    const styles = P.eventStyles(event.id, rep);
    if (!P.isFitStyles(styles, rep)) { bad++; console.log('BAD', event.id, rep, short(styles)); }
    return short(styles);
  });
  if (P.EVENT_CHARACTER[event.id]) styled++;
  rows.push([event.id, event.rep, P.EVENT_CHARACTER[event.id] ?? '', ...cells]);
}
console.log(['event', 'opens', 'char', ...REPS].join(' | '));
for (const row of rows) console.log(row.join(' | '));
console.log('styled', styled, 'of', rows.length, '| bad', bad);
for (const slug of ['street', 'grass', 'stock', 'hill', 'rally', 'rx', 'folk', 'circuit']) {
  const cells = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'].map((rank) => {
    const styles = P.challengeStyles(slug, rank);
    const rep = { ROOKIE: 150, AMATEUR: 400, 'SEMI-PRO': 700, PRO: 900, VETERAN: 1100,
      EXPERT: 1350 }[rank];
    if (!styles.length || !P.isFitStyles(styles, rep)) { bad++; console.log('BADCHAL', slug, rank); }
    return short(styles);
  });
  console.log('chal', slug, cells.join(' | '));
}
console.log(bad ? 'FAIL ' + bad : 'ALL OK');
process.exit(bad ? 1 : 0);
