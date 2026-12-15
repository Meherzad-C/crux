import { drawDiagram, cellRow } from '../figures.js';

/* Figure 1: process lifecycle */
drawDiagram('c4-states',{w:720,h:290,
 nodes:[{id:'i',x:70,y:120,h:44,label:'Initial'},{id:'r',x:235,y:120,h:44,label:'Ready'},{id:'u',x:415,y:120,h:44,label:'Running',hl:1},
  {id:'b',x:330,y:245,h:44,label:'Blocked'},{id:'z',x:598,y:120,h:48,label:'Zombie\n(until parent waits)'}],
 edges:[{from:'i',fs:'r',to:'r',ts:'l',label:'created'},
  {from:'r',fs:'r',fo:-12,to:'u',ts:'l',tO:-12,label:'scheduled',r:1},{from:'u',fs:'l',fo:12,to:'r',ts:'r',tO:12,label:'descheduled',ls:'b'},
  {from:'u',fs:'b',to:'b',ts:'r',label:'I/O: initiate',ls:'r'},{from:'b',fs:'l',to:'r',ts:'b',label:'I/O: done',ls:'l'},
  {from:'u',fs:'r',to:'z',ts:'l',label:'exit'}]});

/* Figure 2: loading */
drawDiagram('c4-load',{w:700,h:300,
 groups:[{x:320,y:16,w:200,h:268,label:'address space',lx:336,ly:38}],
 nodes:[{id:'p',x:120,y:140,h:56,label:'program on disk:\ncode + static data',kind:'store'},
  {id:'c',x:420,y:70,h:34,label:'code',hl:1},{id:'d',x:420,y:115,h:34,label:'static data',hl:1},{id:'h',x:420,y:165,h:34,label:'heap'},{id:'s',x:420,y:245,h:34,label:'stack'},
  {id:'cpu',x:620,y:140,h:44,label:'CPU'}],
 edges:[{from:'p',fs:'r',to:'c',ts:'l',label:'load',r:1,mid:250},{from:'p',fs:'r',to:'d',ts:'l',r:1,mid:250},{from:'cpu',fs:'l',to:'c',ts:'r',label:'start at main()',mid:560}],
 notes:[{x:420,y:212,text:'heap grows ↓ · ↑ stack grows',c:'m'}]});

/* Figure 3: trace simulator */
{
let sw='io',done='later';
const OPS=[['c','c','io','c','c'],['c','c','c','c','c']];
const sim=()=>{const n=2,pc=[0,0],st=['ready','ready'],io=[0,0];let cur=null,owner=null;const rows=[];
  for(let t=1;t<=30;t++){
    if(cur!==null&&st[cur]!=='running'&&!(sw==='end'&&cur===owner&&st[cur]==='blocked'))cur=null;
    if(sw==='end'&&owner!==null&&st[owner]!=='done')cur=owner;
    if(cur===null){const r=st.findIndex(x=>x==='ready');if(r>=0){cur=r;owner=r;}}
    const justIssued=[];let preempt=null;
    if(cur!==null&&(st[cur]==='ready'||st[cur]==='running')){st[cur]='running';const op=OPS[cur][pc[cur]++];if(op==='io'){st[cur]='blocked';io[cur]=3;justIssued.push(cur);}}
    const ioBusy=st.some((x,i)=>x==='blocked'&&!justIssued.includes(i));
    const snap=st.map((x,i)=>x==='running'?'Run':x==='blocked'?(justIssued.includes(i)?'Run':'Blk'):x==='done'?'–':'Ready');
    for(let i=0;i<n;i++){if(st[i]==='blocked'&&!justIssued.includes(i)){io[i]--;if(io[i]===0){st[i]='ready';if(done==='now')preempt=i;}}}
    for(let i=0;i<n;i++)if(st[i]==='running'&&pc[i]>=OPS[i].length){st[i]='done';}
    rows.push({snap,cpu:snap.includes('Run'),io:ioBusy});
    if(preempt!==null&&sw==='io'){if(cur!==null&&st[cur]==='running')st[cur]='ready';cur=preempt;owner=preempt;}
    if(st.every(x=>x==='done'))break;}
  return rows;};
const draw=()=>{const R=sim(),x0=96,w=Math.min(52,560/R.length);let s='';
  const row=(y,lab,vals,cls)=>{s+=`<text class="nl" x="${x0-10}" y="${y+18}" text-anchor="end">${lab}</text>`+cellRow(x0,y,vals,{w,h:28,idx:y===26,i0:1,cls});};
  row(26,'Process 0',R.map(r=>r.snap[0]),v=>v==='Run'?'h':v==='Blk'?'b':v==='–'?'g':'');
  row(60,'Process 1',R.map(r=>r.snap[1]),v=>v==='Run'?'h':v==='Blk'?'b':v==='–'?'g':'');
  row(104,'CPU',R.map(r=>r.cpu?'busy':'idle'),v=>v==='busy'?'k':'g');
  row(138,'I/O device',R.map(r=>r.io?'busy':''),v=>v?'b':'g');
  const cpu=R.filter(r=>r.cpu).length;
  s+=`<text class="el m" x="${x0}" y="190">tick →   finished after ${R.length} ticks · CPU busy ${cpu} of ${R.length} (${Math.round(100*cpu/R.length)}%)</text>`;
  const sv=document.getElementById('c4-trace');sv.setAttribute('viewBox','0 0 680 202');sv.innerHTML=s;
  document.getElementById('c4-tlog').innerHTML=sw==='end'?`Without switching during I/O, the CPU sits idle for 3 ticks while process 0 waits: <b>${R.length} ticks</b> in total.`:
    done==='later'?`The book's trace: process 1 runs while process 0's I/O is in flight; process 0 then waits (ready) until process 1 finishes. <b>${R.length} ticks</b>, CPU busy every tick.`:
    `Process 0 preempts process 1 as soon as its I/O completes; process 1 finishes afterwards. Still <b>${R.length} ticks</b> here, but process 0 completes sooner, and it could start another I/O earlier.`;};
document.querySelectorAll('[data-c4s]').forEach(b=>b.addEventListener('click',()=>{sw=b.dataset.c4s;document.querySelectorAll('[data-c4s]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
document.querySelectorAll('[data-c4d]').forEach(b=>b.addEventListener('click',()=>{done=b.dataset.c4d;document.querySelectorAll('[data-c4d]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}
