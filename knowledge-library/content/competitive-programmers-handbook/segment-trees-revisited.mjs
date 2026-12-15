import { drawDiagram, cellRow, drawGraph } from '../figures.js';

/* Figure 1: lazy segment tree */
{
const A0=[5,8,6,3,2,7,2,6,7,1,7,5,6,2,3,2],n=16;let s,z,vis,stop,pushed;const ia=document.getElementById('c28-a'),ib=document.getElementById('c28-b');
const reset=()=>{s=Array(2*n).fill(0);z=Array(2*n).fill(0);A0.forEach((v,i)=>s[n+i]=v);for(let k=n-1;k>=1;k--)s[k]=s[2*k]+s[2*k+1];vis=new Set();stop=new Set();pushed=new Set();};
const push=(k,x,y)=>{if(!z[k]||k>=n)return;s[k]+=z[k]*(y-x+1);z[2*k]+=z[k];z[2*k+1]+=z[k];if(2*k>=n){s[2*k]+=z[2*k];z[2*k]=0;s[2*k+1]+=z[2*k+1];z[2*k+1]=0;}z[k]=0;pushed.add(k);};
const upd=(a,b,u,k,x,y)=>{if(b<x||y<a)return;if(a<=x&&y<=b){stop.add(k);if(k>=n)s[k]+=u;else z[k]+=u;return;}
  vis.add(k);s[k]+=(Math.min(b,y)-Math.max(a,x)+1)*u;const d=(x+y)>>1;upd(a,b,u,2*k,x,d);upd(a,b,u,2*k+1,d+1,y);};
const qry=(a,b,k,x,y)=>{if(b<x||y<a)return 0;if(a<=x&&y<=b){stop.add(k);return s[k]+z[k]*(y-x+1);}vis.add(k);push(k,x,y);const d=(x+y)>>1;return qry(a,b,2*k,x,d)+qry(a,b,2*k+1,d+1,y);};
const truth=()=>{const t=[];const go=(k,x,y,acc)=>{if(k>=n){t[k-n]=s[k]+acc;return;}const d=(x+y)>>1;go(2*k,x,d,acc+z[k]);go(2*k+1,d+1,y,acc+z[k]);};go(1,0,n-1,0);return t;};
const draw=msg=>{const a=Math.min(+ia.value,+ib.value),b=Math.max(+ia.value,+ib.value);document.getElementById('c28-av').textContent=ia.value;document.getElementById('c28-bv').textContent=ib.value;
  let o='';const X=(d,j)=>20+(j+0.5)*640/2**d,Y=d=>18+d*50;
  for(let k=2;k<2*n;k++){const d=Math.floor(Math.log2(k)),j=k-2**d,pd=d-1,pj=j>>1;o+=`<line x1="${X(pd,pj)}" y1="${Y(pd)+24}" x2="${X(d,j)}" y2="${Y(d)}" stroke="var(--muted)" stroke-width="1"/>`;}
  for(let k=1;k<2*n;k++){const d=Math.floor(Math.log2(k)),j=k-2**d,w=k>=n?34:d===3?58:62,cl=stop.has(k)?'h':vis.has(k)?'b':'';
    o+=`<rect class="nd ce ${cl}" x="${X(d,j)-w/2}" y="${Y(d)}" width="${w}" height="24" rx="4"/>`;
    o+=`<text class="el" x="${X(d,j)}" y="${Y(d)+16}" text-anchor="middle" data-appearance="${z[k]?'fill-red bold':''}">${k>=n?s[k]:s[k]+'/'+z[k]}</text>`;}
  const T=truth();o+=`<text class="el m" x="20" y="${Y(4)+52}">actual array values (pending tags applied):</text>`;
  o+=cellRow(20,Y(4)+60,T,{w:40,h:28,idx:false,cls:(v,i)=>i>=a&&i<=b?'b':''});
  const sv=document.getElementById('c28-lazy');sv.setAttribute('viewBox','0 0 680 '+(Y(4)+100));sv.innerHTML=o;
  if(msg!==undefined)document.getElementById('c28-log').innerHTML=msg;};
document.getElementById('c28-add').addEventListener('click',()=>{const a=Math.min(+ia.value,+ib.value),b=Math.max(+ia.value,+ib.value);vis=new Set();stop=new Set();pushed=new Set();upd(a,b,2,1,0,n-1);
  draw(`Added 2 to [${a}, ${b}]: ${vis.size} partially covered node${vis.size===1?'':'s'} (blue) had their sums raised, and the walk stopped at ${stop.size} fully covered node${stop.size===1?'':'s'} (red), which got the lazy tag instead of updating their subtrees. Root sum now <b>${s[1]+z[1]*n}</b>.`);});
document.getElementById('c28-sum').addEventListener('click',()=>{const a=Math.min(+ia.value,+ib.value),b=Math.max(+ia.value,+ib.value);vis=new Set();stop=new Set();pushed=new Set();const v=qry(a,b,1,0,n-1);
  draw(`sum(${a}, ${b}) = <b>${v}</b>, taken from ${stop.size} fully covered node${stop.size===1?'':'s'} (red)`+(pushed.size?`; ${pushed.size} lazy tag${pushed.size===1?' was':'s were'} pushed down on the way.`:'; no tags needed pushing.'));});
document.getElementById('c28-reset').addEventListener('click',()=>{reset();draw('The book\'s array with all tags 0 (s/z = sum / pending addition). The default range [5, 13] is the book\'s update.');});
[ia,ib].forEach(el=>el.addEventListener('input',()=>draw()));
reset();draw('The book\'s array with all tags 0 (s/z = sum / pending addition). The default range [5, 13] is the book\'s update.');
}

/* Figure 2: sparse tree */
drawDiagram('c28-sparse',{w:680,h:270,
 nodes:[{id:'r',x:340,y:30,h:32,label:'[0, 15]'},{id:'l',x:190,y:85,h:32,label:'[0, 7]'},{id:'R',x:490,y:85,h:32,label:'[8, 15]'},
  {id:'a',x:120,y:140,h:32,label:'[0, 3]'},{id:'b',x:420,y:140,h:32,label:'[8, 11]'},{id:'c',x:160,y:195,h:32,label:'[2, 3]'},{id:'d',x:460,y:195,h:32,label:'[10, 11]'},
  {id:'e',x:200,y:248,h:32,label:'[3]',hl:1},{id:'f',x:500,y:248,h:32,label:'[10]',hl:1}],
 edges:[{from:'r',fs:'b',to:'l',ts:'t'},{from:'r',fs:'b',to:'R',ts:'t'},{from:'l',fs:'b',to:'a',ts:'t'},{from:'R',fs:'b',to:'b',ts:'t'},{from:'a',fs:'b',to:'c',ts:'t'},{from:'b',fs:'b',to:'d',ts:'t'},{from:'c',fs:'b',to:'e',ts:'t'},{from:'d',fs:'b',to:'f',ts:'t'}],
 notes:[{x:600,y:200,text:'9 nodes instead of 31;',a:'middle'},{x:600,y:218,text:'missing children = zeros',a:'middle'}]});

/* Figure 3: persistent tree */
{
const N={L1:[60,210,'3',1],L2:[140,210,'1',1],L3:[220,210,'4',1],L4:[300,210,'1',1],B1:[100,130,'4',1],C1:[260,130,'5',1],R1:[180,50,'9',1],
  L2b:[400,210,'5',2],B2:[380,130,'8',2],R2:[450,50,'13',2],L4b:[620,210,'9',3],C3:[590,130,'13',3],R3:[640,50,'21',3]};
const E=[['R1','B1'],['R1','C1'],['B1','L1'],['B1','L2'],['C1','L3'],['C1','L4'],['R2','B2'],['R2','C1'],['B2','L1'],['B2','L2b'],['R3','B2'],['R3','C3'],['C3','L3'],['C3','L4b']];
let ver=3;
const draw=()=>{const reach=new Set(),st=['R'+ver];while(st.length){const v=st.pop();if(reach.has(v))continue;reach.add(v);E.forEach(([a,b])=>{if(a===v)st.push(b);});}
  drawGraph('c28-pers',{w:700,h:250,r:18,nodes:Object.entries(N).map(([id,[x,y,l,v]])=>({id,x,y,label:l,r:18,cls:reach.has(id)?(v===ver?'h':'b'):'g',sub:id.startsWith('R')?'v'+v:undefined,sy:-28,sc:v===ver?'r':'m'})),
    edges:E.map(([a,b])=>({a,b,dir:1,cls:reach.has(a)&&reach.has(b)?(N[a][3]===ver?'r':'b'):'g'}))});
  const own=Object.entries(N).filter(([,v])=>v[3]===ver).length,tot=reach.size;
  document.getElementById('c28-plog').innerHTML=`Version ${ver}: ${tot} nodes reachable from its root, of which ${own} (red) were created by this version${ver>1?` and ${tot-own} (blue) are shared with earlier versions`:''}. Leaf values: ${[...reach].filter(v=>v.startsWith('L')).sort((p,q)=>+p[1]-+q[1]).map(v=>N[v][2]).join(', ')}; root sum ${N['R'+ver][2]}.`;
  document.querySelectorAll('[data-c28v]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c28v===ver)));};
document.querySelectorAll('[data-c28v]').forEach(b=>b.addEventListener('click',()=>{ver=+b.dataset.c28v;draw();}));
draw();
}
