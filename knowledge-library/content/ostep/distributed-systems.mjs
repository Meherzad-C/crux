import { drawSeq, arrowDefs } from '../figures.js';

/* Figure 1: stack */
{
let o=arrowDefs('c47-stack');const L=(x,y,w,l,c)=>o+=`<rect class="nd ce ${c}" x="${x}" y="${y}" width="${w}" height="30" rx="4"/><text class="cv${c==='k'?' w':''}" x="${x+w/2}" y="${y+20}" text-anchor="middle">${l}</text>`;
[[20,'client'],[440,'server']].forEach(([x,n])=>{o+=`<text class="nl" x="${x+110}" y="16" text-anchor="middle">${n} machine</text>`;L(x,24,220,n==='client'?'application: x = func1(7)':'func1() implementation','');L(x,58,220,(n==='client'?'client':'server')+' stub: (un)marshal','b');L(x,92,220,'RPC run-time: acks, retry, seq','b');L(x,126,220,'UDP (or TCP) / IP','g');});
o+=`<rect class="grp" x="20" y="172" width="640" height="52" rx="10"/><text class="gl" x="32" y="190">unreliable network</text>`;
o+=`<text class="el r" x="340" y="210" text-anchor="middle">bit flips · broken links · full router buffers drop packets</text>`;
o+=`<line class="e" x1="130" y1="158" x2="130" y2="196" marker-end="url(#c47-stack-a)"/><line class="e" x1="550" y1="196" x2="550" y2="158" marker-end="url(#c47-stack-a)"/>`;
o+=`<line class="e" x1="244" y1="107" x2="436" y2="107" stroke-dasharray="5 4" marker-end="url(#c47-stack-a)"/><text class="el m" x="340" y="100" text-anchor="middle">logical request / reply</text>`;
const sv=document.getElementById('c47-stack');sv.setAttribute('viewBox','0 0 680 234');sv.innerHTML=o;
}

/* Figure 2: reliable messaging */
{
let sc='ack',seq=true;
const draw=()=>{let o=arrowDefs('c47-rel');const S=140,R=540;let y=60,del=0;const log=[];
  o+=`<rect class="nd" x="${S-60}" y="8" width="120" height="30" rx="6"/><text class="nl" x="${S}" y="28" text-anchor="middle">sender</text><rect class="nd" x="${R-60}" y="8" width="120" height="30" rx="6"/><text class="nl" x="${R}" y="28" text-anchor="middle">receiver</text>`;
  const ev=[];
  const msg=(dir,label,lost)=>{const a=dir>0?S:R,b=dir>0?R:S,yy=y;if(lost){const m=(a+b)/2;o+=`<line class="e r" x1="${a}" y1="${yy}" x2="${m}" y2="${yy+16}"/><text class="el r" x="${m+(dir>0?14:-14)}" y="${yy+22}" text-anchor="middle">✗</text><text class="el r" x="${(a+m)/2}" y="${yy-6}" text-anchor="middle">${label} (lost)</text>`;}
    else{o+=`<line class="e" x1="${a}" y1="${yy}" x2="${b}" y2="${yy+30}" marker-end="url(#c47-rel-a)"/><text class="el" x="${(a+b)/2}" y="${yy+8}" text-anchor="middle">${label}</text>`;}y+=lost?40:44;};
  const mark=(x,t,r)=>{const w=t.length*7+22;o+=`<rect class="nd${r?' hl':''}" x="${x-w/2}" y="${y-13}" width="${w}" height="26" rx="5"/><text class="el${r?' r':''}" x="${x}" y="${y+4}" text-anchor="middle">${t}</text>`;y+=34;};
  mark(S,'send msg N, keep a copy, start timer');
  if(sc==='req'){msg(1,'msg N',true);mark(S,'timeout: retry msg N',true);}
  msg(1,'msg N',false);
  let rc=0;const recv=(retry)=>{if(!retry||!seq){del++;mark(R,retry&&!seq?'deliver msg N AGAIN':seq?'deliver msg N; expect N+1':'deliver msg N',retry&&!seq);}else mark(R,'N < expected N+1: ack, discard',false);};
  recv(false);
  if(sc==='ack'){msg(-1,'ack N',true);mark(S,'timeout: retry msg N',true);msg(1,'msg N (retry)',false);recv(true);}
  msg(-1,'ack N',false);mark(S,'acked: free copy, N := N+1');
  const sv=document.getElementById('c47-rel');sv.setAttribute('viewBox',`0 0 680 ${y}`);sv.innerHTML=o;
  const msgs={ok:'No loss: one send and one ack.',req:'The request was lost; the sender timed out and resent it.',ack:'The ack was lost, so the sender resent a message the receiver already had.'};
  document.getElementById('c47-rlog').innerHTML=msgs[sc]+` Delivered to the application <b>${del}</b> time${del>1?'s':''}`+(del>1?': a duplicate, which sequence counters would have prevented.':'.');
  document.querySelectorAll('[data-c47s]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c47s===sc)));document.querySelectorAll('[data-c47q]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c47q==='1')===seq)));};
document.querySelectorAll('[data-c47s]').forEach(b=>b.addEventListener('click',()=>{sc=b.dataset.c47s;draw();}));
document.querySelectorAll('[data-c47q]').forEach(b=>b.addEventListener('click',()=>{seq=b.dataset.c47q==='1';draw();}));
draw();
}

/* Figure 3: back-off */
{
let o='';const x0=170,k=26,X=t=>x0+t*k;
[0,4,8,12,16].forEach(t=>o+=`<line x1="${X(t)}" y1="14" x2="${X(t)}" y2="104" stroke="var(--line)"/><text class="ix" x="${X(t)}" y="120" text-anchor="middle">${t}</text>`);
const row=(y,l,ts)=>{o+=`<text class="nl" x="${x0-12}" y="${y+5}" text-anchor="end">${l}</text><line x1="${x0}" y1="${y}" x2="${X(16)}" y2="${y}" stroke="var(--muted)"/>`;ts.forEach(t=>o+=`<circle cx="${X(t)}" cy="${y}" r="6" fill="var(--red)"/>`);o+=`<text class="el m" x="${X(16)+10}" y="${y+5}">${ts.length} sends</text>`;};
row(40,'fixed timeout',[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);row(84,'exponential back-off',[0,1,3,7,15]);
o+=`<text class="el m" x="${X(8)}" y="140" text-anchor="middle">time (in initial timeout periods), while the server stays unresponsive</text>`;
const sv=document.getElementById('c47-back');sv.setAttribute('viewBox','0 0 680 150');sv.innerHTML=o;
}

/* Figure 4: RPC path */
drawSeq('c47-rpc',{w:680,h:330,
 lanes:[{id:'c',x:70,label:'client'},{id:'cs',x:230,label:'client stub'},{id:'ss',x:450,label:'server stub'},{id:'f',x:610,label:'func1()'}],
 msgs:[{f:'c',t:'cs',y:66,label:'func1(7)'},{f:'cs',t:'ss',y:136,label:'[id=1 | arg=7] over the network'},{f:'ss',t:'f',y:196,label:'call'},{f:'f',t:'ss',y:226,label:'42',ls:'b'},{f:'ss',t:'cs',y:276,label:'[result=42]',r:1},{f:'cs',t:'c',y:312,label:'return 42'}],
 marks:[{lane:'cs',y:100,text:'marshal'},{lane:'ss',y:166,text:'unmarshal'},{lane:'ss',y:250,text:'marshal'},{lane:'cs',y:296,text:'unmarshal'}]});

/* Figure 5: TCP vs UDP */
{
let o=arrowDefs('c47-tcp');const pan=(x0,title,ms)=>{const C=x0+40,S=x0+260;o+=`<text class="nl" x="${(C+S)/2}" y="16" text-anchor="middle">${title}</text><text class="ix" x="${C}" y="34" text-anchor="middle">client</text><text class="ix" x="${S}" y="34" text-anchor="middle">server</text><line x1="${C}" y1="40" x2="${C}" y2="200" stroke="var(--muted)" stroke-dasharray="3 4"/><line x1="${S}" y1="40" x2="${S}" y2="200" stroke="var(--muted)" stroke-dasharray="3 4"/>`;
  ms.forEach(([d,l,r],i)=>{const y=58+i*38,a=d>0?C:S,b=d>0?S:C;o+=`<line class="e${r?' r':''}" x1="${a}" y1="${y}" x2="${b}" y2="${y+20}" marker-end="url(#c47-tcp-${r?'r':'a'})"/><text class="el${r?' r':''}" x="${(C+S)/2}" y="${y+4}" text-anchor="middle">${l}</text>`;});
  o+=`<text class="el m" x="${(C+S)/2}" y="222" text-anchor="middle">${ms.length} messages</text>`;};
pan(10,'RPC over TCP',[[1,'request'],[-1,'ack (TCP)'],[-1,'reply'],[1,'ack (TCP)']]);
pan(350,'RPC over UDP, own reliability',[[1,'request'],[-1,'reply = implicit ack',1]]);
const sv=document.getElementById('c47-tcp');sv.setAttribute('viewBox','0 0 680 232');sv.innerHTML=o;
}
