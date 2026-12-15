import { drawDiagram, svgTxt, arrowDefs } from '../figures.js';

/* Figure 1: MMU */
drawDiagram('c15-mmu',{w:700,h:260,
 groups:[{x:170,y:14,w:340,h:200,label:'MMU (on the CPU)',lx:186,ly:36}],
 nodes:[{id:'va',x:80,y:110,h:44,label:'virtual\naddress'},{id:'chk',x:260,y:110,h:44,label:'VA < bounds?'},{id:'add',x:420,y:110,h:44,label:'VA + base',hl:1},
  {id:'pa',x:610,y:110,h:44,label:'physical\naddress',kind:'store'},{id:'ex',x:260,y:236,h:36,label:'exception → OS handler',kind:'ext'},
  {id:'bnd',x:260,y:58,h:28,label:'bounds register',kind:'ext'},{id:'base',x:420,y:58,h:28,label:'base register',kind:'ext'}],
 edges:[{from:'va',fs:'r',to:'chk',ts:'l'},{from:'chk',fs:'r',to:'add',ts:'l',label:'yes'},{from:'add',fs:'r',to:'pa',ts:'l',label:'to memory'},
  {from:'chk',fs:'b',to:'ex',ts:'t',label:'no',r:1},{from:'bnd',fs:'b',to:'chk',ts:'t',na:1},{from:'base',fs:'b',to:'add',ts:'t',na:1}]});

/* Figure 2: translator */
{
let va=128;
const draw=()=>{const base=+document.getElementById('c15-base').value,bnd=+document.getElementById('c15-bnd').value;
  document.getElementById('c15-bv').textContent=base+' KB';document.getElementById('c15-ndv').textContent=bnd+' KB';
  const B=base*1024,L=bnd*1024,ok=va>=0&&va<L,pa=va+B;let o=arrowDefs('c15-tx');
  const x0=40,W=600,X=a=>x0+a/(64*1024)*W,fmt=a=>a%1024===0?`${a/1024} KB`:a.toLocaleString('en-US');
  o+=`<text class="el m" x="${x0+W}" y="100" text-anchor="end">physical memory, 64 KB</text>`;
  o+=`<rect class="nd ce k" x="${X(0)}" y="30" width="${X(16384)-X(0)}" height="36"/><text class="cv w" x="${X(8192)}" y="53" text-anchor="middle">OS</text>`;
  o+=`<rect class="nd ce" x="${X(16384)}" y="30" width="${X(65536)-X(16384)}" height="36"/>`;
  const end=Math.min(B+L,65536);o+=`<rect class="nd ce b" x="${X(B)}" y="30" width="${X(end)-X(B)}" height="36"/><text class="cv" x="${(X(B)+X(end))/2}" y="53" text-anchor="middle">${X(end)-X(B)>=70?'process':''}</text>`;
  [0,16,32,48,64].forEach(k=>o+=`<text class="ix" x="${X(k*1024)}" y="82" text-anchor="middle">${k} KB</text>`);
  if(ok&&pa<65536)o+=`<line x1="${X(pa)}" y1="24" x2="${X(pa)}" y2="72" stroke="var(--red)" stroke-width="3"/><text class="el r" x="${X(pa)}" y="18" text-anchor="${X(pa)>560?'end':'middle'}">${fmt(pa)}</text>`;
  const row=(y,l,v,cls)=>o+=`<text class="el m" x="200" y="${y}" text-anchor="end">${l}</text><text class="${cls||'nl'}" x="214" y="${y}">${v}</text>`;
  row(128,'virtual address',fmt(va)+(va%1024&&va>=1024?` (${(va/1024).toFixed(2)} KB)`:''));
  row(152,'check: VA < bounds',`${fmt(va)} < ${fmt(L)}?  ${ok?'yes':'NO'}`,ok?'nl':'nl r');
  row(176,'add base',ok?`${fmt(va)} + ${fmt(B)} = ${pa.toLocaleString('en-US')}`:'skipped',ok?'nl':'el m');
  row(200,'result',ok?(pa<65536?`physical ${fmt(pa)}`:'beyond physical memory'):'out-of-bounds exception: the OS will likely kill the process',ok?'nl r':'nl r');
  const sv=document.getElementById('c15-tx');sv.setAttribute('viewBox','0 0 680 214');sv.innerHTML=o;
  document.getElementById('c15-log').innerHTML=ok?`Virtual <b>${fmt(va)}</b> is inside the ${bnd} KB address space, so it becomes physical <b>${pa.toLocaleString('en-US')}</b>.`:`Virtual <b>${fmt(va)}</b> is not below the bounds (${bnd} KB): the hardware raises an exception <b>before</b> touching memory.`;
  document.querySelectorAll('[data-c15v]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c15v===va)));};
document.querySelectorAll('[data-c15v]').forEach(b=>b.addEventListener('click',()=>{va=+b.dataset.c15v;draw();}));
['c15-base','c15-bnd'].forEach(id=>document.getElementById(id).addEventListener('input',draw));
draw();
}

/* Figure 3: static vs dynamic */
{
let o=arrowDefs('c15-static');
o+=`<text class="nl" x="20" y="22">static: the loader rewrites (program placed at 3000)</text>`;
o+=`<rect class="nd ce" x="20" y="36" width="200" height="34"/><text class="cv mono" x="120" y="58" text-anchor="middle">load from 1000</text>`;
o+=`<line class="e" x1="224" y1="53" x2="296" y2="53" marker-end="url(#c15-static-a)"/><text class="el" x="260" y="44" text-anchor="middle">loader</text>`;
o+=`<rect class="nd ce h" x="300" y="36" width="200" height="34"/><text class="cv mono" x="400" y="58" text-anchor="middle">load from 4000</text><text class="el r" x="512" y="58">no protection</text>`;
o+=`<text class="nl" x="20" y="112">dynamic: the instruction is untouched; hardware adds base</text>`;
o+=`<rect class="nd ce" x="20" y="126" width="200" height="34"/><text class="cv mono" x="120" y="148" text-anchor="middle">load from 1000</text>`;
o+=`<line class="e" x1="224" y1="143" x2="296" y2="143" marker-end="url(#c15-static-a)"/><text class="el" x="260" y="134" text-anchor="middle">+ base 3000</text>`;
o+=`<rect class="nd ce b" x="300" y="126" width="200" height="34"/><text class="cv mono" x="400" y="148" text-anchor="middle">physical 4000</text><text class="el" x="512" y="148">checked every access</text>`;
const sv=document.getElementById('c15-static');sv.setAttribute('viewBox','0 0 680 176');sv.innerHTML=o;
}

/* Figure 4: LDE with relocation */
{
const R=[[0,'★ initialize trap table','k'],[1,'remember handlers: syscall,\ntimer, bad access, bad instr','h'],[0,'★ start timer; set up\nprocess table, free list','k'],
 [0,'start A: allocate memory;\n★ set base/bounds; return','k'],[1,'restore regs(A); user mode;\njump to A\'s PC','h'],[2,'A runs: fetch, execute','u'],[1,'translate each address;\ncheck bounds','h'],
 [1,'timer interrupt: kernel\nmode; to handler','h'],[0,'save A incl. base/bounds;\nrestore B; return-from-trap','k'],[2,'B runs … bad load','u'],[1,'out of bounds: kernel\nmode; to handler','h'],[0,'terminate B: free its\nmemory and table entry','k']];
const COLX=[20,250,470],COLW=[220,210,210];let o='';
['OS (kernel mode)','Hardware','Program (user mode)'].forEach((h,i)=>o+=`<text class="nl" x="${COLX[i]+COLW[i]/2}" y="20" text-anchor="middle">${h}</text>`);
R.forEach(([c,t,k],i)=>{const y=32+i*42+(i>=3?18:0);o+=`<rect class="nd ce ${k==='k'?'h':k==='u'?'b':'g'}" x="${COLX[c]}" y="${y}" width="${COLW[c]}" height="36" rx="5"/>`+svgTxt(COLX[c]+COLW[c]/2,y+22,t,'el');});
o+=`<text class="el m" x="340" y="${32+3*42+8}" text-anchor="middle">at run time</text>`;
const sv=document.getElementById('c15-lde');sv.setAttribute('viewBox',`0 0 680 ${32+12*42+24}`);sv.innerHTML=o;
}
