import { drawDiagram, svgTxt } from '../figures.js';

/* Figure 1: busy-wait vs sleep-poll vs condition variable */
const iv=document.getElementById('c4-int'),ivv=document.getElementById('c4-intv'),pst=document.getElementById('c4-pstats');
const EV=730;
const pdraw=()=>{
  const N=+iv.value;ivv.textContent=N+' ms';
  const svg=document.getElementById('c4-poll'),W=720,X0=150,S=(W-X0-120)/1000,o=[],X=t=>X0+t*S;
  svg.setAttribute('viewBox',`0 0 ${W} 236`);
  o.push(`<line x1="${X(EV)}" x2="${X(EV)}" y1="30" y2="192" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="4 3"/>`);
  o.push(svgTxt(X(EV),20,'data ready at 730 ms','el r'));
  const rows=[['Busy-wait',56],['Sleep and poll',112],['Condition variable',168]];
  rows.forEach(([t,y])=>{o.push(svgTxt(10,y+4,t,'nl','start'));o.push(`<line class="ax" x1="${X0}" x2="${X(1000)}" y1="${y}" y2="${y}"/>`);});
  o.push(`<rect class="fr" x="${X0}" y="49" width="${EV*S}" height="14" rx="2"/>`);
  o.push(svgTxt(X(EV)+8,60,'reacts at 730 ms','el','start'));
  const k=Math.ceil(EV/N),wake=k*N;
  for(let i=1;i<=k;i++)o.push(`<rect class="fb" x="${X(i*N)-1.5}" y="104" width="3" height="16" rx="1"/>`);
  o.push(`<rect class="fr" x="${X(EV)}" y="110" width="${(wake-EV)*S}" height="4" rx="2"/>`);
  o.push(svgTxt(X(wake)+8,116,`wakes at ${wake} ms`,'el','start'));
  o.push(`<circle class="fo" cx="${X(EV)}" cy="168" r="6"/>`);
  o.push(svgTxt(X(EV)+12,172,'wakes at 730 ms','el','start'));
  o.push(svgTxt(X0+6,160,'asleep: no CPU used','el m','start'));
  for(let t=0;t<=1000;t+=200){o.push(`<line class="ax" x1="${X(t)}" x2="${X(t)}" y1="200" y2="206"/>`);o.push(svgTxt(X(t),222,t+' ms','el m'));}
  svg.innerHTML=o.join('');
  pst.innerHTML=`<span><b>730 ms</b>of CPU burned busy-waiting</span><span><b>${k} checks</b>sleep-and-poll, waking ${wake-EV} ms late</span><span><b>1 wake-up</b>condition variable, on time</span>`;
};
iv.addEventListener('input',pdraw);pdraw();

/* Figure 2: condition variable producer/consumer stepper */
const C=[
 {p:'preparing order',c:'about to wait',m:null,q:'queue: empty',log:'The queue is empty. The producer is preparing an order (no lock needed); the consumer is about to wait for one.'},
 {p:'preparing order',c:'locks mutex',m:'c',q:'queue: empty',log:'The consumer locks the mutex with a <b>std::unique_lock</b>.'},
 {p:'preparing order',c:'asleep in wait()',m:null,q:'queue: empty',sleep:1,log:'wait() checks the predicate. The queue is empty, so it <b>unlocks the mutex and blocks</b>. The consumer now uses no CPU, and the mutex is free.'},
 {p:'preparing order',c:'spurious wake-up',m:'c',q:'queue: empty',spur:1,log:'A <b>spurious wake-up</b>: nobody notified, but the consumer wakes, relocks, rechecks the predicate (still empty), unlocks and sleeps again. The predicate makes this harmless.'},
 {p:'locks, pushes',c:'asleep in wait()',m:'p',q:'queue: [order]',sleep:1,push:1,log:'The producer locks the mutex and pushes the order.'},
 {p:'notify_one()',c:'asleep in wait()',m:null,q:'queue: [order]',sleep:1,notify:1,log:'The producer leaves its scope (unlocking), <b>then</b> calls notify_one(), so the woken consumer won\'t immediately block on a held mutex.'},
 {p:'preparing next',c:'woken, relocked',m:'c',q:'queue: [order]',log:'The consumer wakes, <b>relocks</b> the mutex and checks the predicate: true, so wait() returns with the lock held.'},
 {p:'preparing next',c:'pops the order',m:'c',q:'queue: empty',pop:1,log:'The consumer pops the order while still holding the lock...'},
 {p:'preparing next',c:'processing',m:null,q:'queue: empty',log:'...then unlocks before processing it. Both threads now do their real work outside the lock.'}];
let ci=0;
const cshow=()=>{
  const S=C[ci],hold=S.m==='p'?'producer':S.m==='c'?'consumer':'nobody';
  const nodes=[{id:'P',kind:'actor',ini:'P',label:'Producer: '+S.p,x:96,y:140},{id:'K',kind:'actor',ini:'C',label:'Consumer: '+S.c,x:624,y:140},
    {id:'M',label:'mutex\nheld by '+hold,x:360,y:50,h:48},{id:'V',label:'condition variable',x:360,y:140,h:38},{id:'Q',kind:'store',label:S.q,x:360,y:236,h:30}];
  const E=[];
  if(S.m==='p')E.push({from:'P',fs:'r',fo:-10,to:'M',ts:'l',label:'holds',seg:2});
  if(S.m==='c')E.push({from:'K',fs:'l',fo:-10,to:'M',ts:'r',label:'holds',seg:2});
  if(S.notify)E.push({from:'P',fs:'r',to:'V',ts:'l',label:'notify_one()'});
  if(S.push)E.push({from:'P',fs:'r',fo:10,to:'Q',ts:'l',label:'push',seg:2});
  if(S.pop)E.push({from:'K',fs:'l',fo:10,to:'Q',ts:'r',label:'pop',seg:2});
  if(S.sleep)E.push({from:'K',fs:'l',to:'V',ts:'r',label:'waiting',r:1});
  if(S.spur)E.push({from:'V',fs:'r',to:'K',ts:'l',label:'spurious wake',r:1});
  drawDiagram('c4-cv-svg',{w:720,h:272,nodes,edges:E});
  document.getElementById('c4-clog').innerHTML=S.log;document.getElementById('c4-cstep').textContent=`Step ${ci} of ${C.length-1}`;
  document.getElementById('c4-cnext').disabled=ci===C.length-1;
};
document.getElementById('c4-cnext').addEventListener('click',()=>{if(ci<C.length-1){ci++;cshow();}});
document.getElementById('c4-creset').addEventListener('click',()=>{ci=0;cshow();});
cshow();

/* Figure 3: where futures come from */
drawDiagram('c4-futmap',{w:800,h:300,
  nodes:[
    {id:'a',label:'std::async(f)\nruns f, stores its result',x:140,y:60,h:48},
    {id:'t',label:'std::packaged_task<R()>\nresult stored when invoked',x:140,y:140,h:48},
    {id:'p',label:'std::promise<T>\nyou call set_value()',x:140,y:220,h:48},
    {id:'s',kind:'store',label:'shared state\nvalue or exception',x:430,y:140,h:52,hl:1},
    {id:'f',label:'std::future<T>\none owner; get() once',x:672,y:84,h:48},
    {id:'sf',label:'std::shared_future<T>\ncopyable; many readers',x:672,y:220,h:48}],
  edges:[
    {from:'a',fs:'r',to:'s',ts:'l',tO:-26},{from:'t',fs:'r',to:'s',ts:'l'},{from:'p',fs:'r',to:'s',ts:'l',tO:26},
    {from:'s',fs:'r',to:'f',ts:'l'},{from:'f',fs:'b',to:'sf',ts:'t',label:'share()'}],
  notes:[{x:140,y:278,text:'destroyed without a value: broken_promise',r:1},{x:430,y:212,text:'get() returns the value\nor rethrows the exception',c:'m'}]
});

/* Figure 4: ATM state machine */
drawDiagram('c4-atm',{w:760,h:350,
  nodes:[
    {id:'w',label:'Waiting for card',x:110,y:70,h:40},
    {id:'g',label:'Getting PIN',x:380,y:70,h:40},
    {id:'v',label:'Verifying PIN',x:640,y:70,h:40},
    {id:'d',label:'Done',x:110,y:250,w:100,h:40,hl:1},
    {id:'c',label:'Waiting for confirmation',x:380,y:250,h:40},
    {id:'a',label:'Waiting for amount',x:640,y:250,h:40}],
  edges:[
    {from:'w',fs:'r',to:'g',ts:'l',label:'card inserted'},
    {from:'g',fs:'r',to:'v',ts:'l',label:'final digit'},
    {from:'v',fs:'b',to:'a',ts:'t',label:'PIN OK'},
    {from:'a',fs:'l',to:'c',ts:'r',label:'withdraw'},
    {from:'c',fs:'l',to:'d',ts:'r',label:'bank replied'},
    {from:'d',fs:'t',to:'w',ts:'b',label:'card taken'}],
  notes:[{x:380,y:30,text:'digit or clear-last: stay in this state',c:'m'},
         {x:380,y:318,text:'Cancel (from Getting PIN or Waiting for amount) and "PIN not OK" also go to Done',r:1},
         {x:380,y:338,text:'From Waiting for confirmation: issue cash, or show "insufficient funds"; then Done',c:'m'}]
});

/* Figure 5: latch vs barrier timelines */
{
  const svg=document.getElementById('c4-lb'),W=720,X0=96,U=(W-X0-24)/12,o=[],X=t=>X0+t*U;
  svg.setAttribute('viewBox',`0 0 ${W} 360`);
  const bar=(y,a,b,c,h=14)=>o.push(`<rect class="${c}" x="${X(a)+1}" y="${y-h/2}" width="${(b-a)*U-2}" height="${h}" rx="2"/>`);
  const wt=(y,a,b)=>{if(b>a)o.push(`<rect class="fr" x="${X(a)+1}" y="${y-2}" width="${(b-a)*U-2}" height="4" rx="2"/>`);};
  const dia=(t,y)=>o.push(`<path class="fk" d="M${X(t)},${y-7}l6,7l-6,7l-6,-7z"/>`);
  const vline=(t,y1,y2)=>o.push(`<line x1="${X(t)}" x2="${X(t)}" y1="${y1}" y2="${y2}" stroke="var(--ink)" stroke-width="1.25" stroke-dasharray="4 3"/>`);
  o.push(svgTxt(10,22,'Latch, count 3','nl','start'));
  [[3,9],[5,10],[4,8]].forEach(([c,e],i)=>{const y=52+i*28;o.push(svgTxt(10,y+4,'Worker '+(i+1),'el','start'));bar(y,0,c,'fb');dia(c,y);bar(y,c,e,'fb',6);});
  o.push(svgTxt(10,140,'Main','el','start'));wt(136,0.3,5);bar(136,5,10,'fo');
  vline(5,40,150);o.push(svgTxt(X(5)+8,160,'count reaches 0: main released, latch stays open','el','start'));
  o.push(svgTxt(10,196,'Barrier, 3 threads','nl','start'));
  [[3,2],[5,3],[4,4]].forEach(([p1,p2],i)=>{const y=226+i*28;o.push(svgTxt(10,y+4,'Thread '+(i+1),'el','start'));bar(y,0,p1,'fb');wt(y,p1,5);bar(y,5,5+p2,'fb');wt(y,5+p2,9);bar(y,9,11,'fb');});
  vline(5,212,296);vline(9,212,296);
  o.push(svgTxt(X(5),308,'all arrived: release','el'));o.push(svgTxt(X(9),308,'reset, reused','el'));
  const lg=[['fb','working'],['fr','blocked, waiting'],['fo','main processes results']];
  lg.forEach(([c,t],i)=>{const x=X0+[0,130,290][i];o.push(`<rect class="${c}" x="${x}" y="${c==='fr'?336:330}" width="16" height="${c==='fr'?4:14}" rx="2"/>`);o.push(svgTxt(x+22,342,t,'el','start'));});
  o.push(`<path class="fk" d="M${X0+490},${330}l6,7l-6,7l-6,-7z"/>`);o.push(svgTxt(X0+502,342,'count_down()','el','start'));
  svg.innerHTML=o.join('');
}
