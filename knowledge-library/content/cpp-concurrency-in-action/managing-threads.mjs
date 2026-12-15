import { drawDiagram, drawSeq, svgTxt, esc } from '../figures.js';

/* Figure 1: std::thread life cycle */
drawDiagram('c2-life',{w:720,h:300,
  nodes:[
    {id:'e',label:'Empty\nno thread attached',x:120,y:110,h:56},
    {id:'j',label:'Joinable\nowns a thread',x:540,y:110,w:170,h:56},
    {id:'t',label:'std::terminate()',x:540,y:252,h:40,hl:1}],
  edges:[
    {from:'e',fs:'r',fo:-14,to:'j',ts:'l',tO:-14,label:'construct with a callable, or move in'},
    {from:'j',fs:'l',fo:14,to:'e',ts:'r',tO:14,label:'join(), detach(), or move out',ls:'b'},
    {from:'j',fs:'b',to:'t',ts:'t',label:'destroyed or assigned to\nwhile still joinable',ls:'l',r:1}],
  notes:[{x:120,y:236,text:'A thread that has finished\nis still joinable until joined',c:'m'}]
});

/* Figure 2: detached thread with a dangling reference */
drawSeq('c2-dangle',{w:680,h:320,
  lanes:[{id:'m',label:'launching function',x:170},{id:'w',label:'new thread',x:500}],
  marks:[{lane:'m',y:66,text:'int counter = 0 (local)'},{lane:'m',y:146,text:'detach()'},{lane:'w',y:146,text:'running: uses counter'},
         {lane:'m',y:200,text:'returns: counter destroyed',r:1},{lane:'w',y:250,text:'still uses counter',r:1}],
  msgs:[{f:'m',t:'w',y:106,label:'start thread holding a reference to counter'}],
  notes:[{x:500,y:300,text:'undefined behaviour',r:1}]
});

/* Figure 3: how arguments reach the thread function */
drawDiagram('c2-argfig',{w:760,h:300,
  groups:[{x:272,y:20,w:220,h:262,label:"thread's own storage"}],
  nodes:[
    {id:'c1',label:'char* buf (local)',x:112,y:84,h:36,hl:1},
    {id:'c2',label:'std::ref(data)',x:112,y:164,h:36},
    {id:'c3',label:'std::move(p)',x:112,y:244,h:36},
    {id:'s1',label:'copy of the pointer',x:382,y:84,h:36,hl:1},
    {id:'s2',label:'reference wrapper',x:382,y:164,h:36},
    {id:'s3',label:'owned unique_ptr',x:382,y:244,h:36},
    {id:'f',label:'f(text, data, p)\non the new thread',x:640,y:164,h:76}],
  edges:[
    {from:'c1',fs:'r',to:'s1',ts:'l',label:'copy',r:1},
    {from:'c2',fs:'r',to:'s2',ts:'l',label:'copy'},
    {from:'c3',fs:'r',to:'s3',ts:'l',label:'move'},
    {from:'s1',fs:'r',to:'f',ts:'l',tO:-24,mid:522,r:1},
    {from:'s2',fs:'r',to:'f',ts:'l',label:'as rvalues'},
    {from:'s3',fs:'r',to:'f',ts:'l',tO:24,mid:522}],
  notes:[{x:640,y:236,text:'char* becomes std::string here,\nmaybe after buf is gone',r:1}]
});

/* Figure 4: ownership transfer stepper */
const steps=[
  {code:'',own:{},decl:[],log:'Nothing yet. Press <b>Next step</b> to run the example line by line.'},
  {code:'std::thread t1(task_a);',own:{t1:'A'},decl:['t1'],log:'A new thread (A, running task_a) starts and t1 owns it.'},
  {code:'std::thread t2 = std::move(t1);',own:{t2:'A'},decl:['t1','t2'],log:'Ownership of A moves to t2. t1 is a named object, so the move must be asked for with <b>std::move</b>. t1 is now empty.'},
  {code:'t1 = std::thread(task_b);',own:{t1:'B',t2:'A'},decl:['t1','t2'],log:'Thread B starts in a temporary, and moves into the empty t1 automatically: moving from a temporary needs no std::move.'},
  {code:'std::thread t3;',own:{t1:'B',t2:'A'},decl:['t1','t2','t3'],log:'t3 is default-constructed: a std::thread with no thread at all.'},
  {code:'t3 = std::move(t2);',own:{t1:'B',t3:'A'},decl:['t1','t2','t3'],log:'A moves on again, from t2 to t3. Now t1 owns B, t3 owns A, t2 is empty.'},
  {code:'t1 = std::move(t3);',own:{t1:'B',t3:'A'},decl:['t1','t2','t3'],boom:1,log:'<b>std::terminate()</b>: t1 still owns thread B, and assigning over a joinable std::thread would abandon it. The program ends here.'}];
let k=0;
const codeEl=document.getElementById('c2-code'),log=document.getElementById('c2-log'),nx=document.getElementById('c2-next'),stepn=document.getElementById('c2-stepn');
const show=()=>{
  const S=steps[k];
  codeEl.innerHTML=steps.slice(1).map((s,i)=>i+1===k?`<span class="r">${esc(s.code)}</span>${s.boom?'   <span class="r">// terminates!</span>':''}`:`<span class="${i+1<k?'':'c'}">${esc(s.code)}</span>`).join('\n');
  const X={t1:130,t2:360,t3:590},nodes=[],edges=[];
  ['t1','t2','t3'].forEach(t=>{
    const d=S.decl.includes(t);
    nodes.push({id:t,label:d?(S.own[t]?`${t}\nowns thread ${S.own[t]}`:`${t}\nempty`):`${t}\nnot declared yet`,x:X[t],y:60,w:150,h:50,kind:d?'box':'ext',hl:S.boom&&t==='t1'?1:0});
  });
  const started=new Set(Object.values(S.own));
  if(started.has('A'))nodes.push({id:'A',label:'thread A\nruns task_a',x:250,y:210,w:140,h:50});
  if(started.has('B'))nodes.push({id:'B',label:'thread B\nruns task_b',x:520,y:210,w:140,h:50});
  const MID={t1:132,t2:150,t3:168},OFF={t1:-36,t2:0,t3:36};Object.entries(S.own).forEach(([t,th])=>edges.push({from:t,fs:'b',to:th,ts:'t',tO:OFF[t],mid:MID[t]}));
  if(S.boom)edges.push({from:'A',fs:'l',to:'t1',ts:'b',fo:0,tO:-40,r:1});
  drawDiagram('c2-ownfig',{w:720,h:280,nodes,edges,notes:S.boom?[{x:470,y:268,text:'t1 already owns B: std::terminate()',r:1}]:[]});
  log.innerHTML=S.log;stepn.textContent=`Step ${k} of ${steps.length-1}`;nx.disabled=k===steps.length-1;
};
nx.addEventListener('click',()=>{if(k<steps.length-1){k++;show();}});
document.getElementById('c2-reset').addEventListener('click',()=>{k=0;show();});
show();

/* Figure 5: parallel accumulate thread-count calculator */
const len=document.getElementById('c2-len'),hw=document.getElementById('c2-hw'),hwv=document.getElementById('c2-hwv'),clog=document.getElementById('c2-clog');
const calc=()=>{
  const L=Math.max(0,Math.min(1e8,Math.floor(+len.value||0))),H=+hw.value;hwv.textContent=H;
  const svg=document.getElementById('c2-blocks'),W=720,o=[];
  svg.setAttribute('viewBox',`0 0 ${W} 96`);
  if(!L){svg.innerHTML=svgTxt(W/2,50,'Empty range: return init, start no threads','el m');clog.innerHTML='Length 0: the function returns the initial value at once.';return;}
  const maxT=Math.ceil(L/25),hwT=H!==0?H:2,n=Math.min(hwT,maxT),bs=Math.floor(L/n),last=L-bs*(n-1);
  const x0=10,BW=W-20;let x=x0;
  for(let i=0;i<n;i++){
    const c=i<n-1?bs:last,w=BW*c/L;
    o.push(`<rect class="${i<n-1?'fb':'fr'}" x="${x+.75}" y="14" width="${Math.max(w-1.5,1)}" height="34" rx="3"/>`);
    const lab=i<n-1?`T${i+1}: ${c.toLocaleString()}`:`caller: ${c.toLocaleString()}`;
    if(w>=lab.length*7+8)o.push(svgTxt(x+w/2,68,lab,i<n-1?'el b':'el r'));
    x+=w;
  }
  o.push(svgTxt(W-10,90,`${L.toLocaleString()} elements`,'el m','end'));
  svg.innerHTML=o.join('');
  clog.innerHTML=`Max useful threads = ⌈${L.toLocaleString()} ÷ 25⌉ = ${maxT.toLocaleString()}. Hardware says ${H}${H===0?' (unknown, so use 2)':''}. `+
    `Run <b>${n} thread${n>1?'s':''}</b>: ${n-1} new + the caller. Block size ${bs.toLocaleString()}; the caller's last block has ${last.toLocaleString()}.`+
    (maxT<hwT?' The input is too small to use every core.':'');
};
len.addEventListener('input',calc);hw.addEventListener('input',calc);
document.getElementById('c2-book').addEventListener('click',()=>{len.value=5;hw.value=32;calc();});
document.getElementById('c2-zero').addEventListener('click',()=>{hw.value=0;calc();});
calc();
