import { drawDiagram, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: address space */
{
let o=arrowDefs('c23-as');const x=200,w=230;
const R=[[0,1,'page 0: invalid','k'],[1,3,'user code','h'],[3,4.5,'user heap ↓','h'],[4.5,8.5,'',''],[8.5,10,'user stack ↑','b'],[10,11,'trap tables','g'],[11,12,'kernel data','g'],[12,13,'kernel code','g'],[13,14,'kernel heap','g'],[14,17,'unused','']];
const Y=v=>16+v*22;
R.forEach(([a,b,l,c])=>{o+=`<rect class="nd ce ${c}" x="${x}" y="${Y(a)}" width="${w}" height="${Y(b)-Y(a)}"/>`;if(l)o+=`<text class="cv${c==='k'?' w':''}" x="${x+w/2}" y="${(Y(a)+Y(b))/2+5}" text-anchor="middle">${l}</text>`;});
[[0,'0'],[5.5,'2³⁰'],[10,'2³¹'],[14,'2³¹ + 2³⁰'],[17,'2³²']].forEach(([v,l])=>o+=`<text class="ix" x="${x-10}" y="${Y(v)+4}" text-anchor="end">${l}</text>`);
const br=(a,b,l,s)=>{o+=`<path d="M${x+w+10},${Y(a)+2} h8 V${Y(b)-2} h-8" fill="none" stroke="var(--muted)"/><text class="nl" x="${x+w+26}" y="${(Y(a)+Y(b))/2}">${l}</text><text class="el m" x="${x+w+26}" y="${(Y(a)+Y(b))/2+16}">${s}</text>`;};
br(0,5.5,'P0','per process, own page table');br(5.5,10,'P1','per process, own page table');br(10,14,'S','shared: same in every process');
const sv=document.getElementById('c23-as');sv.setAttribute('viewBox','0 0 690 '+(Y(17)+12));sv.innerHTML=o;
}

/* Figure 2: nested translation */
drawDiagram('c23-nest',{w:700,h:250,
 nodes:[{id:'va',x:60,y:60,h:44,label:'P0 virtual\naddress'},{id:'tlb',x:200,y:60,h:40,label:'TLB',hl:1},{id:'pa',x:610,y:60,h:44,label:'data in\nphysical memory',kind:'store'},
  {id:'p0',x:200,y:180,h:44,label:'P0 page table\n(kernel virtual, in S)'},{id:'spt',x:530,y:180,h:44,label:'system page table\n(physical memory)'}],
 edges:[{from:'va',fs:'r',to:'tlb',ts:'l'},{from:'tlb',fs:'r',to:'pa',ts:'l',label:'hit: done'},
  {from:'tlb',fs:'b',to:'p0',ts:'t',label:'miss',r:1,ls:'l'},{from:'p0',fs:'r',fo:-10,to:'spt',ts:'l',tO:-10,label:'where is this PTE?'},
  {from:'spt',fs:'l',fo:10,to:'p0',ts:'r',tO:10,label:'page of PTEs found',ls:'b'},{from:'spt',fs:'t',to:'pa',ts:'b',tO:-30,label:'then the data PTE → frame',ls:'r'}]});

/* Figure 3: PTE */
{
let o='';const F=[['V',1,'b'],['prot (4)',4,'h'],['M',1,'b'],['OS (5)',5,'g'],['PFN (21 bits)',21,'']];let x=20;
F.forEach(([l,n,c])=>{const w=n===1?36:n*18;o+=`<rect class="nd ce ${c}" x="${x}" y="24" width="${w}" height="36"/><text class="el" x="${x+w/2}" y="47" text-anchor="middle">${l}</text>`;x+=w;});
o+=`<text class="ix" x="20" y="18">31</text><text class="ix" x="${x}" y="18" text-anchor="end">0</text><text class="el r" x="20" y="84">no reference bit</text><text class="el m" x="${x}" y="84" text-anchor="end">V = valid, M = modified (dirty)</text>`;
const sv=document.getElementById('c23-pte');sv.setAttribute('viewBox','0 0 680 94');sv.innerHTML=o;
}

/* Figure 4: segmented FIFO */
{
const S=[0,1,2,0,1,3,0,3,1,2,1,0,4,0,1,2],DIRTY=new Set([1,3]),RSS=3;let s=0;
const sim=K=>{let fifo=[],clean=[],dirty=[];const out=[];let writes=0;
  const evict=()=>{const v=fifo.shift();(DIRTY.has(v)?dirty:clean).push(v);while(clean.length+dirty.length>K){if(clean.length&&(!dirty.length||true)){if(clean.length)clean.shift();else{dirty.shift();writes++;}}else{dirty.shift();writes++;}}};
  S.forEach(p=>{let r;if(fifo.includes(p))r='hit';else{let k=clean.indexOf(p);if(k>=0){clean.splice(k,1);r='reclaim';}else if((k=dirty.indexOf(p))>=0){dirty.splice(k,1);r='reclaim';}else r='disk';if(fifo.length>=RSS)evict();fifo.push(p);}
    out.push({p,r,fifo:fifo.slice(),clean:clean.slice(),dirty:dirty.slice()});});
  return {out,writes};};
const lruMiss=n=>{let c=[],m=0;S.forEach(p=>{const k=c.indexOf(p);if(k>=0)c.splice(k,1);else{m++;if(c.length>=n)c.shift();}c.push(p);});return m;};
const fifoMiss=n=>{let c=[],m=0;S.forEach(p=>{if(!c.includes(p)){m++;if(c.length>=n)c.shift();c.push(p);}});return m;};
const draw=()=>{const K=+document.getElementById('c23-k').value;document.getElementById('c23-kv').textContent=K;const {out}=sim(K);s=Math.min(Math.max(s,1),S.length);
  let o='';const cw=38,x0=110;
  o+=`<text class="nl" x="${x0-10}" y="40" text-anchor="end">access</text>`+cellRow(x0,22,S.map(p=>p+(DIRTY.has(p)?'w':'')),{w:cw,h:28,cls:(v,i)=>i<s?'g':'',idx:false});
  o+=`<text class="nl" x="${x0-10}" y="76" text-anchor="end">result</text>`;
  out.slice(0,s).forEach((t,i)=>{const x=x0+i*cw,c=t.r==='hit'?'b':t.r==='reclaim'?'g':'h';o+=`<rect class="nd ce ${c}" x="${x}" y="58" width="${cw}" height="28"/><text class="el" x="${x+cw/2}" y="77" text-anchor="middle">${t.r==='hit'?'hit':t.r==='reclaim'?'recl':'disk'}</text>`;});
  const t=out[s-1];
  const box=(y,l,arr,c)=>{o+=`<text class="nl" x="${x0-10}" y="${y+19}" text-anchor="end">${l}</text>`+(arr.length?cellRow(x0,y,arr.map(String),{w:cw,h:28,cls:()=>c,idx:false}):`<text class="el m" x="${x0}" y="${y+19}">(empty)</text>`);};
  box(104,'P\'s FIFO (RSS 3)',t.fifo,'b');box(140,'clean list',t.clean,'g');box(176,'dirty list',t.dirty,'h');
  const disk=out.slice(0,s).filter(x=>x.r==='disk').length,rec=out.slice(0,s).filter(x=>x.r==='reclaim').length;
  o+=`<text class="el m" x="${x0}" y="230">whole stream, ${RSS+K} frames in total: segmented FIFO ${out.filter(x=>x.r==='disk').length} disk reads · pure FIFO ${fifoMiss(RSS+K)} · LRU ${lruMiss(RSS+K)}</text>`;
  const sv=document.getElementById('c23-sfifo');sv.setAttribute('viewBox','0 0 720 240');sv.innerHTML=o;
  document.getElementById('c23-log').innerHTML=`Access ${s} of ${S.length} (page ${t.p}${DIRTY.has(t.p)?', written':''}): <b>${t.r==='hit'?'hit in the resident set':t.r==='reclaim'?'reclaimed from a second-chance list, no disk I/O':'read from disk'}</b>. So far: ${disk} disk reads, ${rec} reclaims.`;};
document.getElementById('c23-k').addEventListener('input',draw);
document.getElementById('c23-step').addEventListener('click',()=>{s++;draw();});
document.getElementById('c23-all').addEventListener('click',()=>{s=S.length;draw();});
document.getElementById('c23-reset').addEventListener('click',()=>{s=1;draw();});
s=S.length;draw();
}

/* Figure 5: COW */
{
let o=arrowDefs('c23-cow');
const panel=(x0,title,after)=>{o+=`<text class="nl" x="${x0+150}" y="18" text-anchor="middle">${title}</text>`;
  o+=`<rect class="nd ce b" x="${x0}" y="34" width="110" height="30"/><text class="el" x="${x0+55}" y="54" text-anchor="middle">parent PTE</text>`;
  o+=`<rect class="nd ce b" x="${x0}" y="104" width="110" height="30"/><text class="el" x="${x0+55}" y="124" text-anchor="middle">child PTE${after?' (rw)':''}</text>`;
  o+=`<rect class="nd ce ${after?'b':'g'}" x="${x0+190}" y="50" width="110" height="34"/><text class="el" x="${x0+245}" y="72" text-anchor="middle">frame 7 (${after?'parent':'read-only'})</text>`;
  o+=`<line class="e" x1="${x0+112}" y1="49" x2="${x0+186}" y2="64" marker-end="url(#c23-cow-a)"/>`;
  if(!after)o+=`<line class="e" x1="${x0+112}" y1="119" x2="${x0+186}" y2="74" marker-end="url(#c23-cow-a)"/>`;
  else{o+=`<rect class="nd ce h" x="${x0+190}" y="110" width="110" height="34"/><text class="el" x="${x0+245}" y="132" text-anchor="middle">frame 12 (copy)</text><line class="e r" x1="${x0+112}" y1="119" x2="${x0+186}" y2="125" marker-end="url(#c23-cow-r)"/>`;}};
panel(10,'after fork(): one shared copy',false);panel(360,'after the child writes',true);
o+=`<text class="el m" x="10" y="168">both PTEs read-only, so the first write traps</text><text class="el r" x="360" y="168">trap → OS copies the frame → child remapped, writable</text>`;
const sv=document.getElementById('c23-cow');sv.setAttribute('viewBox','0 0 690 178');sv.innerHTML=o;
}
