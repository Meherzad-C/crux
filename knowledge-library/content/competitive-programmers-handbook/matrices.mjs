import { svgTxt, drawGraph } from '../figures.js';

/* Figure 1: matrix multiplication */
{
const A=[[1,4],[3,9],[8,6]],B=[[1,6],[2,9]],AB=A.map(r=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0)));let sel=[1,1];const sv=document.getElementById('c23-mul');
const draw=()=>{const [si,sj]=sel,c=50,ax=170,by=14,y0=124,bx=330;let s='';
  B.forEach((r,i)=>r.forEach((v,j)=>{s+=`<rect class="nd ce ${j===sj?'b':''}" x="${bx+j*c}" y="${by+i*c}" width="${c}" height="${c}"/><text class="cv" x="${bx+j*c+c/2}" y="${by+i*c+c/2+5}" text-anchor="middle">${v}</text>`;}));
  A.forEach((r,i)=>r.forEach((v,j)=>{s+=`<rect class="nd ce ${i===si?'b':''}" x="${ax+j*c}" y="${y0+i*c}" width="${c}" height="${c}"/><text class="cv" x="${ax+j*c+c/2}" y="${y0+i*c+c/2+5}" text-anchor="middle">${v}</text>`;}));
  AB.forEach((r,i)=>r.forEach((v,j)=>{s+=`<rect class="nd ce ${i===si&&j===sj?'h':''}" x="${bx+j*c}" y="${y0+i*c}" width="${c}" height="${c}" data-i="${i}" data-j="${j}" data-appearance="pointer"/><text class="cv" x="${bx+j*c+c/2}" y="${y0+i*c+c/2+5}" text-anchor="middle" data-appearance="ignore-pointer">${v}</text>`;}));
  s+=`<text class="nl" x="${ax-14}" y="${y0+80}" text-anchor="end">A</text><text class="nl" x="${bx+2*c+14}" y="${by+55}">B</text><text class="nl" x="${bx+2*c+14}" y="${y0+80}">AB</text>`;
  const terms=A[si].map((v,k)=>`${v}·${B[k][sj]}`).join(' + ');
  s+=svgTxt(470,y0+40,`AB[${si+1}, ${sj+1}] =\n${terms}\n= ${AB[si][sj]}`,'nl','start');
  sv.setAttribute('viewBox','0 0 680 282');sv.innerHTML=s;
  document.getElementById('c23-mlog').innerHTML=`Row ${si+1} of A times column ${sj+1} of B: ${terms} = <b>${AB[si][sj]}</b>. A is 3 × 2 and B is 2 × 2, so AB is 3 × 2.`;};
sv.addEventListener('click',e=>{const t=e.target.closest('[data-i]');if(t){sel=[+t.dataset.i,+t.dataset.j];draw();}});
draw();
}

/* Figure 2: Fibonacci by matrix power */
{
const sl=document.getElementById('c23-n');
const mul=(P,Q)=>[[P[0][0]*Q[0][0]+P[0][1]*Q[1][0],P[0][0]*Q[0][1]+P[0][1]*Q[1][1]],[P[1][0]*Q[0][0]+P[1][1]*Q[1][0],P[1][0]*Q[0][1]+P[1][1]*Q[1][1]]];
const fmt=v=>v.toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');
const draw=()=>{const n=+sl.value;document.getElementById('c23-nv').textContent=n;
  let R=[[1n,0n],[0n,1n]],P=[[0n,1n],[1n,1n]],j=0,mults=0;const chips=[];
  for(let t=n;t>0;t>>=1,j++){const used=t&1;chips.push([1<<j,used]);if(used){R=mul(R,P);mults++;}if(t>1){P=mul(P,P);mults++;}}
  let s='';
  if(!chips.length)s+=`<text class="el m" x="20" y="38">n = 0: X⁰ is the identity matrix, no multiplications.</text>`;
  chips.forEach(([p,u],i)=>{const x=20+i*90;s+=`<rect class="nd ce ${u?'h':''}" x="${x}" y="16" width="80" height="34" rx="6"/><text class="nl" x="${x+40}" y="38" text-anchor="middle">X^${p}</text>`;});
  if(chips.length)s+=`<text class="el m" x="20" y="72">squarings (red = a 1 bit of n = ${n} = ${n.toString(2)}₂)</text>`;
  s+=`<text class="nl mono" x="20" y="110">X^${n} = [ ${fmt(R[0][0])} , ${fmt(R[0][1])} ]</text><text class="nl mono" x="20" y="136"><tspan x="${20+(' X^'+n+' = ').length*7.8}">[ ${fmt(R[1][0])} , ${fmt(R[1][1])} ]</tspan></text>`;
  s+=`<text class="nl" x="20" y="176" data-appearance="fill-red size-16">f(${n}) = ${fmt(R[0][1])}</text>`;
  const sv=document.getElementById('c23-fib');sv.setAttribute('viewBox','0 0 680 192');sv.innerHTML=s;
  document.getElementById('c23-flog').innerHTML=`f(${n}) = <b>${fmt(R[0][1])}</b>, using ${mults} matrix multiplication${mults===1?'':'s'} instead of ${Math.max(0,n-1)} additions in a loop.`;};
sl.addEventListener('input',draw);draw();
}

/* Figure 3: path counts and (min,+) */
{
const W={'1-4':4,'2-1':2,'2-5':1,'2-6':2,'3-2':4,'4-2':1,'6-3':3,'6-5':2},n=6;const I=Infinity;let mode='cnt';const ks=document.getElementById('c23-k');
const V=[...Array(n)].map((_,i)=>[...Array(n)].map((_,j)=>W[(i+1)+'-'+(j+1)]));
const mulC=(P,Q)=>P.map((r,i)=>Q[0].map((_,j)=>r.reduce((s,v,k)=>s+v*Q[k][j],0)));
const mulM=(P,Q)=>P.map((r,i)=>Q[0].map((_,j)=>Math.min(...r.map((v,k)=>v+Q[k][j]))));
const P={1:[40,50],4:[40,190],2:[150,120],6:[260,50],5:[260,190],3:[375,120]};
const draw=()=>{const k=+ks.value;document.getElementById('c23-kv').textContent=k;
  const base=mode==='cnt'?V.map(r=>r.map(w=>w?1:0)):V.map(r=>r.map(w=>w??I));let M=base;for(let t=1;t<k;t++)M=mode==='cnt'?mulC(M,base):mulM(M,base);
  const x0=482,c=32,y0=42;let extra='';
  for(let j=0;j<n;j++)extra+=`<text class="ix" x="${x0+j*c+c/2}" y="${y0-8}" text-anchor="middle">${j+1}</text>`;
  for(let i=0;i<n;i++){extra+=`<text class="ix" x="${x0-8}" y="${y0+i*c+c/2+4}" text-anchor="end">${i+1}</text>`;
    for(let j=0;j<n;j++){const v=M[i][j],hot=i===1&&j===4;extra+=`<rect class="nd ce ${hot?'h':v&&v!==I?'b':''}" x="${x0+j*c}" y="${y0+i*c}" width="${c}" height="${c}"/><text class="el" x="${x0+j*c+c/2}" y="${y0+i*c+c/2+4}" text-anchor="middle">${v===I?'∞':v}</text>`;}}
  extra+=`<text class="el m" x="${x0}" y="${y0+n*c+18}">V^${k}${mode==='min'?' in (min, +)':''}</text>`;
  drawGraph('c23-paths',{w:690,h:262,r:18,nodes:Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:18,cls:id==='2'?'b':id==='5'?'h':''})),
    edges:Object.entries(W).map(([e,w])=>{const [a,b]=e.split('-');return {a,b,dir:1,label:mode==='min'?String(w):'',lo:e==='2-1'||e==='6-3'?-13:13};}),extra});
  const v=M[1][4];document.getElementById('c23-plog').innerHTML=mode==='cnt'?`V<sup>${k}</sup>[2, 5] = <b>${v}</b>: there ${v===1?'is':'are'} ${v} path${v===1?'':'s'} with exactly ${k} edge${k>1?'s':''} from node 2 to node 5.`:
    (v===I?`No path from 2 to 5 has exactly ${k} edges.`:`The shortest path from 2 to 5 with exactly ${k} edge${k>1?'s':''} has length <b>${v}</b>.`);};
ks.addEventListener('input',draw);
document.querySelectorAll('[data-c23a]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c23a;document.querySelectorAll('[data-c23a]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 4: Kirchhoff */
{
const P={1:[0,0],2:[0,110],3:[110,0],4:[110,110]},E=[[1,2],[1,3],[1,4],[3,4]],nodes=[],edges=[];
const panels=[[30,null,'the graph'],[230,'1-3','tree 1'],[380,'1-4','tree 2'],[530,'3-4','tree 3']];
panels.forEach(([ox,drop,t],g)=>{for(const id in P)nodes.push({id:id+'_'+g,x:ox+P[id][0]*(g?0.9:1),y:30+P[id][1]*(g?0.9:1),label:id,r:16,cls:g?'':'b'});
  E.forEach(([a,b])=>edges.push({a:a+'_'+g,b:b+'_'+g,cls:drop===a+'-'+b?'g':g?'r':''}));});
drawGraph('c23-kir',{w:680,h:250,r:16,nodes,edges,notes:[{x:85,y:172,text:'the graph',c:'b'},{x:280,y:172,text:'tree 1'},{x:430,y:172,text:'tree 2'},{x:580,y:172,text:'tree 3'},
 {x:340,y:222,text:'Laplacian minor det [[1, 0, 0], [0, 2, −1], [0, −1, 2]] = 3 spanning trees',r:1}],extra:`<line x1="190" y1="10" x2="190" y2="160" stroke="var(--line)"/>`});
}
