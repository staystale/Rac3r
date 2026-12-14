import { readFileSync, writeFileSync } from 'node:fs';
function swap(file, pairs) {
  let text = readFileSync(file, 'utf8');
  for (const [from, to] of pairs) {
    if (text.split(from).length !== 2) throw new Error(`${file}: not once: ${from}`);
    text = text.replace(from, to);
  }
  writeFileSync(file, text);
}
swap('src/render/glshade.ts', [
  [" * (?wrcshade: every level with a roadRiseAt but Spikes Peak, which keeps the climb's shade).\n",
   " * (?wrcshade: every level with a roadRiseAt, Spikes Peak included).\n"],
  [" * @returns true for the rally stages and Shelsley\n",
   " * @returns true for the rally stages, Shelsley and Spikes Peak\n"],
  ["const roadShadeOn = () => FIX.wrcshade && !!LEVEL.roadRiseAt && LEVEL.id !== 'spikes-peak';",
   "const roadShadeOn = () => FIX.wrcshade && !!LEVEL.roadRiseAt;"],
  [" * @returns true on Spikes Peak and, without ?wrcshade, the rally stages\n",
   " * @returns true, without ?wrcshade, on every level with a roadRiseAt\n"],
]);
swap('src/core/fixes.ts', [
  ["  // read from the nearest road point, not the climb shade (Spikes Peak keeps the climb shade)\n",
   "  // read from the nearest road point, not the climb shade (Spikes Peak and Shelsley too)\n"],
]);
swap('src/testlist.ts', [
  ["    name: 'The rally stages and Shelsley in the standard stepped light and dark',\n",
   "    name: 'The rally stages, Shelsley and Spikes Peak in the standard stepped light and dark',\n"],
  ["    where: 'Test link + &wrcshade=1 on Sardinia, Ouninpohja, Safari, Acropolis, Turini and '\n      + 'Shelsley (Spikes Peak keeps its own look)',\n",
   "    where: 'Test link + &wrcshade=1 on Sardinia, Ouninpohja, Safari, Acropolis, Turini, '\n      + 'Shelsley and Spikes Peak',\n"],
]);
swap('TODO.md', [
  ['Turini and Shelsley in the standard stepped light and dark',
   'Turini, Shelsley and Spikes Peak in the standard stepped light and dark'],
  ['; Spikes Peak keeps the climb shade.', '; Spikes Peak too since 12-12 (owner: "Yes everywhere should have terrain shading"; its smooth by-depth drop shadows become stepped blocks).'],
]);
