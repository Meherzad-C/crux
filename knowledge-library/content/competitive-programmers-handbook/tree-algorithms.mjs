import { cellRow, drawGraph } from '../figures.js';

/* Figure 1: tree DP values */
{
const ch={1:[2,3,4],2:[5,6],3:[],4:[7],5:[],6:[8],7:[],8:[]},par={};for(const v in ch)ch[v].forEach(u=>par[u]=+v);
const P={1:[330,40],2:[170,115],3:[330,115],4:[490,115],5:[105,190],6:[235,190],7:[490,190],8:[235,265]};
const size={},leaf={},mx={},best2={};
const go=v=>{size[v]=1;const d=[];for(const u of ch[v]){go(u);size[v]+=size[u];d.push(leaf[u]);}d.sort((a,b)=>b-a);leaf[v]=d.length?d[0]+1:0;mx[v]=d.length>=2?d[0]+d[1]+2:d.length?d[0]+1:0;};go(1);
const top=+Object.keys(mx).reduce((a,b)=>mx[b]>mx[a]?b:a);
const pathDown=v=>{const p=[v];while(ch[v].length){v=ch[v].reduce((a,b)=>leaf[b]>leaf[a]?b:a);p.push(v);}return p;};
const kids=ch[top].slice().sort((a,b)=>leaf[b]-leaf[a]),dpath=new Set();
[...pathDown(kids[0]),top,...(kids[1]?pathDown(kids[1]):[])].reduce((a,b)=>{if(a)dpath.add(Math.min(a,b)+'-'+Math.max(a,b));return b;},0);
let mode='size';
const draw=()=>{const val=mode==='size'?size:mode==='leaf'?leaf:mx;
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:19,cls:mode==='max'&&+id===top?'h':'',sub:String(val[id]),sx:32,sy:5,sc:mode==='max'&&+id===top?'r':'b'}));
  const edges=Object.entries(par).map(([u,p])=>({a:String(p),b:u,cls:mode==='max'&&dpath.has(Math.min(p,u)+'-'+Math.max(p,u))?'r':''}));
  drawGraph('c14-dp',{w:680,h:290,r:19,nodes,edges});
  document.getElementById('c14-dlog').innerHTML={size:'Each blue number is the size of that node\'s subtree: 1 plus its children\'s sizes. The root\'s subtree is the whole tree, 8 nodes.',
    leaf:'Longest path from each node down to a leaf: 0 at a leaf, otherwise 1 plus the largest value among its children.',
    max:`Longest path whose highest point is the node: the two deepest children's values plus 2. The maximum, <b>${mx[top]}</b> at node ${top}, is the diameter (red path).`}[mode];};
document.querySelectorAll('[data-c14v]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c14v;document.querySelectorAll('[data-c14v]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 2: diameter by two searches */
{
const E=[[1,2],[1,3],[1,4],[2,5],[2,6],[4,7]],adj={};for(let i=1;i<=7;i++)adj[i]=[];E.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});
const P={5:[70,60],6:[80,195],2:[200,128],1:[330,128],3:[330,240],4:[460,128],7:[590,128]};
const bfs=s=>{const d={[s]:0},par={},q=[s];while(q.length){const v=q.shift();for(const u of adj[v])if(d[u]===undefined){d[u]=d[v]+1;par[u]=v;q.push(u);}}return {d,par};};
const far=d=>+Object.keys(d).reduce((a,b)=>d[b]>d[a]?b:a);
let a=3,ph=0;
const box=document.getElementById('c14-starts');box.innerHTML=[1,2,3,4,5,6,7].map(i=>`<button class="btn" data-c14s="${i}" data-appearance="square-button">${i}</button>`).join('');
const draw=()=>{let d={},b=null,c=null,path=new Set(),src=a;
  if(ph>=1){const r=bfs(a);d=r.d;b=far(d);}
  if(ph>=2){const r=bfs(b);d=r.d;c=far(d);src=b;let v=c;while(v!==b){const p=r.par[v];path.add(Math.min(p,v)+'-'+Math.max(p,v));v=p;}}
  const nodes=Object.entries(P).map(([id,[x,y]])=>{id=+id;const tag=id===a&&ph<2?'a':id===b&&ph>=1?'b':id===c?'c':'';
    return {id:String(id),x,y,label:String(id),r:19,cls:id===src&&ph?'b':(id===b&&ph===1)||id===c?'h':id===a&&!ph?'b':'',sub:(d[id]!==undefined?'d='+d[id]:'')+(tag?(d[id]!==undefined?' · ':'')+tag:''),sy:-30,sc:tag?'r':'m'};});
  drawGraph('c14-diam',{w:680,h:270,r:19,nodes,edges:E.map(([x,y])=>({a:String(x),b:String(y),cls:path.has(Math.min(x,y)+'-'+Math.max(x,y))?'r':''}))});
  document.getElementById('c14-dmlog').innerHTML=ph===0?`Start node a = ${a}. Press "Next search" to find the node farthest from it.`:ph===1?`Search 1 from a = ${a}: the farthest node is <b>b = ${b}</b>, at distance ${d[b]}.`:`Search 2 from b = ${b}: the farthest node is <b>c = ${c}</b>, at distance ${d[c]}. The diameter is <b>${d[c]}</b> (red path).`;
  document.getElementById('c14-dstep').disabled=ph>=2;box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.c14s===a)));};
box.querySelectorAll('button').forEach(x=>x.addEventListener('click',()=>{a=+x.dataset.c14s;ph=0;draw();}));
document.getElementById('c14-dstep').addEventListener('click',()=>{if(ph<2)ph++;draw();});
draw();
}

/* Figure 3: all longest paths */
{
const E=[[1,2],[1,3],[1,4],[2,5],[2,6]],adj={};for(let i=1;i<=6;i++)adj[i]=[];E.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});
const best={};for(let s=1;s<=6;s++){const d={[s]:0},q=[s];while(q.length){const v=q.shift();for(const u of adj[v])if(d[u]===undefined){d[u]=d[v]+1;q.push(u);}}best[s]=Math.max(...Object.values(d));}
const down={3:0,4:0,5:0,6:0,2:1,1:2};
const P={1:[330,44],2:[200,128],3:[330,128],4:[460,128],5:[140,212],6:[260,212]};
const red=new Set(['1-3','1-2','2-6']);
drawGraph('c14-all',{w:680,h:262,r:19,nodes:Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:19,cls:id==='3'?'h':'',sub:`down ${down[id]} · best ${best[id]}`,sy:+id===1?-28:36,sc:id==='3'?'r':'m'})),
 edges:E.map(([a,b])=>({a:String(a),b:String(b),cls:red.has(a+'-'+b)?'r':''}))});
}

/* Figure 4: binary tree orders */
{
const L={1:2,2:4,5:6},R={1:3,2:5,3:7},P={1:[330,40],2:[200,105],3:[460,105],4:[130,175],5:[270,175],7:[530,175],6:[220,245]};
const ord=t=>{const o=[];const go=v=>{if(!v)return;if(t==='pre')o.push(v);go(L[v]);if(t==='in')o.push(v);go(R[v]);if(t==='post')o.push(v);};go(1);return o;};
let t='pre',k=0;
const draw=()=>{const o=ord(t),seen=o.slice(0,k);
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:19,cls:+id===seen[seen.length-1]?'h':seen.includes(+id)?'b':''}));
  const edges=[];for(const v in L)edges.push({a:v,b:String(L[v])});for(const v in R)edges.push({a:v,b:String(R[v])});
  drawGraph('c14-bt',{w:680,h:340,r:19,nodes,edges,
    extra:`<text class="el" x="186" y="313" text-anchor="end">${{pre:'pre-order',in:'in-order',post:'post-order'}[t]}</text>`+cellRow(196,292,o.map((v,i)=>i<k?v:''),{w:44,h:32,idx:false,cls:(v,i)=>i===k-1?'h':i<k?'b':'g'})});
  document.getElementById('c14-olog').innerHTML=k===0?{pre:'Pre-order: process the node, then its left subtree, then its right subtree.',in:'In-order: left subtree, then the node, then the right subtree.',post:'Post-order: left subtree, right subtree, and the node last.'}[t]:
    `Step ${k}: output <b>${o[k-1]}</b>.`+(k===o.length?` Complete: ${o.join(', ')}.`:'');
  document.getElementById('c14-ostep').disabled=k>=o.length;document.getElementById('c14-oall').disabled=k>=o.length;};
document.getElementById('c14-ostep').addEventListener('click',()=>{k++;draw();});
document.getElementById('c14-oall').addEventListener('click',()=>{k=7;draw();});
document.querySelectorAll('[data-c14o]').forEach(b=>b.addEventListener('click',()=>{t=b.dataset.c14o;k=0;document.querySelectorAll('[data-c14o]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 5: pre + post is ambiguous */
{
const n=(id,x,y)=>({id,x,y,label:id.replace(/[a-z]/,''),r:19});
drawGraph('c14-amb',{w:680,h:220,r:19,nodes:[n('1a',200,50),n('2a',130,130),n('1b',480,50),n('2b',550,130)],
 edges:[{a:'1a',b:'2a',label:'left'},{a:'1b',b:'2b',label:'right',lo:-14}],
 notes:[{x:180,y:182,text:'pre [1, 2] · post [2, 1]'},{x:180,y:202,text:'in-order [2, 1]',c:'b'},{x:500,y:182,text:'pre [1, 2] · post [2, 1]'},{x:500,y:202,text:'in-order [1, 2]',c:'b'}],
 extra:`<line x1="340" y1="20" x2="340" y2="200" stroke="var(--line)"/>`});
}
