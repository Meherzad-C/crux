import { drawDiagram, esc, arrowDefs } from '../figures.js';

/* Figure 1: comparison matrix */
{
let o='';const R=[['disable interrupts','✓ (1 CPU only)','–','✓ but unsafe'],['plain flag','✗','✗','✗ spins'],['test-and-set spin','✓','✗','✗ spins'],['CAS / LL-SC spin','✓','✗','✗ spins'],['ticket lock (fetch-and-add)','✓','✓','✗ spins'],['spin then yield','✓','✗','~ context switches'],['queue + park / unpark','✓','✓','✓ sleeps'],['futex, two-phase','✓','~','✓ sleeps']];
const cx=[20,250,390,500];['design','mutual exclusion','fairness','no wasted spinning'].forEach((h,i)=>o+=`<text class="nl" x="${cx[i]}" y="20">${h}</text>`);
R.forEach((r,j)=>{const y=30+j*30;o+=`<rect class="nd ce ${j>=6?'b':j<2?'h':''}" x="14" y="${y}" width="652" height="26" rx="4"/>`;r.forEach((v,i)=>o+=`<text class="el${i&&v.startsWith('✗')?' r':''}" x="${cx[i]+(i?0:6)}" y="${y+18}">${v}</text>`);});
const sv=document.getElementById('c28-map');sv.setAttribute('viewBox','0 0 680 '+(36+R.length*30));sv.innerHTML=o;
}

/* Figure 2: flag vs test-and-set */
{
let mode='flag',st;
const STEPS={flag:['call lock()','test: while (flag == 1)','set: flag = 1','in critical section'],tas:['call lock()','TestAndSet(&flag, 1): atomic','in critical section']};
const reset=()=>{st={pc:[0,0],flag:0,seen:[null,null],log:[],spin:[0,0]};};
const step=t=>{const S=STEPS[mode],p=st.pc[t];if(p>=S.length-1)return;
  if(mode==='flag'){if(p===1){st.seen[t]=st.flag;if(st.flag===1){st.log.push(`T${t+1} sees flag = 1: spins`);st.spin[t]++;return;}st.log.push(`T${t+1} sees flag = 0`);}else if(p===2){st.flag=1;st.log.push(`T${t+1} sets flag = 1`);}else st.log.push(`T${t+1} calls lock()`);}
  else{if(p===1){const old=st.flag;st.flag=1;if(old===1){st.log.push(`T${t+1}: TestAndSet returns 1, so it spins`);st.spin[t]++;return;}st.log.push(`T${t+1}: TestAndSet returns 0, flag now 1`);}else st.log.push(`T${t+1} calls lock()`);}
  st.pc[t]++;};
const draw=()=>{const S=STEPS[mode];let o='';
  [0,1].forEach(t=>{const x=t?360:20;o+=`<text class="nl" x="${x+150}" y="18" text-anchor="middle">thread ${t+1}</text>`;
    S.forEach((s,i)=>{const cur=st.pc[t]===i,done=st.pc[t]>i,cs=i===S.length-1&&st.pc[t]===i;o+=`<rect class="nd ce ${cs?'h':cur?'b':done?'g':''}" x="${x}" y="${28+i*30}" width="300" height="26" rx="4"/><text class="el mono" x="${x+10}" y="${45+i*30}">${esc(s)}${cur&&st.spin[t]?'  ↺':''}</text>`;});});
  o+=`<text class="nl" x="340" y="${44+S.length*30}" text-anchor="middle">flag = ${st.flag}</text>`;
  st.log.slice(-4).forEach((l,i)=>o+=`<text class="el m" x="20" y="${72+S.length*30+i*17}">${esc(l)}</text>`);
  const sv=document.getElementById('c28-mx');sv.setAttribute('viewBox','0 0 680 '+(76+S.length*30+4*17));sv.innerHTML=o;
  const inCS=[0,1].filter(t=>st.pc[t]===S.length-1).length;
  document.getElementById('c28-mlog').innerHTML=inCS===2?'<b>Both threads are in the critical section</b>: mutual exclusion failed, because thread 1 was interrupted between its test and its set.':inCS===1?'One thread holds the lock; the other can only spin until it is released.':'Step the threads in any order you like.';
  document.querySelectorAll('[data-c28l]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c28l===mode)));};
document.querySelectorAll('[data-c28l]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c28l;reset();draw();}));
document.getElementById('c28-a').addEventListener('click',()=>{step(0);draw();});
document.getElementById('c28-b').addEventListener('click',()=>{step(1);draw();});
document.getElementById('c28-evil').addEventListener('click',()=>{reset();(mode==='flag'?[0,0,1,1,1,0]:[0,0,1,1,1]).forEach(step);draw();});
document.getElementById('c28-r').addEventListener('click',()=>{reset();draw();});
reset();draw();
}

/* Figure 3: ticket lock */
{
let o=arrowDefs('c28-ticket');
o+=`<rect class="nd ce b" x="20" y="30" width="130" height="50"/><text class="el m" x="85" y="48" text-anchor="middle">ticket (next)</text><text class="nl" x="85" y="70" text-anchor="middle">8</text>`;
o+=`<rect class="nd ce h" x="20" y="110" width="130" height="50"/><text class="el m" x="85" y="128" text-anchor="middle">turn (serving)</text><text class="nl" x="85" y="150" text-anchor="middle">5</text>`;
[['A',4,'done','g'],['B',5,'in critical section','h'],['C',6,'spinning','b'],['D',7,'spinning','b']].forEach(([n,t,s,c],i)=>{const x=200+i*118;o+=`<rect class="nd ce ${c}" x="${x}" y="60" width="104" height="66" rx="8"/><text class="nl" x="${x+52}" y="84" text-anchor="middle">thread ${n}</text><text class="el" x="${x+52}" y="102" text-anchor="middle">ticket ${t}</text><text class="el m" x="${x+52}" y="118" text-anchor="middle">${s}</text>`;});
o+=`<line class="e r" x1="152" y1="135" x2="314" y2="128" marker-end="url(#c28-ticket-r)"/>`;
o+=`<text class="el m" x="200" y="160">lock: myturn = FetchAndAdd(&amp;ticket); spin while turn ≠ myturn.  unlock: turn = turn + 1</text>`;
const sv=document.getElementById('c28-ticket');sv.setAttribute('viewBox','0 0 704 172');sv.innerHTML=o;
}

/* Figure 4: wasted time */
{
const draw=()=>{const n=+document.getElementById('c28-n').value,cs=+document.getElementById('c28-cs').value;document.getElementById('c28-nv').textContent=n;document.getElementById('c28-csv').textContent=cs+' µs';
  const slice=10000,spin=(n-1)*slice,yld=(n-1)*cs*2,park=0;const mx=Math.max(spin,1);let o='';const x0=130,W=440;
  [['spin',spin,'h'],['yield',yld,'b'],['queue + park',park,'g']].forEach(([l,v,c],i)=>{const y=20+i*44,w=Math.max(v/mx*W,v?2:0);o+=`<text class="nl" x="${x0-10}" y="${y+22}" text-anchor="end">${l}</text><rect class="nd ce ${c}" x="${x0}" y="${y}" width="${Math.max(w,1)}" height="30"/><text class="el" x="${x0+Math.max(w,1)+8}" y="${y+21}">${v>=1000?(v/1000).toFixed(v>=1e5?0:1)+' ms':v+' µs'}</text>`;});
  o+=`<text class="el m" x="${x0}" y="160">CPU wasted before the preempted holder runs again (bars to scale)</text>`;
  const sv=document.getElementById('c28-waste');sv.setAttribute('viewBox','0 0 680 170');sv.innerHTML=o;
  document.getElementById('c28-wlog').innerHTML=`With ${n} threads: spinning wastes <b>${((n-1)*10)} ms</b> (${n-1} whole slices); yielding wastes about <b>${((n-1)*cs*2/1000).toFixed(2)} ms</b> in context switches; sleeping waiters waste <b>nothing</b>.`;};
['c28-n','c28-cs'].forEach(id=>document.getElementById(id).addEventListener('input',draw));draw();
}

/* Figure 5: queue lock */
drawDiagram('c28-queue',{w:700,h:250,
 groups:[{x:180,y:14,w:330,h:150,label:'lock structure'}],
 nodes:[{id:'g',x:260,y:70,h:36,label:'guard (spin)'},{id:'f',x:420,y:70,h:36,label:'flag = 1',hl:1},{id:'q',x:345,y:132,h:36,label:'queue: T3 → T5 → T7'},
  {id:'l',x:80,y:132,h:58,label:'lock():\nheld? enqueue,\npark()'},{id:'u',x:620,y:132,h:58,label:'unlock():\nunpark(head)\nflag stays 1'},{id:'k',x:345,y:225,h:30,label:'OS: sleeping threads',kind:'ext'}],
 edges:[{from:'l',fs:'r',to:'q',ts:'l',label:'add self'},{from:'q',fs:'r',to:'u',ts:'l',label:'remove head',r:1,ls:'b'},{from:'q',fs:'b',to:'k',ts:'t',na:1}],
 notes:[{x:345,y:105,text:'guard protects flag and queue',c:'m'}]});

/* Figure 6: futex word */
{
let o='';o+=`<rect class="nd ce h" x="20" y="30" width="60" height="40"/><text class="cv" x="50" y="55" text-anchor="middle">31</text><rect class="nd ce b" x="80" y="30" width="580" height="40"/><text class="cv" x="370" y="55" text-anchor="middle">bits 0–30: number of waiters</text>`;
o+=`<text class="el r" x="20" y="90">bit 31 = held (so a held lock is negative)</text>`;
o+=`<text class="el" x="20" y="120">lock fast path: atomic bit test-and-set of bit 31, no system call</text><text class="el" x="20" y="140">contended: add 1 to the waiter count, then futex_wait(&amp;word, value) until woken</text><text class="el" x="20" y="160">unlock: atomic add; if waiters remain, futex_wake(&amp;word) wakes one</text>`;
const sv=document.getElementById('c28-futex');sv.setAttribute('viewBox','0 0 680 170');sv.innerHTML=o;
}
