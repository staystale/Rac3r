// _gb_nodata.mjs - the bundle with the venue data files emptied (their exports as {}): what the
// start would carry if every venue's data came only when its level is built. Size only.
import * as esbuild from 'esbuild';
import { readFileSync } from 'node:fs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
const root = process.argv[2];
const emptyData = { name: 'empty-venues', setup(build) {
  build.onLoad({ filter: /levels[\\/]venues[\\/].*\.ts$/ }, (args) => {
    const names = [...readFileSync(args.path, 'utf8').matchAll(/^export const (\w+)/gm)].map((m) => m[1]);
    return { contents: names.map((n) => `export const ${n}: any = {};`).join('\n'), loader: 'ts' };
  });
} };
const built = await esbuild.build({ entryPoints: [root + '/src/main.ts'], bundle: true, format: 'esm',
  minify: true, target: 'es2022', write: false, absWorkingDir: root, plugins: [emptyData] });
const code = Buffer.from(built.outputFiles[0].contents);
console.log('no venue data: raw', code.length, 'gzip9', gzipSync(code, { level: 9 }).length, 'gzip6',
  gzipSync(code).length, 'brotli11', brotliCompressSync(code,
    { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length);
