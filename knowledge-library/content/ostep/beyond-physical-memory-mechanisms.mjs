import { drawSeq } from '../figures.js';

/* Figure 1: swap */
{
let o='';const mem=[['Proc 0','VPN 0','h'],['Proc 1','VPN 2','b'],['Proc 1','VPN 3','b'],['Proc 2','VPN 0','g']];
const sw=[['Proc 0','VPN 1','h'],['Proc 0','VPN 2','h'],['free','',''],['Proc 1','VPN 0','b'],['Proc 1','VPN 1','b'],['Proc 3','VPN 0','k'],['Proc 2','VPN 1','g'],['Proc 3','VPN 1','k']];
const cell=(x,y,[p,v,c],lab)=>{o+=`<rect class="nd ce ${c}" x="${x}" y="${y}" width="76" height="46"/><text class="el" x="${x+38}" y="${y+20}" text-anchor="middle"${c==='k'?' data-appearance="paper-ink"':''}>${p}</text><text class="el" x="${x+38}" y="${y+36}" text-anchor="middle"${c==='k'?' data-appearance="paper-ink"':''}>${v}</text><text class="ix" x="${x+38}" y="${y-6}" text-anchor="middle">${lab}</text>`;};
o+=`<text class="nl" x="20" y="54">physical memory</text>`;mem.forEach((m,i)=>cell(160+i*80,34,m,'PFN '+i));
o+=`<text class="nl" x="20" y="146">swap space (disk)</text>`;sw.forEach((m,i)=>cell(160+(i%4)*80+(i>=4?0:0),126+Math.floor(i/4)*70,m,'block '+i));
o+=`<text class="el m" x="20" y="260">memory is fast and small; swap is far slower but much larger</text>`;
const sv=document.getElementById('c21-swap');sv.setAttribute('viewBox','0 0 680 272');sv.innerHTML=o;
}

/* Figure 2: sequence */
drawSeq('c21-seq',{w:690,h:380,
 lanes:[{id:'a',x:70,label:'process A'},{id:'h',x:220,label:'hardware'},{id:'o',x:390,label:'OS'},{id:'d',x:530,label:'disk'},{id:'b',x:640,label:'B'}],
 msgs:[{f:'a',t:'h',y:70,label:'load from VPN 9'},{f:'h',t:'o',y:104,label:'page fault',r:1},{f:'o',t:'d',y:170,label:'read block'},{f:'o',t:'b',y:204,label:'run B'},
  {f:'d',t:'o',y:262,label:'interrupt: done'},{f:'o',t:'a',y:344,label:'retry instruction'}],
 marks:[{lane:'o',y:138,text:'find free frame'},{lane:'a',y:204,text:'blocked',r:1},{lane:'o',y:298,text:'PTE: present, PFN'}]});

/* Figure 3: access path */
{
const H='hardware',O='OS',D='disk';
const C=[
 [[H,'TLB lookup: hit',1],[H,'access memory',100]],
 [[H,'TLB lookup: miss',1],[H,'read PTE: valid, present',100],[H,'insert into TLB, retry',1],[H,'TLB hit; access memory',100]],
 [[H,'TLB miss',1],[H,'read PTE: present = 0',100],[H,'raise page fault',500],[O,'handler: find free frame',2000],[D,'read page from swap',5e6],[O,'update PTE, retry',1000],[H,'TLB miss, refill, retry',101],[H,'TLB hit; access memory',100]],
 [[H,'TLB miss',1],[H,'read PTE: present = 0',100],[H,'raise page fault',500],[O,'no free frame: pick victim',3000],[D,'write dirty victim to swap',5e6],[D,'read page from swap',5e6],[O,'update PTEs, retry',1000],[H,'TLB miss, refill, retry',101],[H,'TLB hit; access memory',100]],
 [[H,'TLB miss',1],[H,'read PTE: valid = 0',100],[H,'raise exception',500],[O,'segmentation fault: kill process',5000]]];
let c=0,s=1;
const fmt=ns=>ns>=1e6?(ns/1e6).toFixed(ns>=1e7?0:1)+' ms':ns>=1e3?(ns/1e3).toFixed(0)+' µs':ns+' ns';
const draw=()=>{const S=C[c];let o='';const x0=270,W=320,L=ns=>Math.log10(Math.max(ns,1))/7*W;
  [1,1e3,1e6,1e7].forEach(t=>o+=`<line x1="${x0+L(t)}" y1="18" x2="${x0+L(t)}" y2="${26+S.length*30}" stroke="var(--line)"/><text class="ix" x="${x0+L(t)}" y="14" text-anchor="middle">${fmt(t)}</text>`);
  S.slice(0,s).forEach(([who,t,ns],i)=>{const y=24+i*30,cls=who===H?'g':who===O?'h':'b';o+=`<text class="ix" x="20" y="${y+17}">${who}</text><text class="el" x="84" y="${y+17}">${t}</text><rect class="nd ce ${cls}" x="${x0}" y="${y+4}" width="${Math.max(L(ns),3)}" height="18"/><text class="ix" x="${x0+Math.max(L(ns),3)+6}" y="${y+17}">${fmt(ns)}</text>`;});
  const tot=S.slice(0,s).reduce((a,x)=>a+x[2],0);
  const sv=document.getElementById('c21-path');sv.setAttribute('viewBox',`0 0 680 ${34+9*30}`);sv.innerHTML=o;
  document.getElementById('c21-log').innerHTML=`Step ${s} of ${S.length}. Time so far: <b>${fmt(tot)}</b>${s===S.length?(c===4?'. The access never completes.':`, about ${Math.round(tot/101).toLocaleString('en-US')}× a TLB-hit access.`):'.'}`;
  document.querySelectorAll('[data-c21c]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c21c===c)));};
document.querySelectorAll('[data-c21c]').forEach(b=>b.addEventListener('click',()=>{c=+b.dataset.c21c;s=1;draw();}));
document.getElementById('c21-step').addEventListener('click',()=>{if(s<C[c].length)s++;draw();});
document.getElementById('c21-all').addEventListener('click',()=>{s=C[c].length;draw();});
draw();
}

/* Figure 4: watermarks */
{
let o='';const x0=60,W=580,Y=f=>182-f*5,LW=8,HW=24;let f=28,pts=[],runs=[];
for(let t=0;t<=60;t++){pts.push([t,f]);if(f<LW){runs.push(t);f=HW;pts.push([t,f]);}else f-=1+(t%3===0?1:0);}
o+=`<line x1="${x0}" y1="${Y(LW)}" x2="${x0+W}" y2="${Y(LW)}" stroke="var(--red)" stroke-dasharray="5 4"/><text class="el r" x="${x0+W+4}" y="${Y(LW)+4}">LW</text>`;
o+=`<line x1="${x0}" y1="${Y(HW)}" x2="${x0+W}" y2="${Y(HW)}" stroke="var(--blue)" stroke-dasharray="5 4"/><text class="el" x="${x0+W+4}" y="${Y(HW)+4}">HW</text>`;
o+=`<path d="${pts.map(([t,v],i)=>(i?'L':'M')+(x0+t*W/60)+','+Y(v)).join('')}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
runs.forEach(t=>o+=`<text class="ix" x="${x0+t*W/60}" y="${Y(HW)-8}" text-anchor="middle">daemon</text>`);
o+=`<text class="el m" x="${x0}" y="204">time →</text><text class="el m" x="${x0}" y="18">free pages</text>`;
const sv=document.getElementById('c21-wm');sv.setAttribute('viewBox','0 0 680 212');sv.innerHTML=o;
}
