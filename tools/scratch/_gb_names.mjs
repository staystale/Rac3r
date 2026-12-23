// _gb_names.mjs - which source function a minified bundle name is: the bundle built unminified of
// identifiers is not reproducible, so this prints each name's definition site (the text after it)
// and the source file the bundle byte lies in (metafile order). node tools/scratch/_gb_names.mjs names...
import * as esbuild from 'esbuild';
const root = process.cwd();
const built = await esbuild.build({ entryPoints: [root + '/src/main.ts'], bundle: true, format: 'esm',
  minify: true, target: 'es2022', write: false, absWorkingDir: root });
const text = Buffer.from(built.outputFiles[0].contents).toString('utf8');
for (const name of process.argv.slice(2)) {
  const found = new RegExp(`(function ${name}\\(|[,;{ ]${name}=)`).exec(text);
  console.log(name, found ? text.slice(found.index, found.index + 230).replace(/\n/g, ' ') : 'none');
}
