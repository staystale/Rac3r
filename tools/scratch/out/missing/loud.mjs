import { readFileSync } from 'node:fs';
const R=22050;
for (const n of process.argv.slice(2)){const b=readFileSync('../dec/'+n+'.f32');const s=new Float32Array(b.buffer,b.byteOffset,b.length>>2);const w=R>>1,e=[];
for(let i=0;i+w<=s.length;i+=w){let a=0;for(let k=0;k<w;k++)a+=s[i+k]*s[i+k];e.push(Math.sqrt(a/w));}
const med=[...e].sort((x,y)=>x-y)[e.length>>1]||1e-9;const top=e.map((v,i)=>[v,i]).sort((x,y)=>y[0]-x[0]).slice(0,3).map(([v,i])=>`${(i*0.5).toFixed(1)}s:${(20*Math.log10(v/med)).toFixed(0)}dB-over-median`);
console.log(n.padEnd(12),top.join('  '));}
