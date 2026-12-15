import { drawSeq, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: architecture */
{
let o=arrowDefs('c48-arch');
for(let i=0;i<3;i++){const x=20+i*150;o+=`<rect class="grp" x="${x}" y="14" width="136" height="128" rx="10"/><text class="gl" x="${x+10}" y="32">client ${i}</text>`;
  o+=`<rect class="nd ce" x="${x+12}" y="40" width="112" height="26" rx="4"/><text class="el" x="${x+68}" y="58" text-anchor="middle">applications</text>`;
  o+=`<rect class="nd ce b" x="${x+12}" y="74" width="112" height="26" rx="4"/><text class="el" x="${x+68}" y="92" text-anchor="middle">client-side FS</text>`;
  o+=`<rect class="nd ce g" x="${x+12}" y="108" width="112" height="24" rx="4"/><text class="ix" x="${x+68}" y="124" text-anchor="middle">cache</text>`;
  o+=`<line class="e" x1="${x+68}" y1="142" x2="${x+68}" y2="176" marker-end="url(#c48-arch-a)"/>`;}
o+=`<rect class="nd" x="20" y="180" width="430" height="26" rx="13"/><text class="el" x="235" y="198" text-anchor="middle">network: protocol messages (LOOKUP, READ, WRITE …)</text>`;
o+=`<line class="e" x1="452" y1="193" x2="496" y2="160" marker-end="url(#c48-arch-a)"/>`;
o+=`<rect class="grp" x="500" y="14" width="160" height="192" rx="10"/><text class="gl" x="510" y="32">file server</text>`;
o+=`<rect class="nd ce b" x="514" y="42" width="132" height="28" rx="4"/><text class="el" x="580" y="61" text-anchor="middle">server FS</text><rect class="nd ce g" x="514" y="78" width="132" height="24" rx="4"/><text class="ix" x="580" y="94" text-anchor="middle">server cache</text>`;
for(let d=0;d<3;d++)o+=`<rect class="nd ce h" x="${518+d*44}" y="122" width="38" height="56" rx="6"/><text class="ix" x="${537+d*44}" y="155" text-anchor="middle">disk</text>`;
const sv=document.getElementById('c48-arch');sv.setAttribute('viewBox','0 0 680 216');sv.innerHTML=o;
}

/* Figure 2: read sequence */
drawSeq('c48-read',{w:680,h:410,
 lanes:[{id:'a',x:70,label:'app'},{id:'c',x:300,label:'client-side FS'},{id:'s',x:590,label:'file server'}],
 msgs:[{f:'a',t:'c',y:66,label:'open("/foo")'},{f:'c',t:'s',y:96,label:'LOOKUP(root FH, "foo")'},{f:'s',t:'c',y:126,label:'foo FH + attrs',r:1},{f:'c',t:'a',y:200,label:'fd = 3'},
   {f:'a',t:'c',y:240,label:'read(fd, buf, MAX)'},{f:'c',t:'s',y:270,label:'READ(FH, off=0, MAX)'},{f:'s',t:'c',y:300,label:'data + attrs',r:1},{f:'a',t:'c',y:370,label:'close(fd)'}],
 marks:[{lane:'c',y:158,text:'table: fd 3 → FH, offset 0'},{lane:'c',y:330,text:'offset := MAX; next READ says off=MAX'},{lane:'c',y:394,text:'free fd 3 locally, no message'}]});

/* Figure 3: idempotent retry */
{
let o=arrowDefs('c48-idem');const pan=(x0,title,kind)=>{const C=x0+20,S=x0+190;o+=`<text class="nl" x="${(C+S)/2}" y="16" text-anchor="middle">${title}</text><text class="ix" x="${C}" y="34" text-anchor="middle">client</text><text class="ix" x="${S}" y="34" text-anchor="middle">server</text>`;
  o+=`<line x1="${C}" y1="40" x2="${C}" y2="222" stroke="var(--muted)" stroke-dasharray="3 4"/><line x1="${S}" y1="40" x2="${S}" y2="222" stroke="var(--muted)" stroke-dasharray="3 4"/>`;
  if(kind===1){o+=`<line class="e r" x1="${C}" y1="56" x2="${(C+S)/2}" y2="66"/><text class="el r" x="${(C+S)/2+10}" y="72">✗</text>`;}
  else if(kind===2){o+=`<line class="e" x1="${C}" y1="56" x2="${S}" y2="72" marker-end="url(#c48-idem-a)"/><rect class="nd hl" x="${S-36}" y="76" width="72" height="22" rx="4"/><text class="el r" x="${S}" y="92" text-anchor="middle">down</text>`;}
  else{o+=`<line class="e" x1="${C}" y1="56" x2="${S}" y2="72" marker-end="url(#c48-idem-a)"/><text class="ix" x="${S-6}" y="92" text-anchor="end">write done</text><line class="e r" x1="${S}" y1="100" x2="${(C+S)/2}" y2="110"/><text class="el r" x="${(C+S)/2-10}" y="116">✗</text>`;}
  const y=kind===3?160:140;o+=`<text class="el m" x="${C+4}" y="${y-24}">timeout…</text>`;o+=`<line class="e" x1="${C}" y1="${y}" x2="${S}" y2="${y+16}" marker-end="url(#c48-idem-a)"/><text class="ix" x="${(C+S)/2}" y="${y-4}" text-anchor="middle">same WRITE(FH, off, data)</text>`;
  o+=`<line class="e" x1="${S}" y1="${y+28}" x2="${C}" y2="${y+44}" marker-end="url(#c48-idem-a)"/><text class="ix" x="${(C+S)/2}" y="${y+50}" text-anchor="middle">ok</text>`;};
pan(4,'1: request lost',1);pan(230,'2: server down',2);pan(456,'3: reply lost',3);
const sv=document.getElementById('c48-idem');sv.setAttribute('viewBox','0 0 680 230');sv.innerHTML=o;
}

/* Figure 4: cache consistency */
{
let on=true,S,msg;
const reset=()=>{S={t:0,sv:1,smt:-1,n:{GETATTR:0,READ:0,WRITE:0},c:[0,1,2].map(()=>({cv:null,ft:-1,dirty:false,attr:null}))};msg='Server holds F v1. Nobody has cached it yet.';};
const latest=()=>Math.max(S.sv,...S.c.filter(c=>c.dirty).map(c=>c.cv));
const tick=()=>{S.t=Math.round((S.t+0.1)*10)/10;};
const read=i=>{tick();const c=S.c[i];let via=[];let attr;
  if(on&&c.attr&&S.t<c.attr.exp){attr=c.attr;via.push('cached attributes');}else{S.n.GETATTR++;c.attr={mt:S.smt,exp:S.t+3};attr=c.attr;via.push('GETATTR');}
  let v;if(c.dirty){v=c.cv;via.push('own dirty copy');}
  else if(c.cv!==null&&c.ft>=attr.mt){v=c.cv;via.push('cached data');}
  else{S.n.READ++;c.cv=S.sv;c.ft=S.t;v=c.cv;via.push('READ from server');}
  const L=latest(),stale=v<L;
  msg=`C${i+1} read F <b>v${v}</b> via ${via.join(' + ')}. `+(stale?`<b>Stale</b>: v${L} exists${S.c.some(c=>c.dirty&&c.cv===L)?' (still only in C2\'s cache)':''}.`:'Fresh.');};
const write=()=>{tick();const c=S.c[1];c.cv=Math.max(S.sv,c.cv||0)+1;c.dirty=true;c.ft=S.t;msg=`C2 wrote F v${c.cv}; it sits dirty in C2's cache, and the server still has v${S.sv}.`;};
const close=()=>{tick();const c=S.c[1];if(!c.dirty){msg='C2 has nothing dirty to flush.';return;}S.n.WRITE++;S.sv=c.cv;S.smt=S.t;c.dirty=false;c.ft=S.t;c.attr={mt:S.t,exp:S.t+3};msg=`C2 closed F: flush-on-close sent v${S.sv} to the server (modified at t=${S.t.toFixed(1)}).`;};
const draw=()=>{let o='';const box=(x,title,lines,hl)=>{o+=`<rect class="nd ce ${hl}" x="${x}" y="40" width="152" height="96" rx="6"/><text class="nl" x="${x+76}" y="60" text-anchor="middle">${title}</text>`;lines.forEach((l,k)=>o+=`<text class="el${l[1]?' r':''}" x="${x+76}" y="${84+k*20}" text-anchor="middle">${l[0]}</text>`);};
  S.c.forEach((c,i)=>{const L=[[c.cv===null?'no copy':`cache: F v${c.cv}`+(c.dirty?' (dirty)':''),c.cv!==null&&!c.dirty&&c.cv<latest()]];
    L.push([c.attr?(on?(S.t<c.attr.exp?`attrs valid to t=${c.attr.exp.toFixed(1)}`:'attrs expired'):'attrs: always re-fetched'):'no attrs',0]);box(14+i*166,'client C'+(i+1),L,c.dirty?'h':'');});
  box(512,'server',[[`F v${S.sv}`,0],[S.smt<0?'unchanged since start':`modified t=${S.smt.toFixed(1)}`,0]],'b');
  o+=`<text class="el m" x="14" y="24">time t = ${S.t.toFixed(1)} s · messages: GETATTR ${S.n.GETATTR}, READ ${S.n.READ}, WRITE ${S.n.WRITE}</text>`;
  const sv=document.getElementById('c48-cc');sv.setAttribute('viewBox','0 0 680 146');sv.innerHTML=o;
  document.getElementById('c48-clog').innerHTML=msg;
  document.querySelectorAll('[data-c48t]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c48t==='1')===on)));};
document.querySelectorAll('[data-c48a]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.c48a;
  if(a==='r1')read(0);else if(a==='r3')read(2);else if(a==='w2')write();else if(a==='c2')close();else if(a==='wait'){S.t=Math.round((S.t+3)*10)/10;msg='Three seconds pass.';}else reset();draw();}));
document.querySelectorAll('[data-c48t]').forEach(b=>b.addEventListener('click',()=>{on=b.dataset.c48t==='1';reset();draw();}));
reset();draw();
}

/* Figure 5: server write buffering */
{
let o='';const row=(y,l,v,c)=>{o+=`<text class="nl" x="20" y="${y+19}">${l}</text>`+cellRow(240,y,v,{w:120,h:28,cls:c,idx:false,mono:true});};
row(14,'file before',['xxxx','yyyy','zzzz'],()=>'');
row(54,'client writes (all ack ok)',['aaaa','bbbb','cccc'],()=>'b');
row(94,'server: commit first',['aaaa','bbbb','cccc'],()=>'b');
row(134,'server: ack b from memory, crash',['aaaa','yyyy','cccc'],v=>v==='yyyy'?'h':'b');
o+=`<text class="el r" x="250" y="188">old y's silently survive in the middle block</text>`;
const sv=document.getElementById('c48-buf');sv.setAttribute('viewBox','0 0 680 198');sv.innerHTML=o;
}
