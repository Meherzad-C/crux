import { drawDiagram, cellRow } from '../figures.js';

const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

/* Figure 1: control flow */
drawDiagram('c19-flow',{w:700,h:300,
 nodes:[{id:'va',x:70,y:60,h:40,label:'virtual\naddress'},{id:'tlb',x:240,y:60,h:44,label:'TLB lookup (VPN)',hl:1},
  {id:'prot',x:450,y:60,h:40,label:'access allowed?'},{id:'pa',x:620,y:60,h:44,label:'PFN + offset\n→ memory',kind:'store'},
  {id:'pt',x:240,y:180,h:44,label:'read PTE from\npage table (memory)'},{id:'ins',x:450,y:180,h:40,label:'insert into TLB'},
  {id:'ex',x:240,y:270,h:32,label:'invalid: segfault',kind:'ext'},{id:'pe',x:620,y:180,h:32,label:'protection fault',kind:'ext'}],
 edges:[{from:'va',fs:'r',to:'tlb',ts:'l'},{from:'tlb',fs:'r',to:'prot',ts:'l',label:'hit'},{from:'prot',fs:'r',to:'pa',ts:'l',label:'yes'},
  {from:'tlb',fs:'b',to:'pt',ts:'t',label:'miss',r:1,ls:'l'},{from:'pt',fs:'r',to:'ins',ts:'l',label:'valid'},{from:'ins',fs:'t',to:'tlb',ts:'b',tO:30,label:'retry',ls:'r',mid:120},
  {from:'pt',fs:'b',to:'ex',ts:'t'},{from:'prot',fs:'b',fo:30,to:'pe',ts:'t',label:'no'}]});

/* Figure 2: array on pages */
{
let o='';const x0=30,cw=36;
for(let p=0;p<16;p++){const x=x0+p*cw+Math.floor(p/1)*4;o+=`<rect class="nd ce ${p>=6&&p<=8?'b':''}" x="${x}" y="24" width="${cw}" height="30"/><text class="ix" x="${x+cw/2}" y="18" text-anchor="middle">${p}</text>`;}
o+=`<text class="el m" x="${x0}" y="74">virtual pages 0–15 (16 bytes each); the array occupies parts of pages 6, 7 and 8</text>`;
const X=b=>x0+Math.floor(b/16)*(cw+4)+(b%16)/16*cw;
// zoomed view of pages 6..8
const zx=60,zw=180;
[6,7,8].forEach((p,k)=>{o+=`<text class="nl" x="${zx+k*zw+zw/2-4}" y="102" text-anchor="middle">page ${p}</text>`;for(let off=0;off<16;off+=4){const b=p*16+off,i=(b-100)/4;const x=zx+k*zw+off/16*(zw-8);o+=`<rect class="nd ce ${i>=0&&i<10?'h':'g'}" x="${x}" y="110" width="${(zw-8)/4}" height="32"/><text class="cv" x="${x+(zw-8)/8}" y="131" text-anchor="middle">${i>=0&&i<10?`a[${i}]`:''}</text>`;}});
o+=`<text class="el" x="${zx}" y="166">TLB on the first pass: M H H · M H H H · M H H = 7 hits of 10</text>`;
const sv=document.getElementById('c19-arr');sv.setAttribute('viewBox','0 0 680 176');sv.innerHTML=o;
}

/* Figure 3: TLB simulator */
{
let pol='lru';
const wl=(w,n)=>{const arr=Array.from({length:10},(_,i)=>(100+4*i)>>4);if(w===0)return arr;if(w===1)return arr.concat(arr);if(w===2){const L=[];for(let r=0;r<4;r++)for(let p=0;p<=n;p++)L.push(p);return L;}const R=rng(11);return Array.from({length:24},()=>Math.floor(R()*16));};
const draw=()=>{const w=+document.getElementById('c19-wl').value,n=+document.getElementById('c19-n').value;document.getElementById('c19-nv').textContent=n;
  const S=wl(w,n),R=rng(5);let tlb=[],hits=0;const res=S.map(v=>{const k=tlb.indexOf(v);if(k>=0){hits++;if(pol==='lru'){tlb.splice(k,1);tlb.push(v);}return 'H';}
    if(tlb.length>=n){if(pol==='lru')tlb.shift();else tlb.splice(Math.floor(R()*tlb.length),1);}tlb.push(v);return 'M';});
  let o='';const cw=Math.min(36,640/S.length),x0=20;
  o+=`<text class="el m" x="${x0}" y="16">virtual page of each access</text>`+cellRow(x0,22,S.map(String),{w:cw,h:28,cls:(v,i)=>res[i]==='H'?'b':'h',idx:false});
  o+=cellRow(x0,50,res,{w:cw,h:22,cls:v=>v==='H'?'b':'h',idx:false});
  o+=`<text class="el m" x="${x0}" y="100">TLB at the end (${pol==='lru'?'least recently used first':'arbitrary order'})</text>`+cellRow(x0,106,tlb.map(v=>'VPN '+v),{w:72,h:28,cls:()=>'g',idx:false});
  const rate=Math.round(100*hits/S.length);
  o+=`<text class="nl" x="${x0}" y="164">hit rate: </text><text class="nl r" x="${x0+70}" y="164">${hits} of ${S.length} = ${rate}%</text>`;
  const sv=document.getElementById('c19-sim');sv.setAttribute('viewBox','0 0 680 176');sv.innerHTML=o;
  document.getElementById('c19-log').innerHTML=`H = hit (blue), M = miss (red). `+[`One miss per new page: spatial locality gives 7 hits of 10 even on a cold TLB.`,`The second pass ${n>=3?'hits every time: temporal locality':'still misses, because the TLB can\'t hold all 3 pages'}.`,`${n+1} pages cycled through ${n} entries: ${pol==='lru'?'LRU always evicts exactly the page needed next, so every access misses.':'random eviction sometimes keeps the page needed next.'}`,`Random accesses over 16 pages with ${n} entries: little locality, so a low hit rate. Coverage matters.`][w];
  document.querySelectorAll('[data-c19p]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c19p===pol)));};
document.getElementById('c19-wl').addEventListener('change',draw);document.getElementById('c19-n').addEventListener('input',draw);
document.querySelectorAll('[data-c19p]').forEach(b=>b.addEventListener('click',()=>{pol=b.dataset.c19p;draw();}));
draw();
}

/* Figure 4: MIPS entry */
{
let o='';const row=(y,F)=>{let x=20;F.forEach(([l,n,c])=>{const w=n>2?n*17:Math.max(n*17,40);o+=`<rect class="nd ce ${c}" x="${x}" y="${y}" width="${w}" height="34"/><text class="el" x="${x+w/2}" y="${y+22}" text-anchor="middle">${l}</text>`;x+=w;});};
row(24,[['VPN (19 bits)',19,'h'],['G',1,'b'],['unused',4,''],['ASID (8)',8,'b']]);
row(80,[['PFN (24 bits)',24,'h'],['C (3)',3,'g'],['D',1,'b'],['V',1,'b']]);
o+=`<text class="el m" x="20" y="134">G = global (ignore ASID), C = coherence (caching), D = dirty, V = valid</text>`;
const sv=document.getElementById('c19-mips');sv.setAttribute('viewBox','0 0 680 144');sv.innerHTML=o;
}
