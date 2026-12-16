#!/bin/sh
# dr-q4.sh 'G json' - four quick cells (d4 s3, d4 s5, d2 s3, d2 s5; 8 AI each = 64 runs) pooled into one line, on the laptop
GJ="$1"
for c in "4 3" "4 5" "2 3" "2 5"; do set -- $c; G="$GJ" DIFF=$1 SEED=$2 COUNT=8 node tools/scratch/dr-qrun.mjs | tail -1; done | G="$1" node -e "
const runs=require('fs').readFileSync(0,'utf8').trim().split('\n').flatMap(l=>JSON.parse(l).runs);const f=runs.filter(r=>r.end==='finished'),m=(a)=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
console.log(process.env.G,'| fin',f.length+'/'+runs.length,'pts',m(runs.map(r=>r.pts)).toFixed(1),'A',m(f.map(r=>r.A)).toFixed(1),'D',m(f.map(r=>r.D)).toFixed(1),'rms',Math.sqrt(m(runs.map(r=>r.sum))/m(runs.map(r=>r.n))).toFixed(2),'slide',Math.sqrt(m(runs.map(r=>r.sums))/Math.max(1,m(runs.map(r=>r.ns)))).toFixed(2),'share',(100*m(runs.map(r=>r.share))).toFixed(1))"
