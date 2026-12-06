// creditsmd.mjs - writes CREDITS.md from src/creditsdata.ts (the one list the CREDITS screen also
// draws), so there is one copy to keep. `node tools/creditsmd.mjs` writes it; `--check` only
// compares (verify runs that: exit 1 when CREDITS.md is not what the list gives).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CREDITS } from '../src/creditsdata.ts';

const file = fileURLToPath(new URL('../CREDITS.md', import.meta.url));
const lines = ['# Credits', '',
  'Written by `node tools/creditsmd.mjs` from `src/creditsdata.ts` - edit the list there, not here.'];
for (const group of CREDITS) {
  lines.push('', `## ${group.heading}`, '');
  for (const credit of group.items) {
    const licence = credit.licenceUrl ? `[${credit.licence}](${credit.licenceUrl}), [source](${credit.link})`
      : `[${credit.licence}](${credit.link})`;
    lines.push(`- ${credit.what} - ${credit.who} - ${licence}`);
  }
}
const text = lines.join('\n') + '\n';
if (process.argv.includes('--check')) {
  const have = readFileSync(file, 'utf8');
  if (have !== text) {
    console.log('CREDITS.md is not what src/creditsdata.ts gives: run node tools/creditsmd.mjs');
    process.exit(1);
  }
  console.log('credits: CREDITS.md matches src/creditsdata.ts');
} else {
  writeFileSync(file, text);
  console.log('CREDITS.md written, ' + CREDITS.reduce((sum, group) => sum + group.items.length, 0) + ' credits');
}
