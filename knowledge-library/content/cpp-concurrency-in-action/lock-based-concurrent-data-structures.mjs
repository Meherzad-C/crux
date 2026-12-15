import { drawDiagram, svgTxt } from '../figures.js';

/* Figure 1: dummy-node queue with separate locks */
drawDiagram('c6-hero',{w:760,h:270,
  nodes:[
    {id:'h',label:'head\n(head_mutex)',x:110,y:48,h:46,hl:1},
    {id:'t',label:'tail\n(tail_mutex)',x:600,y:48,h:46,hl:1},
    {id:'a',label:'item A',x:110,y:150,w:96,h:40},
    {id:'b',label:'item B',x:270,y:150,w:96,h:40},
    {id:'c',label:'item C',x:430,y:150,w:96,h:40},
    {id:'d',kind:'ext',label:'dummy\n(no data)',x:600,y:150,w:110,h:46}],
  edges:[
    {from:'h',fs:'b',to:'a',ts:'t'},{from:'t',fs:'b',to:'d',ts:'t'},
    {from:'a',fs:'r',to:'b',ts:'l',label:'next'},{from:'b',fs:'r',to:'c',ts:'l',label:'next'},{from:'c',fs:'r',to:'d',ts:'l',label:'next'},
    {from:'h',fs:'r',to:'t',ts:'l',label:'get_tail(): brief read under tail_mutex',r:1}],
  notes:[{x:40,y:222,text:'try_pop(): head_mutex,\nunlinks the front node',a:'start'},
         {x:730,y:222,text:'push(): tail_mutex,\nfills the dummy, adds a new one',a:'end'}]
});

/* Figure 2: queue with and without a dummy node */
let qm='dummy',items=[],nextL=0;
const qlog=document.getElementById('c6-qlog'),pushB=document.getElementById('c6-push');
const L='ABCDEFGHIJ';
const qdraw=msg=>{
  const labels=qm==='dummy'?[...items,'dummy']:[...items];
  const nodes=[],E=[],notes=[];
  labels.forEach((l,i)=>nodes.push(l==='dummy'?{id:'n'+i,kind:'ext',label:'dummy\n(empty)',x:90+i*120,y:150,w:96,h:46}:{id:'n'+i,label:'item '+l,x:90+i*120,y:150,w:96,h:40}));
  for(let i=0;i+1<labels.length;i++)E.push({from:'n'+i,fs:'r',to:'n'+(i+1),ts:'l',label:'next'});
  if(labels.length){
    const hi=0,ti=labels.length-1,same=hi===ti,X=i=>90+i*120;
    nodes.push({id:'H',label:'head',x:X(hi)-(same?44:0),y:52,w:72,h:34},{id:'T',label:'tail',x:X(ti)+(same?44:0),y:52,w:72,h:34});
    E.push({from:'H',fs:'b',to:'n'+hi,ts:'t',tO:same?-18:0},{from:'T',fs:'b',to:'n'+ti,ts:'t',tO:same?18:0});
    if(same&&qm==='plain'){nodes[0].hl=1;notes.push({x:380,y:228,text:'head and tail on the same node: push writes its next, pop reads its next',r:1});}
    if(same&&qm==='dummy')notes.push({x:380,y:228,text:'empty: head == tail == dummy, so try_pop() returns without touching next'});
  }else notes.push({x:380,y:120,text:'empty: head and tail are both nullptr',c:'m'});
  drawDiagram('c6-q',{w:760,h:250,nodes,edges:E,notes});
  qlog.innerHTML=msg;pushB.disabled=items.length>=5;
};
pushB.addEventListener('click',()=>{const v=L[nextL++%L.length];const wasEmpty=!items.length;items.push(v);
  qdraw(qm==='dummy'?`push(${v}): allocate data and a new node with no lock, then lock <b>tail_mutex</b> only: put ${v} into the old dummy and link the new empty node as the dummy.`
    :wasEmpty?`push(${v}) into an empty queue had to set <b>head</b> as well as tail: it touches both ends.`:`push(${v}): writes the old last node's next and moves tail.`+(items.length===2?' (A moment ago, with one item, that node was also the head.)':''));});
document.getElementById('c6-pop').addEventListener('click',()=>{
  if(!items.length){qdraw(qm==='dummy'?'try_pop(): locks head_mutex, reads tail briefly: head == tail, so the queue is empty.':'try_pop(): head is null, nothing to pop.');return;}
  const v=items.shift();
  qdraw(qm==='dummy'?`try_pop(): locks <b>head_mutex</b>, checks head != get_tail(), unlinks the front node (${v}), unlocks, then extracts the data outside the lock.`
    :`try_pop(): read head->next and moved head on, removing ${v}.`+(items.length===0?' The queue is empty again, so tail must be reset too: both ends touched.':''));});
document.getElementById('c6-qreset').addEventListener('click',()=>{items=[];qdraw('Queue emptied.');});
document.querySelectorAll('#c6-qsim [data-qm]').forEach(b=>b.addEventListener('click',()=>{qm=b.dataset.qm;
  document.querySelectorAll('#c6-qsim [data-qm]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  qdraw(qm==='dummy'?'Dummy-node design: push only ever touches the tail end, pop only the head end.':'Plain design: watch what happens with exactly one item.');}));
qdraw('Press <b>push()</b> a few times, then <b>try_pop()</b>. Compare the two designs at one item.');

/* Figure 3: hash table, lock per bucket */
const OPS=[['R','example.com'],['W','news.org'],['R','shop.net'],['R','example.com'],['W','mail.io'],['R','docs.dev'],['W','example.com'],['R','maps.app']];
let hb=19,hlk='shared';
const hsh=s=>{let h=5381;for(const c of s)h=((h*33)^c.charCodeAt(0))>>>0;return h;};
const hdraw=()=>{
  const svg=document.getElementById('c6-hash'),o=[],X0=420,CW=36;
  const slotsUsed={},rows=OPS.map(([k,key],i)=>{const b=hsh(key)%hb;return {i,k,key,b};});
  const byB={};rows.forEach(r=>(byB[r.b]=byB[r.b]||[]).push(r));
  Object.values(byB).forEach(list=>{let slot=0,prev=null;list.forEach(r=>{
    if(hlk==='shared'&&r.k==='R'&&prev==='R'){}else slot++;r.slot=slot;prev=r.k;});});
  const total=Math.max(...rows.map(r=>r.slot)),H=48+OPS.length*30+40;
  svg.setAttribute('viewBox',`0 0 720 ${H}`);
  o.push(svgTxt(20,24,'thread and operation','nl','start'));o.push(svgTxt(300,24,'bucket','nl','start'));o.push(svgTxt(X0,24,'time slot →','nl','start'));
  rows.forEach(r=>{const y=50+r.i*30;
    o.push(svgTxt(20,y+4,`T${r.i+1}  ${r.k==='R'?'read':'write'}  ${r.key}`,'el','start'));
    o.push(svgTxt(300,y+4,'bucket '+r.b,'el m','start'));
    o.push(`<rect class="${r.k==='R'?'fb':'fo'}" x="${X0+(r.slot-1)*CW+2}" y="${y-9}" width="${CW-4}" height="18" rx="3"/>`);});
  for(let s=1;s<=8;s++)o.push(svgTxt(X0+(s-0.5)*CW,48+OPS.length*30+12,String(s),'el m'));
  o.push(`<rect class="fb" x="20" y="${H-18}" width="14" height="12" rx="2"/>`);o.push(svgTxt(40,H-8,'read','el','start'));
  o.push(`<rect class="fo" x="90" y="${H-18}" width="14" height="12" rx="2"/>`);o.push(svgTxt(110,H-8,'write','el','start'));
  svg.innerHTML=o.join('');
  const busy=Object.keys(byB).length;
  document.getElementById('c6-hstats').innerHTML=`<span><b>${total} time slot${total>1?'s':''}</b>to finish all 8 operations</span><span><b>${busy} of ${hb}</b>buckets in use</span><span><b>${hlk==='shared'?'readers share':'one at a time'}</b>within a bucket</span>`;
};
document.querySelectorAll('#c6-hsim [data-hb]').forEach(b=>b.addEventListener('click',()=>{hb=+b.dataset.hb;document.querySelectorAll('#c6-hsim [data-hb]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));hdraw();}));
document.querySelectorAll('#c6-hsim [data-hl]').forEach(b=>b.addEventListener('click',()=>{hlk=b.dataset.hl;document.querySelectorAll('#c6-hsim [data-hl]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));hdraw();}));
hdraw();

/* Figure 4: hand-over-hand locking */
{
  const N=['head','A','B','C'],X=[260,390,520,650],Y=[60,150,240],lock=[[0,1],[1,2],[2,3]],nodes=[],E=[];
  Y.forEach((y,r)=>{N.forEach((n,i)=>nodes.push({id:`r${r}${i}`,label:n==='head'?'head':'node '+n,x:X[i],y,w:96,h:36,hl:lock[r].includes(i)?1:0}));
    for(let i=0;i<3;i++)E.push({from:`r${r}${i}`,fs:'r',to:`r${r}${i+1}`,ts:'l'});});
  drawDiagram('c6-hoh',{w:760,h:310,nodes,edges:E,notes:[
    {x:16,y:60,text:'1. holding head,\nlock A, unlock head',a:'start'},
    {x:16,y:150,text:'2. holding A,\nlock B, unlock A',a:'start'},
    {x:16,y:240,text:'3. holding B,\nlock C, unlock B',a:'start'},
    {x:455,y:296,text:'red outline = locked by this thread; every traversal goes head → tail',r:1}]});
}
