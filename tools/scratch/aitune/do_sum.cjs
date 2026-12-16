// do_sum.cjs: one line per run (stdin = do_run output): node do_sum.cjs <tag>
const rl=require('readline').createInterface({input:process.stdin});
rl.on('line',l=>{if(!l.startsWith('{'))return;const r=JSON.parse(l);const hp=r.hairpins.filter(x=>x);
 console.log(process.argv[2]||'', r.lv,r.mode,'d'+r.d,'s'+r.seed,'time',r.time,'off',r.offS,'spins',r.spins,'puts',r.puts,'hits',r.hits,'hpSec',hp.reduce((a,x)=>a+x.sec,0).toFixed(1),'hpOff',hp.reduce((a,x)=>a+x.off,0).toFixed(1),'hpSpin',hp.reduce((a,x)=>a+x.spins,0).toFixed(1),'hb',hp.reduce((a,x)=>a+x.hb,0))});
