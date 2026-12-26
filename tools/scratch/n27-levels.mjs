// lists every level id, name, category and a few flags (n27-events)
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
for (const l of LEVELS) console.log(l.id, '|', l.name, '|', l.category ?? '', '|',
  ['stage', 'joker', 'hill', 'night', 'drift', 'rollingStart', 'oval', 'hidden', 'timeOfDay'].filter((k) => l[k]).join(','));
