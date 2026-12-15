import { drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Figure 1: work-stealing pool architecture */
drawDiagram('c9-hero',{w:760,h:330,
  nodes:[
    {id:'o',kind:'ext',label:'outside threads',x:120,y:50,h:36},
    {id:'q',kind:'store',label:'pool queue',x:380,y:50,h:30},
    {id:'w1',label:'worker 1',x:160,y:180,w:110,h:40},{id:'w2',label:'worker 2',x:380,y:180,w:110,h:40},{id:'w3',label:'worker 3',x:600,y:180,w:110,h:40},
    {id:'d1',label:'deque 1\nLIFO for its owner',x:160,y:270,h:46},{id:'d2',label:'deque 2\nLIFO for its owner',x:380,y:270,h:46,hl:1},{id:'d3',label:'deque 3\nLIFO for its owner',x:600,y:270,h:46}],
  edges:[
    {from:'o',fs:'r',to:'q',ts:'l',label:'submit()'},
    {from:'q',fs:'b',to:'w2',ts:'t',label:'try_pop()'},{from:'q',fs:'b',fo:-30,to:'w1',ts:'t'},{from:'q',fs:'b',fo:30,to:'w3',ts:'t'},
    {from:'w1',fs:'b',to:'d1',ts:'t'},{from:'w2',fs:'b',to:'d2',ts:'t'},{from:'w3',fs:'b',to:'d3',ts:'t'},
    {from:'w1',fs:'r',fo:10,to:'d2',ts:'l',label:'steal oldest',r:1}],
  notes:[{x:380,y:318,text:'owner pushes and pops at the front; thieves take from the back',c:'m'}]
});

/* Figure 2: pool starvation */
drawDiagram('c9-dead',{w:760,h:290,
  nodes:[
    {id:'w1',label:'worker 1\nwaiting for A\'s lower half',x:150,y:70,h:50,hl:1},
    {id:'w2',label:'worker 2\nwaiting for B\'s lower half',x:610,y:70,h:50,hl:1},
    {id:'q',kind:'store',label:'queue\nA-lower, B-lower',x:380,y:196,h:46}],
  edges:[
    {from:'w1',fs:'b',to:'q',ts:'l',label:'blocked on future',r:1,ls:'l'},
    {from:'w2',fs:'b',to:'q',ts:'r',label:'blocked on future',r:1}],
  notes:[{x:380,y:262,text:'no free worker can run either task: the pool deadlocks',r:1},{x:380,y:282,text:'fix: call run_pending_task() while waiting',c:'m'}]
});

/* Figure 3: shared queue vs local queues vs work stealing */
let pm='steal',S;
const reset=()=>{S={shared:[32],local:[[],[],[],[]],tick:0,done:0,ops:1,idle:0,act:['','','',''],fin:false};};
const step=()=>{
  if(S.fin)return;S.tick++;const add=[[],[],[],[]],addShared=[];
  for(let i=0;i<4;i++){
    let t=null,how='ran';
    if(pm!=='shared'&&S.local[i].length)t=S.local[i].shift();
    else if(S.shared.length){t=S.shared.shift();S.ops++;how='took from shared';}
    else if(pm==='steal'){for(let k=1;k<4;k++){const j=(i+k)%4;if(S.local[j].length){t=S.local[j].pop();how=`stole from W${j+1}`;break;}}}
    if(t===null){S.idle++;S.act[i]='idle';continue;}
    S.done++;S.act[i]=`${how}: size ${t}`;
    if(t>1){if(pm==='shared'){addShared.push(t/2,t/2);S.ops+=2;}else add[i].push(t/2,t/2);}
  }
  addShared.forEach(x=>S.shared.push(x));add.forEach((a,i)=>S.local[i].unshift(...a));
  if(S.done>=63)S.fin=true;
};
const draw=()=>{
  const svg=document.getElementById('c9-pool'),o=[],X0=300,SQ=26,MAX=14;
  svg.setAttribute('viewBox','0 0 720 340');
  const row=(y,list)=>{list.slice(0,MAX).forEach((v,k)=>{o.push(`<rect class="nd" x="${X0+k*SQ}" y="${y-11}" width="${SQ-4}" height="22" rx="3"/>`);o.push(svgTxt(X0+k*SQ+(SQ-4)/2,y+4,String(v),'el'));});
    if(list.length>MAX)o.push(svgTxt(X0+MAX*SQ+4,y+4,`+${list.length-MAX}`,'el m','start'));if(!list.length)o.push(svgTxt(X0,y+4,'empty','el m','start'));};
  o.push(svgTxt(16,44,'shared queue','nl','start'));row(40,S.shared);
  o.push(`<line class="ax" x1="16" x2="704" y1="70" y2="70"/>`);
  for(let i=0;i<4;i++){const y=104+i*58;o.push(svgTxt(16,y+4,`worker ${i+1}`,'nl','start'));
    o.push(svgTxt(110,y+4,S.act[i]||'waiting to start',S.act[i]==='idle'?'el r':(S.act[i].startsWith('stole')?'el b':'el'),'start'));row(y,S.local[i]);}
  o.push(svgTxt(X0,328,pm==='shared'?'(no local queues in this design)':'each worker\'s own queue: front on the left',`el m`,'start'));
  svg.innerHTML=o.join('');
  document.getElementById('c9-stats').innerHTML=`<span><b>${S.tick}</b>ticks so far</span><span><b>${S.done} / 63</b>tasks done</span><span><b class="metric-accent">${S.ops}</b>shared-queue operations</span><span><b>${S.idle}</b>idle worker-ticks</span>`;
  const msg={shared:'Every task is pushed to and popped from the one shared queue: good balance, but heavy traffic on a single structure.',
    local:'Only the first task reaches the shared queue. Its subtasks pile up on that one worker\'s local queue while the others sit idle.',
    steal:'Workers use their own queues first; idle ones steal the oldest (largest) task from another worker, so load spreads with few shared operations.'}[pm];
  document.getElementById('c9-log').innerHTML=S.fin?`<b>Finished in ${S.tick} ticks</b> with ${S.ops} shared-queue operations and ${S.idle} idle worker-ticks. ${msg}`:msg;
  document.getElementById('c9-step').disabled=S.fin;document.getElementById('c9-run').disabled=S.fin;
};
document.getElementById('c9-step').addEventListener('click',()=>{step();draw();});
document.getElementById('c9-run').addEventListener('click',()=>{let g=0;while(!S.fin&&g++<500)step();draw();});
document.getElementById('c9-reset').addEventListener('click',()=>{reset();draw();});
document.querySelectorAll('#c9-sim [data-pm]').forEach(b=>b.addEventListener('click',()=>{pm=b.dataset.pm;
  document.querySelectorAll('#c9-sim [data-pm]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));reset();draw();}));
reset();draw();

/* Figure 4: how an interruption travels */
drawSeq('c9-seq',{w:760,h:320,
  lanes:[{id:'m',label:'main thread',x:140},{id:'f',label:'interrupt_flag',x:390},{id:'w',label:'worker thread',x:630}],
  msgs:[{f:'m',t:'f',y:84,label:'interrupt(): set the flag'},{f:'f',t:'w',y:124,label:'notify_all() if it is waiting'},{f:'w',t:'m',y:290,label:'thread ends; join() returns'}],
  marks:[{lane:'w',y:166,text:'interruption_point()'},{lane:'w',y:206,text:'throws thread_interrupted',r:1},{lane:'w',y:246,text:'wrapper catches it'},{lane:'m',y:206,text:'interrupt the others, then join'}]
});
