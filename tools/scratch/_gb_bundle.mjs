import * as esbuild from 'esbuild';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { readFileSync } from 'node:fs';
const root = process.argv[2];
const r = await esbuild.build({entryPoints:[root+'/src/main.ts'],bundle:true,format:'esm',minify:true,target:'es2022',write:false,metafile:true,absWorkingDir:root});
const code = Buffer.from(r.outputFiles[0].contents);
console.log('bundle', code.length, 'gz', gzipSync(code,{level:9}).length, 'gz6', gzipSync(code).length, 'br', brotliCompressSync(code,{params:{[constants.BROTLI_PARAM_QUALITY]:11}}).length);
const outs = Object.values(r.metafile.outputs)[0].inputs;
const by={}; let venue=0, venueGz=0;
for (const [f,v] of Object.entries(outs)) { const d=f.split('/').slice(0,3).join('/'); by[d]=(by[d]||0)+v.bytesInOutput; if(/levels\/venues\//.test(f)) venue+=v.bytesInOutput; }
console.log(Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,10));
console.log('venues bytesInOutput', venue);
console.log(Object.entries(outs).sort((a,b)=>b[1].bytesInOutput-a[1].bytesInOutput).slice(0,12).map(([f,v])=>[f,v.bytesInOutput]));
// source gz of venue files
