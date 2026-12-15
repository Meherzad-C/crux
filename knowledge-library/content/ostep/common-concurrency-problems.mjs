import { esc, arrowDefs } from '../figures.js';

/* Figure 1: bug study */
{
let o='';const D=[['MySQL',14,9],['Apache',13,4],['Mozilla',41,16],['OpenOffice',6,2],['Total',74,31]];const x0=110,k=4.2;
D.forEach(([n,a,b],i)=>{const y=20+i*36;o+=`<text class="nl" x="${x0-10}" y="${y+19}" text-anchor="end">${n}</text><rect class="nd ce b" x="${x0}" y="${y}" width="${a*k}" height="26"/><rect class="nd ce h" x="${x0+a*k}" y="${y}" width="${b*k}" height="26"/><text class="el" x="${x0+(a+b)*k+8}" y="${y+18}">${a} + ${b} = ${a+b}</text>`;});
o+=`<rect class="nd ce b" x="${x0}" y="208" width="16" height="12"/><text class="el" x="${x0+22}" y="218">non-deadlock</text><rect class="nd ce h" x="${x0+130}" y="208" width="16" height="12"/><text class="el" x="${x0+152}" y="218">deadlock</text>`;
const sv=document.getElementById('c32-study');sv.setAttribute('viewBox','0 0 680 228');sv.innerHTML=o;
}

/* Figure 2: violations */
{
let o='';const lane=(x0,title,rows)=>{o+=`<text class="nl" x="${x0}" y="18">${title}</text><text class="el m" x="${x0}" y="38">thread 1</text><text class="el m" x="${x0+160}" y="38">thread 2</text>`;rows.forEach(([c,t,cls],i)=>{const x=x0+(c?160:0),y=48+i*30;o+=`<rect class="nd ce ${cls}" x="${x}" y="${y}" width="150" height="24" rx="4"/><text class="el mono" x="${x+6}" y="${y+16}">${esc(t)}</text>`;});};
lane(10,'atomicity violation (MySQL)',[[0,'if (proc_info)','g'],[1,'proc_info = NULL','b'],[0,'fputs(proc_info)','h']]);
lane(350,'order violation (Mozilla)',[[1,'s = mThread->State','h'],[0,'mThread = create()','g']]);
o+=`<text class="el r" x="10" y="160">crash: NULL dereferenced</text><text class="el r" x="350" y="130">crash: mThread still NULL</text>`;
const sv=document.getElementById('c32-viol');sv.setAttribute('viewBox','0 0 680 170');sv.innerHTML=o;
}

/* Figure 3: deadlock explorer */
{
let mode='opp',st;
const ord=t=>t===0||mode==='same'?['L1','L2']:['L2','L1'];
const reset=()=>{st={pc:[0,0],hold:{L1:null,L2:null},want:[null,null],log:[]};};
const step=t=>{const pc=st.pc[t],o=ord(t);if(pc>=4)return;
  if(pc<2){const L=o[pc];if(st.hold[L]===null){st.hold[L]=t;st.pc[t]++;st.want[t]=null;st.log.push(`T${t+1} acquires ${L}`);}else{st.want[t]=L;st.log.push(`T${t+1} waits for ${L} (held by T${st.hold[L]+1})`);}}
  else if(pc===2){st.pc[t]++;st.log.push(`T${t+1} works in its critical section`);}
  else{o.forEach(L=>st.hold[L]=null);st.pc[t]++;st.log.push(`T${t+1} releases both locks, done`);}};
const cyc=()=>st.want[0]&&st.want[1]&&st.hold[st.want[0]]===1&&st.hold[st.want[1]]===0;
const draw=()=>{let o=arrowDefs('c32-dead');const P={T1:[110,60],T2:[110,190],L1:[330,60],L2:[330,190]},c=cyc();
  const node=(n,isT)=>{const [x,y]=P[n];o+=isT?`<circle cx="${x}" cy="${y}" r="30" class="nd ce ${st.pc[+n[1]-1]>=4?'g':'b'}"/><text class="nl" x="${x}" y="${y+5}" text-anchor="middle">${n}</text>`:`<rect class="nd ce h" x="${x-36}" y="${y-22}" width="72" height="44" rx="6"/><text class="nl" x="${x}" y="${y+5}" text-anchor="middle">${n}</text>`;};
  const edge=(a,b,cls,lab)=>{const [x1,y1]=P[a],[x2,y2]=P[b],dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,s=a[0]==='T'?32:40,e=b[0]==='T'?34:42;o+=`<line class="e${cls?' r':''}" x1="${x1+ux*s}" y1="${y1+uy*s}" x2="${x2-ux*e}" y2="${y2-uy*e}" marker-end="url(#c32-dead-${cls?'r':'a'})" ${cls?'stroke-width="2.5"':''}/>`;};
  ['L1','L2'].forEach(L=>{if(st.hold[L]!==null)edge(L,'T'+(st.hold[L]+1),c,'');});
  [0,1].forEach(t=>{if(st.want[t])edge('T'+(t+1),st.want[t],c,'');});
  ['T1','T2'].forEach(n=>node(n,true));['L1','L2'].forEach(n=>node(n,false));
  o+=`<text class="el m" x="420" y="30">lock → thread: holds</text><text class="el m" x="420" y="48">thread → lock: waits for</text>`;
  o+=`<text class="el" x="420" y="80">T1 order: ${ord(0).join(' then ')}</text><text class="el" x="420" y="98">T2 order: ${ord(1).join(' then ')}</text>`;
  st.log.slice(-4).forEach((l,i)=>o+=`<text class="el${i===Math.min(3,st.log.length-1)?'':' m'}" x="420" y="${134+i*18}">${esc(l)}</text>`);
  if(c)o+=`<text class="nl r" x="420" y="220">cycle: DEADLOCK</text>`;
  const sv=document.getElementById('c32-dead');sv.setAttribute('viewBox','0 0 680 236');sv.innerHTML=o;
  const done=st.pc.every(p=>p>=4);
  document.getElementById('c32-dlog').innerHTML=c?'<b>Deadlock</b>: each thread holds the lock the other needs, so neither can ever run again.':done?'Both threads finished.':'Step the threads in any order.';
  document.querySelectorAll('[data-c32o]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c32o===mode)));};
document.querySelectorAll('[data-c32o]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c32o;reset();draw();}));
document.getElementById('c32-t1').addEventListener('click',()=>{step(0);draw();});
document.getElementById('c32-t2').addEventListener('click',()=>{step(1);draw();});
document.getElementById('c32-bad').addEventListener('click',()=>{reset();[0,1,0,1,0,0,0,1,1,1,1].forEach(t=>{if(!cyc())step(t);});draw();});
document.getElementById('c32-r').addEventListener('click',()=>{reset();draw();});
reset();draw();
}

/* Figure 4: conditions and prevention */
{
let o=arrowDefs('c32-cond');const R=[['circular wait','lock ordering (total, partial, by address)','one slip breaks it'],['hold-and-wait','take all locks at once, under a prevention lock','needs all locks up front'],['no preemption','trylock; on failure release and retry','livelock; undo on retry'],['mutual exclusion','wait-free structures with compare-and-swap','hard beyond simple cases']];
o+=`<text class="nl" x="20" y="18">condition</text><text class="nl" x="200" y="18">prevent it by</text><text class="nl" x="500" y="18">catch</text>`;
R.forEach(([a,b,c],i)=>{const y=28+i*44;o+=`<rect class="nd ce h" x="20" y="${y}" width="150" height="34" rx="5"/><text class="el" x="95" y="${y+22}" text-anchor="middle">${a}</text><line class="e" x1="172" y1="${y+17}" x2="196" y2="${y+17}" marker-end="url(#c32-cond-a)"/><rect class="nd ce ${i===0?'b':''}" x="200" y="${y}" width="290" height="34" rx="5"/><text class="el" x="345" y="${y+22}" text-anchor="middle">${b}</text><text class="el m" x="500" y="${y+22}">${c}</text>`;});
const sv=document.getElementById('c32-cond');sv.setAttribute('viewBox','0 0 720 210');sv.innerHTML=o;
}

/* Figure 5: avoidance schedules */
{
let o='';const g=(y0,title,rows)=>{o+=`<text class="nl" x="20" y="${y0}">${title}</text>`;rows.forEach(([cpu,jobs],i)=>{const y=y0+10+i*34;o+=`<text class="el" x="110" y="${y+19}" text-anchor="end">${cpu}</text>`;let x=120;jobs.forEach(([j,w])=>{const c=j==='T4'?'g':(j==='T3'&&title.startsWith('light'))?'b':'h';o+=`<rect class="nd ce ${c}" x="${x}" y="${y}" width="${w}" height="26"/><text class="cv" x="${x+w/2}" y="${y+18}" text-anchor="middle">${j}</text>`;x+=w+4;});});};
g(18,'light contention: T1, T2 need L1 and L2; T3 needs L2; T4 none',[['CPU 1',[['T3',120],['T4',120]]],['CPU 2',[['T1',120],['T2',120]]]]);
g(118,'heavy contention: T1, T2, T3 all need L1 and L2; T4 none',[['CPU 1',[['T4',120]]],['CPU 2',[['T1',120],['T2',120],['T3',120]]]]);
o+=`<text class="el m" x="120" y="214">time →  (red jobs need both locks and never overlap)</text>`;
const sv=document.getElementById('c32-sched');sv.setAttribute('viewBox','0 0 680 224');sv.innerHTML=o;
}
