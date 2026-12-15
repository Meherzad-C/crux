import { esc, arrowDefs } from '../figures.js';

/* Figure 1: assumptions */
{
let o=arrowDefs('c7-assume');
const A=[['1  all jobs run equally long','FIFO → SJF (convoys)'],['2  all jobs arrive together','SJF → STCF'],['3  each job runs to completion','preemption: STCF, RR'],['4  jobs use only the CPU','overlap I/O: bursts as jobs'],['5  run times are known','MLFQ (Chapter 8)']];
o+=`<text class="nl" x="30" y="22">assumption</text><text class="nl" x="440" y="22">relaxing it leads to</text>`;
A.forEach(([a,b],i)=>{const y=36+i*46;
 o+=`<rect class="nd${i===4?' hl':''}" x="30" y="${y}" width="290" height="34" rx="6"/><text class="el" x="44" y="${y+22}">${esc(a)}</text>`;
 o+=`<line class="e${i===4?' r':''}" x1="324" y1="${y+17}" x2="436" y2="${y+17}" marker-end="url(#c7-assume-${i===4?'r':'a'})"/>`;
 o+=`<rect class="nd ce ${i===4?'h':'b'}" x="440" y="${y}" width="230" height="34" rx="6"/><text class="el" x="555" y="${y+22}" text-anchor="middle">${esc(b)}</text>`;});
const sv=document.getElementById('c7-assume');sv.setAttribute('viewBox','0 0 700 266');sv.innerHTML=o;
}

/* Figure 2: scheduler simulator */
{
const WL=[[['A',0,10],['B',0,10],['C',0,10]],[['A',0,100],['B',0,10],['C',0,10]],[['A',0,100],['B',10,10],['C',10,10]],[['A',0,5],['B',0,5],['C',0,5]]];
let pol='fifo';
const sim=(jobs,pol,q)=>{const J=jobs.map(([n,a,l],i)=>({n,a,l,rem:l,i,first:null,done:null}));const tl=[];let t=0,cur=null,used=0;const Q=[];
  const arrive=t=>J.filter(j=>j.a===t).forEach(j=>Q.push(j));
  arrive(0);
  while(J.some(j=>j.done===null)&&t<1000){
    const ready=J.filter(j=>j.a<=t&&j.done===null);
    let pick=null;
    if(pol==='fifo'||pol==='sjf'){if(cur&&cur.done===null)pick=cur;else if(ready.length)pick=ready.slice().sort((x,y)=>pol==='fifo'?(x.a-y.a||x.i-y.i):(x.l-y.l||x.a-y.a||x.i-y.i))[0];}
    else if(pol==='stcf'){if(ready.length){const m=Math.min(...ready.map(j=>j.rem));pick=cur&&cur.done===null&&cur.rem===m?cur:ready.filter(j=>j.rem===m).sort((x,y)=>x.i-y.i)[0];}}
    else{if(cur&&cur.done===null&&used<q)pick=cur;else{if(cur&&cur.done===null)Q.push(cur);pick=Q.shift()||null;used=0;}}
    if(pick!==cur)used=0;cur=pick;
    if(cur){if(cur.first===null)cur.first=t;cur.rem--;used++;tl.push(cur.n);}else tl.push('');
    t++;arrive(t);
    if(cur&&cur.rem===0){cur.done=t;if(pol==='rr')used=q;}
  }
  return {J,tl};};
const draw=()=>{const wl=+document.getElementById('c7-wl').value,q=+document.getElementById('c7-q').value;document.getElementById('c7-qv').textContent=q+' s';
  const {J,tl}=sim(WL[wl],pol,q);const T=tl.length,x0=60,W=600,k=W/Math.max(T,15);let o='';
  let s=0;for(let i=1;i<=T;i++)if(i===T||tl[i]!==tl[s]){if(tl[s]){const c=tl[s]==='A'?'h':tl[s]==='B'?'b':'g',w=(i-s)*k;
    o+=`<rect class="nd ce ${c}" x="${x0+s*k}" y="30" width="${w}" height="36"/>`;if(w>=14)o+=`<text class="cv" x="${x0+s*k+w/2}" y="53" text-anchor="middle">${tl[s]}</text>`;}s=i;}
  o+=`<text class="nl" x="${x0-10}" y="53" text-anchor="end">CPU</text>`;
  const step=T>40?20:5;for(let t=0;t<=T;t+=step)o+=`<line x1="${x0+t*k}" y1="70" x2="${x0+t*k}" y2="76" stroke="var(--muted)"/><text class="ix" x="${x0+t*k}" y="90" text-anchor="middle">${t}</text>`;
  o+=`<text class="el m" x="${x0+W}" y="104" text-anchor="end">time (s)</text>`;
  if(wl===2)o+=`<line x1="${x0+10*k}" y1="22" x2="${x0+10*k}" y2="30" stroke="var(--red)" stroke-width="2"/><text class="el r" x="${x0+10*k+6}" y="20">B, C arrive</text>`;
  const cols=[['job',40],['arrives',110],['length',190],['first run',280],['done',370],['turnaround',470],['response',580]];
  cols.forEach(([h,x])=>o+=`<text class="el m" x="${x}" y="122" text-anchor="middle">${h}</text>`);
  J.forEach((j,r)=>{const y=146+r*22,v=[j.n,j.a,j.l,j.first,j.done,j.done-j.a,j.first-j.a];cols.forEach(([,x],c)=>o+=`<text class="${c?'el':'nl'}" x="${x}" y="${y}" text-anchor="middle">${v[c]}</text>`);});
  const avg=f=>{const v=J.reduce((s,j)=>s+f(j),0)/J.length;return Number.isInteger(v)?String(v):v.toFixed(2);};
  const ta=avg(j=>j.done-j.a),rs=avg(j=>j.first-j.a);
  o+=`<line x1="20" y1="${146+3*22-14}" x2="640" y2="${146+3*22-14}" stroke="var(--line)"/>`;
  o+=`<text class="nl" x="40" y="${146+3*22+6}" text-anchor="middle">avg</text><text class="nl r" x="470" y="${146+3*22+6}" text-anchor="middle">${ta}</text><text class="nl r" x="580" y="${146+3*22+6}" text-anchor="middle">${rs}</text>`;
  const sv=document.getElementById('c7-gantt');sv.setAttribute('viewBox','0 0 680 230');sv.innerHTML=o;
  const name={fifo:'FIFO',sjf:'SJF',stcf:'STCF',rr:`RR (slice ${q} s)`}[pol];
  document.getElementById('c7-log').innerHTML=`<b>${name}</b>: average turnaround <b>${ta} s</b>, average response <b>${rs} s</b>.`+(pol==='rr'?' Drag the slice up and watch response get worse while turnaround improves.':pol==='sjf'&&wl===2?' A has already started, so B and C still wait: the convoy is back.':pol==='fifo'&&wl===1?' The convoy effect: B and C queue behind A.':'');
  document.querySelectorAll('[data-c7p]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c7p===pol)));};
document.querySelectorAll('[data-c7p]').forEach(b=>b.addEventListener('click',()=>{pol=b.dataset.c7p;draw();}));
document.getElementById('c7-wl').addEventListener('change',draw);document.getElementById('c7-q').addEventListener('input',draw);
draw();
}

/* Figure 3: amortization */
{
let o='';const x0=150,k=8;
[[1],[5],[10],[50],[100]].forEach(([q],i)=>{const p=100/(q+1),y=16+i*34;
 o+=`<text class="el" x="${x0-12}" y="${y+18}" text-anchor="end">${q} ms slice</text><rect class="nd ce ${q<=5?'h':'b'}" x="${x0}" y="${y}" width="${Math.max(p*k,3)}" height="26"/><text class="el" x="${x0+Math.max(p*k,3)+8}" y="${y+18}">${p<10?p.toFixed(1):Math.round(p)}% switching</text>`;});
o+=`<text class="el m" x="${x0}" y="200">context switch costs 1 ms; share of CPU time spent switching</text>`;
const sv=document.getElementById('c7-amort');sv.setAttribute('viewBox','0 0 700 210');sv.innerHTML=o;
}

/* Figure 4: overlap of I/O */
{
let o='';const x0=110,k=3.4;
const seg=(y,a,b,l,c)=>{o+=`<rect class="nd ce ${c}" x="${x0+a*k}" y="${y}" width="${(b-a)*k}" height="26"/>`;if(l)o+=`<text class="cv" x="${x0+(a+b)/2*k}" y="${y+18}" text-anchor="middle">${l}</text>`;};
const panel=(y0,title,cpu,disk,end)=>{o+=`<text class="nl" x="${x0}" y="${y0}">${title}</text>`;
 o+=`<text class="el" x="${x0-10}" y="${y0+28}" text-anchor="end">CPU</text><text class="el" x="${x0-10}" y="${y0+60}" text-anchor="end">disk</text>`;
 cpu.forEach(([a,b,l])=>seg(y0+10,a,b,l,l==='A'?'h':'b'));disk.forEach(([a,b])=>seg(y0+42,a,b,'I/O','g'));
 o+=`<text class="el r" x="${x0+end*k+8}" y="${y0+28}">done at ${end}</text>`;};
const io=[[10,20],[30,40],[50,60],[70,80]];
panel(20,'A then B: the CPU idles during each I/O',[[0,10,'A'],[20,30,'A'],[40,50,'A'],[60,70,'A'],[80,90,'A'],[90,140,'B']],io,140);
panel(110,'Bursts as jobs: B fills the gaps',[[0,10,'A'],[10,20,'B'],[20,30,'A'],[30,40,'B'],[40,50,'A'],[50,60,'B'],[60,70,'A'],[70,80,'B'],[80,90,'A'],[90,100,'B']],io,100);
for(let t=0;t<=140;t+=20)o+=`<text class="ix" x="${x0+t*k}" y="212" text-anchor="middle">${t}</text>`;
o+=`<text class="el m" x="${x0+140*k}" y="228" text-anchor="end">time (ms)</text>`;
const sv=document.getElementById('c7-io');sv.setAttribute('viewBox','0 0 700 236');sv.innerHTML=o;
}
