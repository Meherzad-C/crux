import { drawDiagram, svgTxt, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: the book in one picture */
drawDiagram('c2-map',{w:680,h:320,
 groups:[{x:30,y:92,w:620,h:96,label:'operating system (runs in kernel mode)'}],
 nodes:[{id:'pa',x:140,y:40,h:40,label:'Program A'},{id:'pb',x:340,y:40,h:40,label:'Program B'},{id:'pc',x:540,y:40,h:40,label:'Program C'},
  {id:'sc',x:140,y:150,h:44,label:'Scheduler\n(virtual CPUs)'},{id:'vm',x:340,y:150,h:44,label:'Virtual memory\n(address spaces)'},{id:'fs',x:540,y:150,h:44,label:'File system\n(persistence)'},
  {id:'cpu',x:140,y:258,h:40,label:'CPU'},{id:'mem',x:340,y:258,h:40,label:'Memory'},{id:'disk',x:540,y:258,h:36,label:'Disk',kind:'store'}],
 edges:[{from:'pa',fs:'b',to:'sc',ts:'t',label:'system calls',ls:'r'},{from:'pb',fs:'b',to:'vm',ts:'t'},{from:'pc',fs:'b',to:'fs',ts:'t'},
  {from:'sc',fs:'b',to:'cpu',ts:'t',r:1,label:'time-share'},{from:'vm',fs:'b',to:'mem',ts:'t',r:1,label:'translate'},{from:'fs',fs:'b',to:'disk',ts:'t',r:1,label:'store'}],
 notes:[{x:340,y:310,text:'Part I: virtualization (CPU, memory) · Part II: concurrency · Part III: persistence',c:'m'}]});

/* Figure 2: time sharing */
{
const L=['A','B','C','D'],T=24,sl=document.getElementById('c2-q');let k=0,sched=[];
const build=()=>{const q=+sl.value;document.getElementById('c2-qv').textContent=q;sched=[];let cur=0;for(let t=0;t<T;t++){sched.push(cur);if((t+1)%q===0)cur=(cur+1)%4;}};
const draw=()=>{const x0=50,w=24;let s='';const ran=[0,0,0,0],out=[];
  for(let t=0;t<k;t++){const p=sched[t];ran[p]++;out.push(ran[p]%2===0?L[p]:'');}
  L.forEach((l,i)=>{s+=`<text class="nl" x="${x0-12}" y="${44+i*30}" text-anchor="end">${l}</text>`;
    s+=cellRow(x0,26+i*30,Array(T).fill(''),{w,h:26,idx:i===0,cls:(v,t)=>t<k&&sched[t]===i?(t===k-1?'h':'b'):''});});
  s+=`<text class="el m" x="${x0-12}" y="${168}" text-anchor="end">output</text>`;
  s+=cellRow(x0,150,Array(T).fill('').map((v,t)=>t<k?out[t]:''),{w,h:26,idx:false,cls:(v,t)=>v?'g':''});
  s+=`<text class="el m" x="${x0}" y="198">tick →  (one CPU: exactly one red or blue cell per column)</text>`;
  const sv=document.getElementById('c2-cpu');sv.setAttribute('viewBox','0 0 680 210');sv.innerHTML=s;
  const printed=out.filter(Boolean).join(' ');
  document.getElementById('c2-clog').innerHTML=k?`Tick ${k}: program <b>${L[sched[k-1]]}</b> holds the CPU. Output so far: ${printed||'(nothing yet)'}.`:'Four programs, one CPU. Press "Tick" to let the OS run them in turn.';
  document.getElementById('c2-cstep').disabled=k>=T;document.getElementById('c2-crun').disabled=k>=T;document.getElementById('c2-cback').disabled=k<=0;};
sl.addEventListener('input',()=>{build();draw();});
document.getElementById('c2-cstep').addEventListener('click',()=>{if(k<T)k++;draw();});
document.getElementById('c2-cback').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c2-crun').addEventListener('click',()=>{k=T;draw();});
document.getElementById('c2-creset').addEventListener('click',()=>{k=0;draw();});
build();k=12;draw();
}

/* Figure 3: same virtual address, different physical memory */
drawDiagram('c2-vm',{w:680,h:220,
 nodes:[{id:'a',x:120,y:55,h:46,label:'process 1\np at 0x00200000'},{id:'b',x:120,y:165,h:46,label:'process 2\np at 0x00200000'},
  {id:'t',x:350,y:110,h:56,label:'OS + hardware\ntranslation',hl:1},
  {id:'f1',x:570,y:55,h:40,label:'physical location 1',kind:'store'},{id:'f2',x:570,y:165,h:40,label:'physical location 2',kind:'store'}],
 edges:[{from:'a',fs:'r',to:'t',ts:'l',tO:-12},{from:'b',fs:'r',to:'t',ts:'l',tO:12},{from:'t',fs:'r',to:'f1',ts:'l',fo:-12,r:1},{from:'t',fs:'r',to:'f2',ts:'l',fo:12,r:1}]});

/* Figure 4: the race */
{
const SEQ=[[1,'load'],[2,'load'],[1,'add'],[1,'store'],[2,'add'],[2,'store']];let k=0;
const state=n=>{let mem=0,r={1:0,2:0};for(let i=0;i<n;i++){const [t,op]=SEQ[i];if(op==='load')r[t]=mem;else if(op==='add')r[t]++;else mem=r[t];}return {mem,r};};
const draw=sim=>{const x0=40;let s='';
  const hdr=['step','thread','instruction','T1 register','T2 register','counter in memory'],cw=[60,80,110,110,110,150];
  let x=x0;hdr.forEach((h,i)=>{s+=`<text class="el m" x="${x+cw[i]/2}" y="20" text-anchor="middle">${h}</text>`;x+=cw[i];});
  for(let i=0;i<SEQ.length;i++){const y=30+i*30,on=i<k,st=state(i+1),[t,op]=SEQ[i];x=x0;
    const vals=[i+1,'T'+t,on?op:'',on?st.r[1]:'',on?st.r[2]:'',on?st.mem:''];
    vals.forEach((v,j)=>{const hot=on&&i===k-1;s+=`<rect class="nd ce ${hot?'h':on?'':'g'}" x="${x}" y="${y}" width="${cw[j]}" height="28"/><text class="el" x="${x+cw[j]/2}" y="${y+19}" text-anchor="middle" data-appearance="${j===5&&on?'bold':''}">${v}</text>`;x+=cw[j];});}
  const sv=document.getElementById('c2-race');sv.setAttribute('viewBox','0 0 680 216');sv.innerHTML=s;
  if(sim)return;
  const st=state(k);const msgs=['Counter starts at 0. Each thread will run load, add, store once, so we expect 2.',
   'T1 loads the counter (0) into its register.','The OS switches: <b>T2 also loads 0</b>, before T1 has stored anything.',
   'T1 adds 1 in its register: 1.','T1 stores 1. Counter = 1.','T2 adds 1 to its stale copy: 1.',
   'T2 stores 1, overwriting T1\'s result. Counter = <b>1</b>, not 2: <b>one update lost</b>.'];
  document.getElementById('c2-rlog').innerHTML=msgs[k];
  document.getElementById('c2-rstep').disabled=k>=SEQ.length;document.getElementById('c2-rback').disabled=k<=0;};
document.getElementById('c2-rstep').addEventListener('click',()=>{if(k<SEQ.length)k++;draw();});
document.getElementById('c2-rback').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c2-rreset').addEventListener('click',()=>{k=0;draw();});
document.getElementById('c2-rsim').addEventListener('click',()=>{const N=100000;let mem=0;const th=[{i:0,pc:0,r:0},{i:0,pc:0,r:0}];
  while(th[0].i<N||th[1].i<N){const live=th.filter(t=>t.i<N);const t=live[live.length>1&&Math.random()<0.5?1:0];
    if(t.pc===0){t.r=mem;t.pc=1;}else if(t.pc===1){t.r++;t.pc=2;}else{mem=t.r;t.pc=0;t.i++;}}
  document.getElementById('c2-rlog').innerHTML=`Two threads × 100,000 increments with random switching: final counter <b>${mem.toLocaleString('en-US')}</b> instead of 200,000. ${(200000-mem).toLocaleString('en-US')} updates were lost. Run it again for a different wrong answer.`;});
draw();
}

/* Figure 5: history */
{
const E=[['Just libraries','batch jobs,\nhuman operator'],['Protection','system calls,\nuser/kernel mode'],['Multiprogramming','UNIX, pipes,\nmemory protection'],['Personal\ncomputers','DOS, Mac OS 9:\nlessons forgotten'],['Modern era','NT, Mac OS X,\nLinux, Android']];
let s=arrowDefs('c2-hist');const X=i=>80+i*130,Y=70;
s+=`<line x1="30" y1="${Y}" x2="650" y2="${Y}" stroke="var(--ink)" stroke-width="2" marker-end="url(#c2-hist-a)"/>`;
E.forEach(([n,c],i)=>{s+=`<circle cx="${X(i)}" cy="${Y}" r="8" fill="var(${i===3?'--muted':'--red'})"/>`;s+=svgTxt(X(i),Y-30,n,'nl','middle');s+=svgTxt(X(i),Y+38,c,'el','middle');});
const sv=document.getElementById('c2-hist');sv.setAttribute('viewBox','0 0 680 140');sv.innerHTML=s;
}
