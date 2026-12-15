import { cellRow, drawGraph } from '../figures.js';

/* Figure 1: Euler tour LCA */
const CH={1:[2,3,4],2:[5,6],3:[],4:[7],5:[],6:[8],7:[],8:[]},PAR={};for(const v in CH)CH[v].forEach(u=>PAR[u]=+v);
const DEP={};const dd=(v,d)=>{DEP[v]=d;CH[v].forEach(u=>dd(u,d+1));};dd(1,1);
const TP={1:[340,40],2:[190,110],3:[340,110],4:[490,110],5:[130,180],6:[250,180],7:[490,180],8:[250,250]};
{
const tour=[];const go=v=>{tour.push(v);for(const u of CH[v]){go(u);tour.push(v);}};go(1);
const ia=document.getElementById('c18-a'),ib=document.getElementById('c18-b');
const draw=()=>{const a=Math.max(1,Math.min(8,Math.trunc(+ia.value||1))),b=Math.max(1,Math.min(8,Math.trunc(+ib.value||1)));
  const pa=tour.indexOf(a),pb=tour.indexOf(b),lo=Math.min(pa,pb),hi=Math.max(pa,pb);let m=lo;for(let i=lo;i<=hi;i++)if(DEP[tour[i]]<DEP[tour[m]])m=i;const c=tour[m];
  const path=new Set();for(const s of [a,b]){let v=s;while(v!==c){path.add(Math.min(v,PAR[v])+'-'+Math.max(v,PAR[v]));v=PAR[v];}}
  const nodes=Object.entries(TP).map(([id,[x,y]])=>({id,x,y,label:id,r:19,cls:+id===c?'h':+id===a||+id===b?'b':'',sub:'depth '+DEP[id],sx:0,sy:-27,sc:'m'}));
  const edges=Object.entries(PAR).map(([u,p])=>({a:String(p),b:u,cls:path.has(Math.min(u,p)+'-'+Math.max(u,p))?'r':''}));
  const x0=40,w=40;const extra=`<text class="el m" x="${x0}" y="290">Euler tour: node</text>`+cellRow(x0,312,tour,{w,h:30,idx:true,cls:(v,i)=>i===m?'h':(i===pa||i===pb)?'b':(i>lo&&i<hi)?'':'g'})+
    `<text class="el m" x="${x0}" y="364">depth</text>`+cellRow(x0,370,tour.map(v=>DEP[v]),{w,h:28,idx:false,cls:(v,i)=>i===m?'h':(i>=lo&&i<=hi)?'':'g'});
  drawGraph('c18-lca',{w:680,h:408,r:19,nodes,edges,extra});
  document.getElementById('c18-llog').innerHTML=`Node ${a} first appears at position ${pa}, node ${b} at ${pb}. The shallowest entry between them is node <b>${c}</b> (depth ${DEP[c]}) at position ${m}, so LCA(${a}, ${b}) = ${c}. Distance = ${DEP[a]} + ${DEP[b]} − 2·${DEP[c]} = <b>${DEP[a]+DEP[b]-2*DEP[c]}</b>.`;};
ia.addEventListener('input',draw);ib.addEventListener('input',draw);draw();
}

/* Figure 2: traversal array, subtree and path sums */
{
const C={1:[2,3,4,5],2:[6],3:[],4:[7,8,9],5:[],6:[],7:[],8:[],9:[]},Pp={};for(const v in C)C[v].forEach(u=>Pp[u]=+v);
const V0={1:2,2:3,6:4,3:5,4:3,7:4,8:3,9:1,5:1};let V={...V0},mode='sub',sel=4,last=null;
const P={1:[340,40],2:[160,115],3:[280,115],4:[420,115],5:[560,115],6:[160,190],7:[360,190],8:[420,190],9:[480,190]};
const ord=[],sz={};const go=v=>{ord.push(v);sz[v]=1;C[v].forEach(u=>{go(u);sz[v]+=sz[u];});};go(1);
const box=document.getElementById('c18-nodes');box.innerHTML=[1,2,3,4,5,6,7,8,9].map(i=>`<button class="btn" data-c18n="${i}" data-appearance="square-button">${i}</button>`).join('');
const draw=()=>{const ps={};const pg=(v,s)=>{ps[v]=s+V[v];C[v].forEach(u=>pg(u,ps[v]));};pg(1,0);
  const st=ord.indexOf(sel),en=st+sz[sel]-1;const onPath=new Set();let v=sel;while(v){onPath.add(v);v=Pp[v];}
  const inSub=x=>{const i=ord.indexOf(x);return i>=st&&i<=en;};
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:19,cls:+id===sel?'h':(mode==='sub'?inSub(+id):onPath.has(+id))?'b':'',sub:String(V[id]),sx:27,sy:-14,sc:'b'}));
  const edges=Object.entries(Pp).map(([u,p])=>({a:String(p),b:u,cls:mode==='path'&&onPath.has(+u)?'r':''}));
  const x0=190,w=48,rowCls=(i)=>i>=st&&i<=en?'b':'';
  let extra=`<text class="el" x="${x0-12}" y="${270}" text-anchor="end">node id</text>`+cellRow(x0,250,ord,{w,h:30,idx:true,cls:(x,i)=>mode==='sub'?(i===st?'h':rowCls(i)):(ord[i]===sel?'h':'')});
  extra+=`<text class="el" x="${x0-12}" y="${310}" text-anchor="end">subtree size</text>`+cellRow(x0,290,ord.map(x=>sz[x]),{w,h:30,idx:false,cls:(x,i)=>mode==='sub'&&i===st?'h':''});
  extra+=`<text class="el" x="${x0-12}" y="${350}" text-anchor="end">${mode==='sub'?'value':'path sum'}</text>`+cellRow(x0,330,ord.map(x=>mode==='sub'?V[x]:ps[x]),{w,h:30,idx:false,cls:(x,i)=>mode==='sub'?rowCls(i):(ord[i]===sel?'h':last&&last.lo<=i&&i<=last.hi?'b':'')});
  drawGraph('c18-arr',{w:680,h:376,r:19,nodes,edges,extra});
  const sum=ord.slice(st,en+1).reduce((s,x)=>s+V[x],0);
  document.getElementById('c18-alog').innerHTML=mode==='sub'?`Node ${sel} is at position ${st} with subtree size ${sz[sel]}, so its subtree is positions ${st}–${en}: sum = ${ord.slice(st,en+1).map(x=>V[x]).join(' + ')} = <b>${sum}</b>.`
    :`Path sum from the root to node ${sel} = ${[...onPath].reverse().map(x=>V[x]).join(' + ')} = <b>${ps[sel]}</b>.`+(last?` The last +1 to node ${last.v} raised every path sum in positions ${last.lo}–${last.hi} (its subtree block).`:'');
  box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.c18n===sel)));};
box.querySelectorAll('button').forEach(x=>x.addEventListener('click',()=>{sel=+x.dataset.c18n;draw();}));
document.getElementById('c18-inc').addEventListener('click',()=>{V[sel]++;const st=ord.indexOf(sel);last={v:sel,lo:st,hi:st+sz[sel]-1};draw();});
document.getElementById('c18-rst').addEventListener('click',()=>{V={...V0};last=null;draw();});
document.querySelectorAll('[data-c18m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c18m;if(mode==='path'&&sel===4)sel=7;document.querySelectorAll('[data-c18m]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 3: lifting pointers */
{
const nodes=Object.entries(TP).map(([id,[x,y]])=>({id,x,y,label:id,r:19,cls:id==='2'?'h':id==='5'||id==='8'?'b':id==='6'?'b':'',sub:'depth '+DEP[id],sy:-27,sc:'m'}));
const edges=Object.entries(PAR).map(([u,p])=>({a:String(p),b:u,cls:['8','6','5'].includes(u)?'r':''}));
drawGraph('c18-lift',{w:680,h:290,r:19,nodes,edges,notes:[{x:300,y:262,text:'step 1: lift 8 to depth 3 → node 6',a:'start',r:1},{x:300,y:282,text:'step 2: lift 5 and 6 together → both reach 2',a:'start',r:1}]});
}
