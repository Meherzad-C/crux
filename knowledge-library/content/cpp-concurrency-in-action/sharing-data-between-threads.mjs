import { drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Figure 1: doubly linked list delete stepper */
const L=[
 {log:'A doubly linked list. Invariant: if X.next is Y, then Y.prev is X. Press <b>Next step</b> to delete N.',n:'live'},
 {log:'(a) Identify the node to delete: N.',n:'hl'},
 {log:'(b) A.next now skips N and points to C. But C.prev still points to N: <b>the invariant is broken</b>. A reader walking forwards skips N; a thread deleting C right now could corrupt the list.',n:'hl',an:1,cpN:'bad'},
 {log:'(c) C.prev now points to A. Both directions agree again: the invariant holds.',n:'hl',an:1,cpA:1},
 {log:'(d) N is deleted. Only the thread doing the deletion should ever have seen state (b).',n:'gone',an:1,cpA:1}];
let li=0;
const lshow=()=>{
  const S=L[li],nodes=[{id:'A',label:'A',x:130,y:112,w:90,h:40},{id:'C',label:'C',x:590,y:112,w:90,h:40}];
  nodes.push(S.n==='gone'?{id:'N',label:'N (deleted)',x:360,y:112,w:110,h:40,kind:'ext'}:{id:'N',label:'N',x:360,y:112,w:90,h:40,hl:S.n==='hl'?1:0});
  const E=[];
  if(!S.an)E.push({from:'A',fs:'r',fo:-10,to:'N',ts:'l',tO:-10,label:'next'});
  if(S.n!=='gone'){E.push({from:'N',fs:'r',fo:-10,to:'C',ts:'l',tO:-10,label:'next'});E.push({from:'N',fs:'l',fo:10,to:'A',ts:'r',tO:10,label:'prev',ls:'b'});}
  if(!S.cpA)E.push({from:'C',fs:'l',fo:10,to:'N',ts:'r',tO:10,label:S.cpN?'prev (stale)':'prev',ls:'b',r:S.cpN?1:0});
  if(S.an)E.push({from:'A',fs:'t',to:'C',ts:'t',mid:38,label:'A.next (new)'});
  if(S.cpA)E.push({from:'C',fs:'b',to:'A',ts:'b',mid:190,label:'C.prev (new)',ls:'b'});
  drawDiagram('c3-list',{w:720,h:222,nodes,edges:E});
  document.getElementById('c3-llog').innerHTML=S.log;document.getElementById('c3-lstep').textContent=`Step ${li} of ${L.length-1}`;
  document.getElementById('c3-lnext').disabled=li===L.length-1;
};
document.getElementById('c3-lnext').addEventListener('click',()=>{if(li<L.length-1){li++;lshow();}});
document.getElementById('c3-lreset').addEventListener('click',()=>{li=0;lshow();});
lshow();

/* Figure 2: stack interface race toggle */
const lanes=[{id:'a',label:'Thread A',x:110},{id:'s',label:'shared stack',x:360},{id:'b',label:'Thread B',x:610}];
const SP={
 split:{h:372,msgs:[{f:'a',t:'s',y:96,label:'empty()? no'},{f:'b',t:'s',y:128,label:'empty()? no'},{f:'a',t:'s',y:160,label:'top() gives 2'},{f:'b',t:'s',y:192,label:'top() gives 2',r:1},
   {f:'a',t:'s',y:224,label:'pop() removes 2'},{f:'b',t:'s',y:256,label:'pop() removes 1',r:1}],
   marks:[{lane:'s',y:62,text:'[1, 2]  top is 2'},{lane:'a',y:300,text:'do_something(2)'},{lane:'b',y:300,text:'do_something(2)',r:1}],
   notes:[{x:360,y:350,text:'2 is processed twice; 1 is removed without ever being read',r:1}],
   log:'Each call is locked, yet the <b>interleaving</b> between calls lets both threads read the same top value before either pops.'},
 comb:{h:300,msgs:[{f:'a',t:'s',y:104,label:'pop() returns 2'},{f:'b',t:'s',y:176,label:'pop() returns 1'}],
   marks:[{lane:'s',y:62,text:'[1, 2]  top is 2'},{lane:'s',y:140,text:'[1]'},{lane:'s',y:212,text:'[ ]'},{lane:'a',y:250,text:'do_something(2)'},{lane:'b',y:250,text:'do_something(1)'}],
   notes:[{x:360,y:286,text:'read and remove happen under one lock: each value handled once'}],
   log:'With read-and-remove in <b>one locked call</b>, there is no gap between them for another thread to slip into.'}};
const sshow=k=>{const S=SP[k];drawSeq('c3-stack',{w:720,h:S.h,lanes,msgs:S.msgs,marks:S.marks,notes:S.notes});document.getElementById('c3-slog').innerHTML=S.log;
  document.querySelectorAll('#c3-stackfig [data-si]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.si===k)));};
document.querySelectorAll('#c3-stackfig [data-si]').forEach(b=>b.addEventListener('click',()=>sshow(b.dataset.si)));
sshow('split');

/* Figure 3: deadlock simulator */
const D={
 naive:[
  {h:{},w:{},log:'Thread 1 calls swap(x, y); Thread 2 calls swap(y, x). Each locks its <b>first argument</b>, then its second.'},
  {h:{x:1},w:{},log:'Thread 1 locks x, its first argument.'},
  {h:{x:1,y:2},w:{},log:'Thread 2 locks y, its first argument.'},
  {h:{x:1,y:2},w:{1:'y'},log:'Thread 1 tries to lock y. Thread 2 holds it, so Thread 1 blocks, still holding x.'},
  {h:{x:1,y:2},w:{1:'y',2:'x'},dead:1,log:'<b>Deadlock.</b> Thread 2 tries to lock x, held by Thread 1. Each waits for the other, forever.'}],
 order:[
  {h:{},w:{},log:'Same calls, but both threads always lock the mutex with the <b>lower address</b> first: here x, then y.'},
  {h:{x:1},w:{},log:'Thread 1 locks x.'},
  {h:{x:1},w:{2:'x'},log:'Thread 2 also starts with x, so it blocks at once while holding nothing.'},
  {h:{x:1,y:1},w:{2:'x'},log:'Thread 1 locks y and performs the swap.'},
  {h:{x:2},w:{},log:'Thread 1 unlocks both. Thread 2 wakes up holding x.'},
  {h:{x:2,y:2},w:{},done:1,log:'Thread 2 locks y and swaps. Both finished: no cycle was possible.'}],
 lock:[
  {h:{},w:{},log:'Same calls, each using <b>std::scoped_lock(a.m, b.m)</b>. It never waits for one mutex while holding another.'},
  {h:{x:1},w:{},log:'Thread 1 locks x (one typical algorithm: lock one, then try_lock the rest).'},
  {h:{x:1,y:2},w:{},log:'Thread 2 locks y.'},
  {h:{y:2},w:{1:'y'},log:'Thread 1\'s try_lock(y) fails, so it <b>backs off</b>: releases x and waits for y instead.'},
  {h:{x:2,y:2},w:{1:'y'},log:'Thread 2\'s try_lock(x) now succeeds. It holds both and swaps.'},
  {h:{x:1,y:1},w:{},done:1,log:'Thread 2 unlocks; Thread 1 gets both and swaps. Nobody waited while holding a partial set.'}]};
let dm='naive',di=0;
const dshow=()=>{
  const S=D[dm][di];
  const nodes=[{id:'t1',kind:'actor',ini:'T1',label:'Thread 1: swap(x, y)',x:110,y:132},{id:'t2',kind:'actor',ini:'T2',label:'Thread 2: swap(y, x)',x:610,y:132},
    {id:'x',label:'x.m',x:360,y:52,w:110,h:38,hl:S.dead?1:0},{id:'y',label:'y.m',x:360,y:212,w:110,h:38,hl:S.dead?1:0}];
  const E=[],side={1:['t1','r','l'],2:['t2','l','r']};
  const add=(t,m,red)=>{const [id,fs,ts]=side[t];E.push({from:id,fs,fo:m==='x'?-10:10,to:m,ts,label:red?'waits for':'holds',seg:2,r:red?1:0});};
  Object.entries(S.h).forEach(([m,t])=>add(t,m,0));
  Object.entries(S.w).forEach(([t,m])=>add(+t,m,1));
  drawDiagram('c3-dead-svg',{w:720,h:262,nodes,edges:E,notes:S.dead?[{x:360,y:140,text:'cycle: T1 → y → T2 → x → T1',r:1}]:S.done?[{x:360,y:140,text:'both swaps completed'}]:[]});
  document.getElementById('c3-dlog').innerHTML=S.log;document.getElementById('c3-dstep').textContent=`Step ${di} of ${D[dm].length-1}`;
  document.getElementById('c3-dnext').disabled=di===D[dm].length-1;
};
document.getElementById('c3-dnext').addEventListener('click',()=>{if(di<D[dm].length-1){di++;dshow();}});
document.getElementById('c3-dreset').addEventListener('click',()=>{di=0;dshow();});
document.querySelectorAll('#c3-deadsim [data-dm]').forEach(b=>b.addEventListener('click',()=>{dm=b.dataset.dm;di=0;
  document.querySelectorAll('#c3-deadsim [data-dm]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));dshow();}));
dshow();

/* Figure 4: lock hierarchy */
drawDiagram('c3-hier',{w:760,h:330,
  nodes:[
    {id:'h',label:'high_level_mutex\nlevel 10000',x:400,y:56,h:48},
    {id:'o',label:'other_mutex\nlevel 6000',x:400,y:156,h:48},
    {id:'l',label:'low_level_mutex\nlevel 5000',x:400,y:256,h:48}],
  edges:[
    {from:'h',fs:'r',to:'l',ts:'r',mid:560,label:'thread_a holds 10000,\nthen locks 5000: allowed'},
    {from:'o',fs:'l',to:'h',ts:'l',mid:240,label:'thread_b holds 6000,\nthen locks 10000: error',ls:'l',seg:1,r:1}],
  notes:[{x:400,y:318,text:'Rule: while holding a lock, only lock mutexes with a lower level',c:'m'}]
});

/* Figure 5: lock granularity timelines */
{
  const svg=document.getElementById('c3-gran-svg'),W=720,X0=96,U=(W-X0-90)/12,o=[];
  svg.setAttribute('viewBox',`0 0 ${W} 280`);
  const seg=(y,a,b,cls,h=22)=>o.push(`<rect class="${cls}" x="${X0+a*U+1}" y="${y-h/2}" width="${(b-a)*U-2}" height="${h}" rx="3"/>`);
  const wait=(y,a,b)=>o.push(`<rect class="fr" x="${X0+a*U+1}" y="${y-2}" width="${(b-a)*U-2}" height="4" rx="2"/>`);
  o.push(svgTxt(10,26,'Lock held for the whole job','nl','start'));
  o.push(svgTxt(10,58,'Thread 1','el','start'));seg(54,0,6,'fo');
  o.push(svgTxt(10,90,'Thread 2','el','start'));wait(86,0,6);seg(86,6,12,'fo');
  o.push(svgTxt(X0+12*U+8,90,'done at 12','el r','start'));
  o.push(svgTxt(10,138,'Unlocked while processing','nl','start'));
  o.push(svgTxt(10,170,'Thread 1','el','start'));seg(166,0,1,'fo');seg(166,1,5,'fb');seg(166,5,6,'fo');
  o.push(svgTxt(10,202,'Thread 2','el','start'));wait(198,0,1);seg(198,1,2,'fo');seg(198,2,6,'fb');seg(198,6,7,'fo');
  o.push(svgTxt(X0+7*U+8,202,'done at 7','el b','start'));
  for(let v=0;v<=12;v+=2){o.push(`<line class="ax" x1="${X0+v*U}" x2="${X0+v*U}" y1="222" y2="228"/>`);o.push(svgTxt(X0+v*U,242,String(v),'el m'));}
  const lg=[['fo','holding the lock'],['fb','working, no lock'],['fr','waiting for the lock']];
  lg.forEach(([c,t],i)=>{const x=X0+i*170;o.push(`<rect class="${c}" x="${x}" y="${c==='fr'?262:256}" width="16" height="${c==='fr'?4:14}" rx="2"/>`);o.push(svgTxt(x+22,268,t,'el','start'));});
  svg.innerHTML=o.join('');
}
