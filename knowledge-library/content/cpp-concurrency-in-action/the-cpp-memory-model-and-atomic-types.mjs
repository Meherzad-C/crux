import { drawDiagram, svgTxt, arrowDefs } from '../figures.js';

/* Figure 1: happens-before through an atomic flag */
drawDiagram('c5-hero',{w:720,h:300,
  nodes:[
    {id:'w1',label:'data.push_back(42)',x:190,y:60,h:38},
    {id:'w2',label:'data_ready = true',x:190,y:140,h:38,hl:1},
    {id:'r1',label:'data_ready.load(): false',x:530,y:60,h:38},
    {id:'r2',label:'data_ready.load(): true',x:530,y:140,h:38,hl:1},
    {id:'r3',label:'read data[0]: 42',x:530,y:220,h:38}],
  edges:[
    {from:'w1',fs:'b',to:'w2',ts:'t',label:'sequenced before',ls:'l'},
    {from:'r1',fs:'b',to:'r2',ts:'t',label:'loop again',ls:'r'},
    {from:'r2',fs:'b',to:'r3',ts:'t',label:'sequenced before',ls:'r'},
    {from:'w2',fs:'r',to:'r2',ts:'l',label:'synchronizes-with',r:1}],
  notes:[{x:190,y:24,text:'writer thread',c:'m'},{x:530,y:24,text:'reader thread',c:'m'},
         {x:360,y:284,text:'chain: push_back → store → load (true) → read, so push_back happens before the read'}]
});

/* Figure 2: objects and memory locations */
{
  const svg=document.getElementById('c5-loc'),o=[];svg.setAttribute('viewBox','0 0 720 190');
  const M=[['count',1],['ratio',2],['flagA',3],['flagB',3],[':0',0],['flagC',4],['c1',5],['c2',6],['name',7]];
  let x=24;const pos=[];
  M.forEach(([n,l])=>{const w=n===':0'?44:70;o.push(`<rect class="${n===':0'?'ex':'nd'}" x="${x}" y="50" width="${w}" height="40" rx="6"/>`);o.push(svgTxt(x+w/2,75,n,'nl'));pos.push([x,x+w,l]);x+=w+7;});
  o.push(svgTxt(24,32,'struct Sample: one object, nine sub-objects','nl','start'));
  const groups={};pos.forEach(([a,b,l])=>{if(!l)return;(groups[l]=groups[l]||[]).push([a,b]);});
  Object.entries(groups).forEach(([l,arr])=>{const a=arr[0][0]+3,b=arr[arr.length-1][1]-3,shared=arr.length>1;
    o.push(`<path d="M${a},104v8H${b}v-8" fill="none" stroke="var(${shared?'--red':'--ink'})" stroke-width="1.5"/>`);
    o.push(svgTxt((a+b)/2,130,l==='7'?'several':'loc '+l,shared?'el r':'el'));});
  o.push(svgTxt(360,162,'flagA and flagB share one memory location; the zero-width :0 starts a new one for flagC','el r'));
  o.push(svgTxt(360,182,'c1 and c2 are adjacent chars but separate locations','el m'));
  svg.innerHTML=o.join('');
}

/* Figure 3: the man in the cubicle (relaxed atomics) */
const cu={};const curst=()=>{cu.list=[5,10,23,3,1,2].map(v=>({v,by:''}));cu.ptr={you:null,carl:null};};
const culog=document.getElementById('c5-culog');
const cudraw=()=>{
  const svg=document.getElementById('c5-cube-svg'),n=cu.list.length,H=60+n*30+16,o=[arrowDefs('c5-cube-svg')];
  svg.setAttribute('viewBox',`0 0 720 ${H}`);
  o.push(svgTxt(360,24,'the notepad: modification order of one atomic variable','nl'));
  cu.list.forEach((e,i)=>{const y=44+i*30;o.push(`<rect class="nd" x="285" y="${y}" width="150" height="26" rx="4"/>`);o.push(svgTxt(360,y+17.5,e.by?`${e.v}  (from ${e.by})`:String(e.v),'nl'));});
  const stick=(who,side)=>{const p=cu.ptr[who];if(p===null)return;const y=44+p*30+13;
    if(side==='l'){o.push(`<rect class="nd hl" x="120" y="${y-14}" width="120" height="28" rx="4"/>`);o.push(svgTxt(180,y+4.5,'You were told this','el r'));o.push(`<path class="e r" d="M240,${y}H281" marker-end="url(#c5-cube-svg-r)"/>`);}
    else{o.push(`<rect class="nd" x="480" y="${y-14}" width="130" height="28" rx="4"/>`);o.push(svgTxt(545,y+4.5,'Carl was told this','el b'));o.push(`<path class="e" d="M480,${y}H439" marker-end="url(#c5-cube-svg-a)"/>`);}};
  stick('you','l');stick('carl','r');
  svg.innerHTML=o.join('');
  document.querySelectorAll('#c5-cube [data-cu$="-w"]').forEach(b=>b.disabled=n>=12);
};
const read=who=>{const p=cu.ptr[who],n=cu.list.length;let i;
  if(p===null)i=Math.floor(Math.random()*n);else i=Math.random()<.45?p:p+Math.floor(Math.random()*(n-p));
  cu.ptr[who]=i;const nm=who==='you'?'You':'Carl';
  culog.innerHTML=`He tells ${who==='you'?'you':'Carl'} <b>${cu.list[i].v}</b>. From now on ${nm==='You'?'you':'Carl'} can only hear ${cu.list[i].v} or something further down the list, never anything above it.`;};
document.querySelectorAll('#c5-cube [data-cu]').forEach(b=>b.addEventListener('click',()=>{
  const k=b.dataset.cu;
  if(k==='you-r')read('you');else if(k==='carl-r')read('carl');
  else if(k==='you-w'){cu.list.push({v:42,by:'you'});cu.ptr.you=cu.list.length-1;culog.innerHTML='42 goes at the bottom. <b>You</b> will now hear 42 (or anything written later); <b>Carl</b>\'s sticky note hasn\'t moved, so he may keep hearing older values.';}
  else{cu.list.push({v:67,by:'Fred'});culog.innerHTML='Fred\'s 67 goes at the bottom. Nobody is obliged to hear it yet.';}
  cudraw();}));
document.getElementById('c5-cureset').addEventListener('click',()=>{curst();cudraw();culog.innerHTML='The list starts as 5, 10, 23, 3, 1, 2. Nobody has asked yet, so a first request may return <b>any</b> of them.';});
curst();cudraw();culog.innerHTML='The list starts as 5, 10, 23, 3, 1, 2. Nobody has asked yet, so a first request may return <b>any</b> of them.';

/* Figure 4: litmus tests under each ordering */
const ORD={mp:[['relaxed','All relaxed'],['acqrel','Release/acquire on y'],['fence','Relaxed + fences'],['seqcst','seq_cst (default)']],
           iriw:[['relaxed','All relaxed'],['acqrel','Release / acquire'],['seqcst','seq_cst (default)']]};
let lt='mp',lo='relaxed';
const ords=document.getElementById('c5-ords'),llog=document.getElementById('c5-llog');
const mkOrds=()=>{ords.innerHTML=ORD[lt].map(([k,t])=>`<button class="btn" data-lo="${k}" aria-pressed="${k===lo}">${t}</button>`).join('');
  ords.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{lo=b.dataset.lo;mkOrds();ldraw();}));};
const ldraw=()=>{
  if(lt==='mp'){
    const t={relaxed:['relaxed','relaxed','relaxed','relaxed'],acqrel:['relaxed','release','acquire','relaxed'],fence:['relaxed','relaxed','relaxed','relaxed'],seqcst:['seq_cst','seq_cst','seq_cst','seq_cst']}[lo];
    const bad=lo==='relaxed',fence=lo==='fence';
    const nodes=[{id:'wx',label:`x.store(true, ${t[0]})`,x:180,y:70,h:36},{id:'wy',label:`y.store(true, ${t[1]})`,x:180,y:200,h:36,hl:lo==='acqrel'?1:0},
      {id:'ry',label:`y.load(${t[2]}) sees true`,x:530,y:70,h:36,hl:lo==='acqrel'?1:0},{id:'rx',label:`x.load(${t[3]}): ${bad?'may be false':'must be true'}`,x:530,y:200,h:36,hl:bad?1:0}];
    const E=[];
    if(fence){nodes.push({id:'wf',label:'release fence',x:180,y:135,h:32,hl:1},{id:'rf',label:'acquire fence',x:530,y:135,h:32,hl:1});
      E.push({from:'wx',fs:'b',to:'wf',ts:'t'},{from:'wf',fs:'b',to:'wy',ts:'t'},{from:'ry',fs:'b',to:'rf',ts:'t'},{from:'rf',fs:'b',to:'rx',ts:'t'},{from:'wf',fs:'r',to:'rf',ts:'l',label:'synchronizes-with',r:1});}
    else{E.push({from:'wx',fs:'b',to:'wy',ts:'t'},{from:'ry',fs:'b',to:'rx',ts:'t'});
      if(!bad)E.push({from:'wy',fs:'r',to:'ry',ts:'l',label:'synchronizes-with',r:1});}
    const notes=[{x:180,y:26,text:'writer thread',c:'m'},{x:530,y:26,text:'reader thread (loops until true)',c:'m'}];
    if(bad)notes.push({x:355,y:140,text:'no synchronizes-with',r:1});
    drawDiagram('c5-lit-svg',{w:720,h:244,nodes,edges:E,notes});
    llog.innerHTML={relaxed:'<b>The reader can see x false</b>, even after seeing y true. x and y are different variables, and relaxed operations create no ordering between threads.',
      acqrel:'The release store to y synchronizes with the acquire load that reads true, so the earlier store to x <b>happens before</b> the load of x: it must read true, although both accesses to x are relaxed.',
      fence:'The release fence synchronizes with the acquire fence because the load before the acquire fence saw the store after the release fence. Same guarantee as release/acquire on y.',
      seqcst:'Sequential consistency is at least as strong as release/acquire: the reader must see x true.'}[lo];
  }else{
    const ok=lo==='seqcst',bad=!ok;
    const nodes=[{id:'ax',label:'x.store(true)',x:95,y:70,h:36},{id:'cx',label:'x.load sees true',x:285,y:70,h:36},{id:'cy',label:ok?'y.load: true or false':'y.load: may be false',x:285,y:180,h:36,hl:bad?1:0},
      {id:'dy',label:'y.load sees true',x:475,y:70,h:36},{id:'dx',label:ok?'x.load: true or false':'x.load: may be false',x:475,y:180,h:36,hl:bad?1:0},{id:'by',label:'y.store(true)',x:665,y:70,h:36}];
    const E=[{from:'cx',fs:'b',to:'cy',ts:'t'},{from:'dy',fs:'b',to:'dx',ts:'t'}];
    if(lo!=='relaxed')E.push({from:'ax',fs:'r',to:'cx',ts:'l',label:'sync',r:1},{from:'by',fs:'l',to:'dy',ts:'r',label:'sync',r:1});
    const notes=[{x:95,y:26,text:'thread A',c:'m'},{x:285,y:26,text:'thread C',c:'m'},{x:475,y:26,text:'thread D',c:'m'},{x:665,y:26,text:'thread B',c:'m'},
      ok?{x:380,y:244,text:'one total order for all seq_cst operations: the two loads cannot both be false'}:{x:380,y:244,text:'no single order: each reader can see the other flag still false, so z can be 0',r:1}];
    drawDiagram('c5-lit-svg',{w:760,h:262,nodes,edges:E,notes});
    llog.innerHTML={relaxed:'Relaxed: no synchronisation anywhere. Both readers may see the other flag false; <b>z can be 0</b>.',
      acqrel:'Release/acquire links each writer to the reader that waits for it, but the two stores are in <b>different threads</b>, so nothing orders them relative to each other. C and D can disagree about which came first; <b>z can be 0</b>.',
      seqcst:'All seq_cst operations fall into <b>one total order</b>. Whichever store comes first, the reader that waited for the other flag must see it. <b>z is 1 or 2, never 0</b>.'}[lo];
  }
};
document.querySelectorAll('#c5-lit [data-lt]').forEach(b=>b.addEventListener('click',()=>{lt=b.dataset.lt;lo='relaxed';
  document.querySelectorAll('#c5-lit [data-lt]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));mkOrds();ldraw();}));
mkOrds();ldraw();

/* Figure 5: release sequence */
drawDiagram('c5-rs',{w:780,h:360,
  nodes:[
    {id:'p1',label:'fill queue_data\n(20 items)',x:130,y:60,h:48},
    {id:'p2',label:'count.store(20,\nrelease)',x:130,y:160,h:48,hl:1},
    {id:'c1',label:'count.fetch_sub(1,\nacquire): reads 20',x:420,y:160,h:48},
    {id:'c1b',label:'read item 19',x:420,y:250,h:38},
    {id:'c2',label:'count.fetch_sub(1,\nacquire): reads 19',x:670,y:250,h:48},
    {id:'c2b',label:'read item 18',x:670,y:330,h:38}],
  edges:[
    {from:'p1',fs:'b',to:'p2',ts:'t'},{from:'c1',fs:'b',to:'c1b',ts:'t'},{from:'c2',fs:'b',to:'c2b',ts:'t'},
    {from:'p2',fs:'r',to:'c1',ts:'l',label:'synchronizes-with',r:1},
    {from:'c1',fs:'r',to:'c2',ts:'t',label:'release sequence'}],
  notes:[{x:130,y:22,text:'producer',c:'m'},{x:420,y:22,text:'consumer 1',c:'m'},{x:670,y:22,text:'consumer 2',c:'m'},
         {x:130,y:250,text:'the store still synchronizes\nwith consumer 2\'s fetch_sub,\nthough it reads 19, not 20',r:1}]
});
