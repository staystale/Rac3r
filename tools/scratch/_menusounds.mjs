// _menusounds.mjs - which menu sound each addButton label gets (literal labels in src/menu)
import { readFileSync, readdirSync } from 'node:fs';
const sound = (label) => {
  const text = label.replace(/<[^>]*>/g, '').trim().toUpperCase();
  if (/\b(RESET|RESTART)\b/.test(text)) return 'reset';
  if (text.length > 1 && (text.startsWith('◀') || /\b(BACK|CLOSE|CANCEL|EXIT)\b/.test(text))) return 'back';
  if (/\b(ON|OFF)\b/.test(text)) return 'toggle';
  if (text.length > 1 && (/[▶✓]$/.test(text) || /\b(RESUME|LAUNCH|CONFIRM|START|SAVE)\b/.test(text))) return 'confirm';
  return 'tap';
};
const seen = new Map();
for (const dir of ['src/menu/', 'src/game/']) for (const file of readdirSync(dir)) {
  if (!file.endsWith('.ts')) continue;
  const src = readFileSync(dir + file, 'utf8');
  for (const match of src.matchAll(/addButton\([^,]+,[^,]+,\s*(['"`])([^'"`]*)\1/g)) seen.set(match[2], sound(match[2]));
}
for (const [label, kind] of [...seen].sort((one, two) => one[1].localeCompare(two[1]))) console.log(kind.padEnd(8), label);
