import fs from 'node:fs';import {pathToFileURL} from 'node:url';
for(const kv of fs.readFileSync(process.argv[2],'utf8').trim().split(/[&,]/)){const [k,v]=kv.split('=');process.env[k.toUpperCase()]=v;}
globalThis.localStorage={getItem:()=>null,setItem(){}};
const im=p=>import(pathToFileURL('C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/n36-streetclimb/'+p).href);
const S=await im('src/story/streetrace.ts'),H=await im('src/story/highwayrun.ts'),V=await im('src/story/save.ts'),B=await im('src/story/fieldblend.ts'),G=await im('src/story/gridplace.ts');
const mid=a=>a.sort((x,y)=>x-y)[a.length>>1],avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(const rep of [5,100,250,400,534,700,900,1100,1350]){const save=V.newSave('game',['driving']);save.rep=rep;save.diff='realish';save.done=['hw-first'];save.owned.push({id:'c1',carId:'coarsa-c',condition:'good',levels:{engine:4,body:4,suspension:4,drivetrain:4,quality:5}});
 const st=[],hw=[];for(let d=0;d<200;d++){const t=1.7e12+d*4.1*36e5;st.push(...S.streetOffers(t,save,{hour:14,isNight:false}));hw.push(...H.offersNow(t,save));}
 const ranks={};for(const v of st)for(const r of B.streetRanks(v))ranks[r]=(ranks[r]||0)+1;const n=Object.values(ranks).reduce((a,b)=>a+b,0);
 console.log(rep,'STREET win',mid(st.map(v=>v.ladder[0])),'fee',mid(st.map(v=>v.fee)),'km',avg(st.map(v=>v.km)).toFixed(1),'rivals',avg(st.map(v=>v.rivals)).toFixed(1),'skill',avg(st.map(v=>v.tune?.skill??0)).toFixed(2),'pace',avg(st.map(v=>v.tune?.pace??0)).toFixed(2),'grid',avg(st.map(v=>G.startSlotByRep('street',rep,v.rivals,v.key)/v.rivals)).toFixed(2),'rep',mid(st.map(v=>v.rep)),Object.entries(ranks).map(([k,v])=>k+' '+Math.round(v/n*100)+'%').join(' '),'| RUN pay',mid(hw.map(v=>v.pay)),'km',avg(hw.map(v=>v.km)).toFixed(1),'traffic',avg(hw.map(v=>v.traffic)).toFixed(2),'rep',mid(hw.map(v=>v.rep)));}
