process.env.ESTONIA = '1'; process.env.DRIFT = '1';
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
addStageLevels();
for (const id of process.argv.slice(2)) {
  L.setLevel(id); const lv = L.LEVEL, st = lv.subtrack;
  console.log(id, 'total', Math.round(st.totalDist), 'w', st.width, 'ghost', !!st.ghost, 'stage', JSON.stringify(lv.stage), 'spawn', JSON.stringify(lv.spawn).slice(0,100), 'endless', !!lv.endless, 'snowy', !!lv.snowy, 'surf', lv.surface?.id||lv.surface, 'cars', JSON.stringify(lv.cars||lv.carIds||'').slice(0,80), 'bumps', (lv.bumps||[]).length, 'drift', !!lv.drift);
  console.log('   keys', Object.keys(lv).join(','));
}
