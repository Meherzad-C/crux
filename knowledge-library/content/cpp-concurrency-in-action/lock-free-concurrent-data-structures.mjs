import { drawDiagram } from '../figures.js';

/* Shared renderer for small linked-list states */
const XS={A:250,B:410,C:570};
const listDiagram=(id,S,opts)=>{
  const reach=new Set();let p=S.head;while(p&&!reach.has(p)){reach.add(p);p=S.next[p];}
  const nodes=[{id:'H',label:opts.headLabel||'head',x:84,y:80,w:opts.headW||80,h:opts.headH||36}],E=[],notes=[];
  Object.keys(S.next).forEach(n=>{
    const y=reach.has(n)?80:200,lab=(S.label&&S.label[n])||n,freed=S.freed&&S.freed[n];
    nodes.push({id:n,label:lab,x:XS[n],y,w:110,h:36,kind:freed?'ext':'box',hl:S.bad&&S.bad[n]?1:0});});
  const Y=n=>reach.has(n)?80:200;
  if(S.head)E.push(Y(S.head)===80?{from:'H',fs:'r',to:S.head,ts:'l',r:S.headRed?1:0}:{from:'H',fs:'b',to:S.head,ts:'l',r:S.headRed?1:0});
  const mids={A:132,B:152};
  Object.entries(S.next).forEach(([n,t])=>{if(!t)return;
    if(Y(n)===80&&Y(t)===80)E.push({from:n,fs:'r',to:t,ts:'l',label:'next'});
    else if(Y(n)===200&&Y(t)===80)E.push({from:n,fs:'t',to:t,ts:'b',mid:mids[n]||140,tO:n==='A'?-14:14});
    else E.push({from:n,fs:'r',to:t,ts:'l'});});
  (opts.notes||[]).forEach(x=>notes.push(x));
  drawDiagram(id,{w:720,h:opts.h||250,nodes,edges:E,notes});
};

/* Figure 1: concurrent push, plain store vs compare-exchange */
const P={
 cas:[
  {head:'C',next:{A:null,B:null,C:null},log:'C is on the stack. T1 has built node A and T2 node B, privately: nobody else can see them yet.'},
  {head:'C',next:{A:'C',B:null,C:null},log:'T1 reads head (C) and sets A.next = C.'},
  {head:'C',next:{A:'C',B:'C',C:null},log:'T2 also reads head (C) and sets B.next = C.'},
  {head:'B',next:{A:'C',B:'C',C:null},log:'T2: compare_exchange_weak(head, expected C, desired B). head is still C, so it <b>succeeds</b>: head → B → C.'},
  {head:'B',next:{A:'B',B:'C',C:null},log:'T1: compare_exchange_weak(head, expected C, desired A) <b>fails</b>: head is now B. The failed call copies the current head into A.next, so A.next is now B.'},
  {head:'A',next:{A:'B',B:'C',C:null},log:'T1 loops and tries again: expected B, head is B, <b>success</b>. head → A → B → C. Nothing was lost.'}],
 plain:[
  {head:'C',next:{A:null,B:null,C:null},log:'C is on the stack. T1 has built node A and T2 node B, privately.'},
  {head:'C',next:{A:'C',B:null,C:null},log:'T1 reads head (C) and sets A.next = C.'},
  {head:'C',next:{A:'C',B:'C',C:null},log:'T2 also reads head (C) and sets B.next = C.'},
  {head:'B',next:{A:'C',B:'C',C:null},log:'T2 stores head = B. The stack is B → C.'},
  {head:'A',next:{A:'C',B:'C',C:null},bad:{B:1},log:'T1 stores head = A, but A.next is still C. <b>B is unreachable</b>: T2\'s push has been silently lost (and leaked).'}]};
let pm='cas',pi=0;
const pshow=()=>{const S=P[pm][pi];const notes=[];
  ['A','B'].forEach(n=>{let r=S.head,on=false;while(r){if(r===n)on=true;r=S.next[r];}if(!on)notes.push({x:XS[n],y:240,text:S.bad&&S.bad[n]?'lost':(n==='A'?'T1\'s node':'T2\'s node'),r:S.bad&&S.bad[n]?1:0,c:'m'});});
  listDiagram('c7-push',{...S,label:{A:'A (T1)',B:'B (T2)',C:'C'}},{notes});
  document.getElementById('c7-plog').innerHTML=S.log;document.getElementById('c7-pstep').textContent=`Step ${pi} of ${P[pm].length-1}`;
  document.getElementById('c7-pnext').disabled=pi===P[pm].length-1;};
document.getElementById('c7-pnext').addEventListener('click',()=>{if(pi<P[pm].length-1){pi++;pshow();}});
document.getElementById('c7-preset').addEventListener('click',()=>{pi=0;pshow();});
document.querySelectorAll('#c7-pushsim [data-pm]').forEach(b=>b.addEventListener('click',()=>{pm=b.dataset.pm;pi=0;
  document.querySelectorAll('#c7-pushsim [data-pm]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));pshow();}));
pshow();

/* Figure 2: progress guarantees */
drawDiagram('c7-ladder',{w:780,h:190,
  nodes:[
    {id:'b',label:'Blocking\nmay be suspended',x:92,y:60,h:50},
    {id:'o',label:'Obstruction-free\nalone, it finishes',x:282,y:60,h:50},
    {id:'l',label:'Lock-free\nsomeone finishes',x:468,y:60,h:50,hl:1},
    {id:'w',label:'Wait-free\neveryone finishes',x:662,y:60,h:50}],
  edges:[{from:'b',fs:'r',to:'o',ts:'l'},{from:'o',fs:'r',to:'l',ts:'l'},{from:'l',fs:'r',to:'w',ts:'l'}],
  notes:[{x:390,y:122,text:'weaker  →  stronger progress guarantee',c:'m'},
         {x:390,y:150,text:'A spinlock calls no blocking functions, yet is not lock-free: one stalled holder stops everyone',r:1},
         {x:390,y:174,text:'Most of this chapter\'s code is lock-free but not wait-free (its retry loops are unbounded)',c:'m'}]
});

/* Figure 3: hazard pointers */
drawDiagram('c7-hp',{w:720,h:300,
  groups:[{x:16,y:20,w:256,h:226,label:'hazard pointers, one per thread'}],
  nodes:[
    {id:'s1',label:'T1: reading X',x:144,y:84,h:36},
    {id:'s2',label:'T2: (none)',x:144,y:144,h:36},
    {id:'s3',label:'T3: reading Y',x:144,y:204,h:36},
    {id:'X',label:'node X',x:420,y:84,w:110,h:36,hl:1},
    {id:'Z',label:'node Z',x:420,y:144,w:110,h:36},
    {id:'Y',label:'node Y',x:420,y:204,w:110,h:36},
    {id:'R',kind:'ext',label:'reclaim list\nX, Z',x:630,y:144,h:52}],
  edges:[
    {from:'s1',fs:'r',to:'X',ts:'l'},{from:'s3',fs:'r',to:'Y',ts:'l'},
    {from:'R',fs:'l',fo:-14,to:'X',ts:'r',label:'keep',seg:2,r:1},
    {from:'R',fs:'l',fo:14,to:'Z',ts:'r',tO:14,label:'delete'}],
  notes:[{x:360,y:280,text:'Before deleting, scan every slot: a node named in any slot waits for a later pass'}]
});

/* Figure 4: the ABA problem */
const A={
 plain:[
  {head:'A',next:{A:'B',B:'C',C:null},log:'The stack is A → B → C.'},
  {head:'A',next:{A:'B',B:'C',C:null},snap:'T1 starts pop(): saw head = A, next = B, then stalls',log:'Thread 1 starts pop(): it reads head = A and A.next = B, then is <b>suspended</b> before its compare-exchange.'},
  {head:'B',next:{A:'B',B:'C',C:null},snap:'T1 (stalled): head = A, next = B',log:'Thread 2 pops A. head → B.'},
  {head:'C',next:{A:'B',B:'C',C:null},freed:{B:1},label:{B:'B (freed)'},snap:'T1 (stalled): head = A, next = B',log:'Thread 2 pops B and <b>frees</b> it. head → C.'},
  {head:'A',next:{A:'C',B:'C',C:null},freed:{B:1},label:{A:'A (reused)',B:'B (freed)'},snap:'T1 (stalled): head = A, next = B',log:'Thread 2 pushes a new node that happens to reuse A\'s address (say, from a free list). head is "A" again, now pointing at C.'},
  {head:'B',next:{A:'C',B:'C',C:null},freed:{B:1},bad:{B:1},headRed:1,label:{A:'A (taken by T1)',B:'B (freed!)'},snap:'T1: compare_exchange(head, A, B) succeeded',log:'Thread 1 wakes: compare_exchange(head, expected A, desired B). head <b>is</b> A, so it succeeds and installs B, <b>which was freed</b>. The stack is corrupt.'}],
 count:[
  {head:'A',cnt:1,next:{A:'B',B:'C',C:null},log:'The stack is A → B → C. head carries a counter, bumped on every change.'},
  {head:'A',cnt:1,next:{A:'B',B:'C',C:null},snap:'T1 starts pop(): saw head = A (count 1), next = B, then stalls',log:'Thread 1 reads head = (A, count 1) and A.next = B, then is suspended.'},
  {head:'B',cnt:2,next:{A:'B',B:'C',C:null},snap:'T1 (stalled): head = A (count 1), next = B',log:'Thread 2 pops A: head → (B, count 2).'},
  {head:'C',cnt:3,next:{A:'B',B:'C',C:null},freed:{B:1},label:{B:'B (freed)'},snap:'T1 (stalled): head = A (count 1), next = B',log:'Thread 2 pops B and frees it: head → (C, count 3).'},
  {head:'A',cnt:4,next:{A:'C',B:'C',C:null},freed:{B:1},label:{A:'A (reused)',B:'B (freed)'},snap:'T1 (stalled): head = A (count 1), next = B',log:'Thread 2 pushes a recycled node at A\'s address: head → (A, count 4).'},
  {head:'C',cnt:5,next:{A:'C',B:'C',C:null},freed:{B:1},label:{A:'A (taken by T1)',B:'B (freed)'},snap:'T1: CAS with (A, 1) failed; retried with (A, 4), next = C',log:'Thread 1\'s compare-exchange expects (A, count 1) but finds (A, count 4): it <b>fails</b>, reloads, sees next = C, and retries correctly. head → (C, count 5).'}]};
let am='plain',ai=0;
const ashow=()=>{const S=A[am][ai];
  const notes=S.snap?[{x:360,y:300,text:S.snap,r:ai===A[am].length-1&&am==='plain'?1:0,c:'b'}]:[];
  listDiagram('c7-aba',S,{h:320,headLabel:am==='count'?`head\n(count ${S.cnt})`:'head',headW:96,headH:am==='count'?46:36,notes});
  document.getElementById('c7-alog').innerHTML=S.log;document.getElementById('c7-astep').textContent=`Step ${ai} of ${A[am].length-1}`;
  document.getElementById('c7-anext').disabled=ai===A[am].length-1;};
document.getElementById('c7-anext').addEventListener('click',()=>{if(ai<A[am].length-1){ai++;ashow();}});
document.getElementById('c7-areset').addEventListener('click',()=>{ai=0;ashow();});
document.querySelectorAll('#c7-abasim [data-am]').forEach(b=>b.addEventListener('click',()=>{am=b.dataset.am;ai=0;
  document.querySelectorAll('#c7-abasim [data-am]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));ashow();}));
ashow();
