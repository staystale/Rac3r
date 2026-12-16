#!/bin/sh
# dr-q1.sh 'G json' [diff] [seed] [count] - a quick one-cell summary on the laptop
G="$1" DIFF=${2:-4} SEED=${3:-3} COUNT=${4:-8} node tools/scratch/dr-qrun.mjs | node -e "
const {runs}=JSON.parse(require('fs').readFileSync(0,'utf8'));const f=runs.filter(r=>r.end==='finished');
const rms=Math.sqrt(runs.reduce((a,r)=>a+r.sum,0)/runs.reduce((a,r)=>a+r.n,0)), rs=Math.sqrt(runs.reduce((a,r)=>a+r.sums,0)/Math.max(1,runs.reduce((a,r)=>a+r.ns,0)));
console.log(process.argv[1],'fin',f.length+'/'+runs.length,'pts',(runs.reduce((a,r)=>a+r.pts,0)/runs.length).toFixed(1),'A',(f.reduce((a,r)=>a+r.A,0)/Math.max(1,f.length)).toFixed(1),'D',(f.reduce((a,r)=>a+r.D,0)/Math.max(1,f.length)).toFixed(1),'rms',rms.toFixed(2),'slide',rs.toFixed(2),'share',(100*runs.reduce((a,r)=>a+r.share,0)/runs.length).toFixed(1))" "$G"
