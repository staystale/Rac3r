// _gb_nodata.mjs - the bundle with the venue data files emptied (their exports as {}): what the
// start would carry if every venue's data came only when its level is built. Size only here;
// _gb_prof.mjs NODATA=1 serves it to the page to time the start.
// node tools/scratch/_gb_nodata.mjs <repo root>
import * as esbuild from 'esbuild';
import { readFileSync } from 'node:fs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { fileURLToPath } from 'node:url';

/**
 * The bundle with every venue data file's exports emptied.
 * @param {string} root the repo folder
 * @returns {Promise<Buffer>} the minified bundle
 */
export async function emptyVenuesBundle(root) {
  const emptyData = { name: 'empty-venues', setup(build) {
    build.onLoad({ filter: /levels[\\/]venues[\\/].*\.ts$/ }, (args) => {
      const names = [...readFileSync(args.path, 'utf8').matchAll(/^export const (\w+)/gm)]
        .map((found) => found[1]);
      return { contents: names.map((name) => `export const ${name}: any = {};`).join('\n'),
        loader: 'ts' };
    });
  } };
  const built = await esbuild.build({ entryPoints: [root + '/src/main.ts'], bundle: true,
    format: 'esm', minify: true, target: 'es2022', write: false, absWorkingDir: root,
    plugins: [emptyData] });
  return Buffer.from(built.outputFiles[0].contents);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const code = await emptyVenuesBundle(process.argv[2]);
  console.log('no venue data: raw', code.length, 'gzip9', gzipSync(code, { level: 9 }).length,
    'brotli11', brotliCompressSync(code,
      { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length);
}
