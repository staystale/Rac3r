// tools/codemap.mjs - WRITES docs/code-map.md: every source file by folder, its length and what its
// own header says it does, and the switches under test with the files that read each one.
// Run: node tools/codemap.mjs (reads src/ only, changes nothing in the game).
import fs from 'node:fs';
import path from 'node:path';

const OUTPUT_FILE = 'docs/code-map.md';
const INTRO_FILE = 'docs/code-map-intro.md';
/** Characters of a header kept, so one file stays one line. */
const HEADER_LENGTH = 150;

/** Lists every .ts file under a folder, as forward-slash paths. */
function listSources(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.posix.join(folder, entry.name);
    if (entry.isDirectory()) return listSources(full);
    return entry.name.endsWith('.ts') ? [full] : [];
  }).sort();
}

/** Reads a file's opening comment as one short line, without its own file name. */
function readHeader(text) {
  const words = [];
  for (const line of text.split(/\r?\n/)) {
    const comment = line.match(/^\s*(?:\/\/|\/\*\*?|\*(?!\/))\s?(.*)$/);
    if (!comment) break;
    words.push(comment[1].replace(/\*\/\s*$/, ''));
  }
  const joined = words.join(' ').replace(/\s+/g, ' ').trim()
    .replace(/^[\w./-]+\.(?:ts|js)\s*[-:\u2014]*\s*/, '').replace(/\|/g, '/');
  return joined.length > HEADER_LENGTH ? `${joined.slice(0, HEADER_LENGTH).trim()}...` : joined;
}

/** Finds each switch of core/fixes.ts and the files that read it. */
function readSwitches(sources) {
  const table = sources.get('src/core/fixes.ts').split('export const FIX')[1];
  const names = [...table.matchAll(/^ {2}(\w+): atLoad/gm)].map((match) => match[1]);
  return names.map((name) => {
    const pattern = new RegExp(`FIX\\.${name}\\b`);
    const readers = [...sources].filter(([file, text]) => (
      file !== 'src/core/fixes.ts' && pattern.test(text))).map(([file]) => file.slice(4));
    return { name, readers };
  });
}

/** Builds the whole page. */
function buildPage() {
  const sources = new Map(listSources('src').map((file) => [file, fs.readFileSync(file, 'utf8')]));
  const folders = new Map();
  for (const file of sources.keys()) {
    const folder = path.posix.dirname(file);
    if (!folders.has(folder)) folders.set(folder, []);
    folders.get(folder).push(file);
  }
  const page = [fs.readFileSync(INTRO_FILE, 'utf8').trim(), '', '## Switches under test', ''];
  for (const { name, readers } of readSwitches(sources)) {
    page.push(`- \`${name}\`: ${readers.slice(0, 8).join(', ')}`
      + (readers.length > 8 ? ` and ${readers.length - 8} more` : ''));
  }
  page.push('', '## Every file', '');
  for (const [folder, files] of folders) {
    page.push(`### ${folder} (${files.length} files)`, '');
    for (const file of files) {
      const text = sources.get(file);
      const header = readHeader(text) || '(no header comment)';
      page.push(`- \`${path.posix.basename(file)}\` ${text.split('\n').length} - ${header}`);
    }
    page.push('');
  }
  return page.join('\n');
}

fs.writeFileSync(OUTPUT_FILE, buildPage());
console.log(`wrote ${OUTPUT_FILE}`);
