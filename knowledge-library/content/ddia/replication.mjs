import { drawDiagram } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);

diagram('dg51',{w:860,h:300,
  nodes:[
    {id:'c',kind:'actor',x:60,y:150,label:'client',ls:'b'},
    {id:'L',x:300,y:150,w:130,h:44,label:'Leader',hl:1},
    {id:'f1',x:700,y:60,w:206,h:40,label:'Follower 1 (synchronous)'},
    {id:'f2',x:700,y:150,w:206,h:40,label:'Follower 2 (asynchronous)'},
    {id:'f3',x:700,y:240,w:206,h:40,label:'Follower 3 (asynchronous)'}],
  edges:[
    {from:'c',to:'L',fs:'r',fo:-8,ts:'l',tO:-8,label:'write'},
    {from:'L',to:'c',fs:'l',fo:8,ts:'r',tO:8,label:'ok, after F1 confirms',ls:'b'},
    {from:'L',to:'f1',fs:'r',ts:'l',mid:470,r:1,seg:2,label:'waits for ack'},
    {from:'L',to:'f2',fs:'r',ts:'l',seg:0,dx:55,label:'no wait'},
    {from:'L',to:'f3',fs:'r',ts:'l',mid:470,seg:2,label:'no wait'}],
  notes:[{x:300,y:210,text:'reads: leader or any follower'}]
});
diagram('dg52',{w:860,h:260,
  nodes:[
    {id:'u',kind:'actor',x:70,y:125,ini:'U',label:'user',ls:'b'},
    {id:'L',x:420,y:60,w:160,h:44,label:'Leader'},
    {id:'F',x:420,y:200,w:190,h:44,label:'Follower (lagging)'}],
  edges:[
    {from:'u',to:'L',fs:'r',fo:-8,ts:'l',mid:170,seg:2,label:'1 · write: new comment'},
    {from:'u',to:'F',fs:'r',fo:8,ts:'l',mid:170,seg:2,r:1,label:'2 · read: comment missing!'},
    {from:'L',to:'F',fs:'b',ts:'t',label:'3 · replicates, too late'}],
  notes:[{x:720,y:120,text:'Fix: read-after-write consistency'},{x:720,y:140,text:'(read own edits from the leader,'},{x:720,y:158,text:'or from a fresh-enough replica)'}]
});
diagram('dg53',{w:860,h:270,
  groups:[{x:10,y:16,w:270,h:240,label:'Circular'},{x:295,y:16,w:270,h:240,label:'Star'},{x:580,y:16,w:270,h:240,label:'All-to-all'}],
  nodes:[
    {id:'a1',x:85,y:90,w:56,h:32,label:'L1'},{id:'a2',x:205,y:90,w:56,h:32,label:'L2'},{id:'a3',x:145,y:210,w:56,h:32,label:'L3'},
    {id:'s0',x:430,y:150,w:64,h:32,label:'root',hl:1},{id:'s1',x:350,y:80,w:56,h:32,label:'L1'},{id:'s2',x:510,y:80,w:56,h:32,label:'L2'},{id:'s3',x:430,y:226,w:56,h:32,label:'L3'},
    {id:'b1',x:655,y:90,w:56,h:32,label:'L1'},{id:'b2',x:775,y:90,w:56,h:32,label:'L2'},{id:'b3',x:715,y:210,w:56,h:32,label:'L3'}],
  edges:[
    {from:'a1',to:'a2',fs:'r',ts:'l'},{from:'a2',to:'a3',fs:'b',ts:'r'},{from:'a3',to:'a1',fs:'l',ts:'b'},
    {from:'s0',to:'s1',fs:'l',ts:'b'},{from:'s0',to:'s2',fs:'r',ts:'b'},{from:'s0',to:'s3',fs:'b',ts:'t'},
    {from:'b1',to:'b2',fs:'r',ts:'l',na:1},{from:'b1',to:'b3',fs:'b',ts:'l',na:1},{from:'b2',to:'b3',fs:'b',ts:'r',na:1}]
});

/* ---- Quorum explorer ---- */
const $=id=>document.getElementById(id);
const N=$('qN'),W=$('qW'),R=$('qR');
const draw=()=>{
  const n=+N.value;W.max=n;R.max=n;
  if(+W.value>n)W.value=n;if(+R.value>n)R.value=n;
  const w=+W.value,r=+R.value;
  $('qNv').textContent=n;$('qWv').textContent=w;$('qRv').textContent=r;
  const got=i=>i<w;
  const read=i=>i>=n-r;
  $('qWrow').innerHTML=Array.from({length:n},(_,i)=>`<span class="qn${got(i)?' new':''}">${got(i)?'v7':'v6'}</span>`).join('');
  $('qRrow').innerHTML=Array.from({length:n},(_,i)=>`<span class="qn${read(i)?' asked':''}${read(i)&&got(i)?' new':''}">${read(i)?(got(i)?'v7':'v6'):'·'}</span>`).join('');
  const overlap=Math.max(0,w+r-n);
  const ok=w+r>n;
  $('qVerdict').innerHTML=`<b class="${ok?'yes':'no'}">${ok?'Read is guaranteed to include v7':'Read may return only stale v6'}</b> w + r = ${w+r} ${ok?'&gt;':'≤'} n = ${n}; at least ${overlap} node${overlap===1?'':'s'} overlap. Writes survive ${n-w} unavailable node${n-w===1?'':'s'}; reads survive ${n-r}.`;
};
[N,W,R].forEach(el=>el.addEventListener('input',draw));
draw();
