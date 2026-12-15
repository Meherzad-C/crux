import { drawGraph } from '../figures.js';

/* Figure 1: Ford–Fulkerson */
{
const P={1:[80,140],2:[240,60],3:[420,60],6:[580,140],4:[240,220],5:[420,220]};
const E=[[1,2,5,-14],[1,4,4,14],[4,2,3,14],[2,3,6,-14],[3,5,8,14],[4,5,1,14],[3,6,5,-14],[5,6,2,14]],idx={};E.forEach((e,i)=>idx[e[0]+'-'+e[1]]=i);
const PATHS=[[1,2,3,5,6],[1,4,2,3,6],[1,2,3,6],[1,4,5,3,6]];
const F=[];let f=E.map(()=>0),tot=0;F.push({f:f.slice(),tot,path:null,msg:'No flow yet. Every edge can take its full capacity; every reverse edge has weight 0.'});
const resid=(a,b)=>idx[a+'-'+b]!==undefined?E[idx[a+'-'+b]][2]-f[idx[a+'-'+b]]:f[idx[b+'-'+a]];
PATHS.forEach((p,k)=>{const ws=[];for(let i=0;i+1<p.length;i++)ws.push(resid(p[i],p[i+1]));const x=Math.min(...ws);
  const back=[];for(let i=0;i+1<p.length;i++)if(idx[p[i]+'-'+p[i+1]]===undefined)back.push(p[i]+' → '+p[i+1]);
  F.push({f:f.slice(),tot,path:p,msg:`Augmenting path ${k+1}: ${p.join(' → ')}. Residual weights ${ws.join(', ')}, smallest <b>${x}</b>.`+(back.length?` It uses the <b>reverse</b> edge ${back.join(', ')}, cancelling flow sent earlier.`:'')});
  for(let i=0;i+1<p.length;i++){const a=p[i],b=p[i+1];if(idx[a+'-'+b]!==undefined)f[idx[a+'-'+b]]+=x;else f[idx[b+'-'+a]]-=x;}tot+=x;
  F.push({f:f.slice(),tot,path:p,done:true,msg:`Flow increases by ${x} to <b>${tot}</b>.`});});
F.push({f:f.slice(),tot,cut:true,msg:'No augmenting path remains, so the maximum flow is <b>7</b>. Nodes reachable from 1 through positive residual weights are {1, 2, 4}; the full edges leaving them, 2 → 3 and 4 → 5, form a <b>minimum cut</b> of 6 + 1 = 7.'});
let k=0,view='flow';
const draw=()=>{const s=F[k];const onP=new Set();if(s.path)for(let i=0;i+1<s.path.length;i++){const a=s.path[i],b=s.path[i+1];onP.add(Math.min(a,b)+'-'+Math.max(a,b));}
  const cutE=['2-3','4-5'],A=[1,2,4];
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:20,cls:s.cut&&A.includes(+id)?'b':(id==='1'||id==='6')?'':''}));
  const edges=E.map(([a,b,c,lo],i)=>{const kk=Math.min(a,b)+'-'+Math.max(a,b),fl=s.f[i];
    return {a:String(a),b:String(b),dir:1,lo,cls:s.cut&&cutE.includes(a+'-'+b)?'r':onP.has(kk)?'r':fl>0?'k':'',label:view==='flow'?`${fl}/${c}`:`${c-fl} | ${fl}`};});
  const notes=[{x:20,y:24,text:'source',a:'start',c:'m'},{x:660,y:24,text:'sink',a:'end',c:'m'},{x:20,y:286,text:view==='flow'?'labels: flow / capacity':'labels: forward residual | reverse residual',a:'start',c:'m'},{x:660,y:286,text:`total flow ${s.tot}`,a:'end',r:1}];
  drawGraph('c20-ff',{w:680,h:300,r:20,nodes,edges,notes});
  if(s.cut)document.querySelectorAll('#c20-ff line.ge.r').forEach(l=>l.setAttribute('stroke-dasharray','6 5'));
  document.getElementById('c20-log').innerHTML=s.msg;
  document.getElementById('c20-step').disabled=k>=F.length-1;document.getElementById('c20-back').disabled=k<=0;};
document.getElementById('c20-step').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c20-back').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c20-reset').addEventListener('click',()=>{k=0;draw();});
document.querySelectorAll('[data-c20v]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.c20v;document.querySelectorAll('[data-c20v]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 2: disjoint paths and node splitting */
{
const L={1:[45,120],2:[145,45],4:[145,195],3:[255,45],5:[255,195],6:[340,120]};
const nodes=[],edges=[];
Object.entries(L).forEach(([id,[x,y]])=>nodes.push({id:'a'+id,x,y,label:id,r:19}));
const red=['1-2','2-4','4-3','3-6'],blue=['1-4','4-5','5-6'];
[[1,2],[1,4],[2,4],[4,3],[4,5],[3,6],[5,6]].forEach(([a,b])=>edges.push({a:'a'+a,b:'a'+b,dir:1,cls:red.includes(a+'-'+b)?'r':blue.includes(a+'-'+b)?'b':''}));
const ox=380;Object.entries(L).forEach(([id,[x,y]])=>{if(id==='4'){nodes.push({id:'b4i',x:x+ox-28,y,label:'4in',r:20},{id:'b4o',x:x+ox+42,y,label:'4out',r:20});}else nodes.push({id:'b'+id,x:x+ox+(id==='5'||id==='3'?30:id==='6'?40:0),y,label:id,r:19});});
const m=x=>x==='4'?null:x;
[['1','4i'],['2','4i'],['4o','3'],['4o','5'],['1','2'],['3','6'],['5','6']].forEach(([a,b])=>edges.push({a:'b'+a,b:'b'+b,dir:1,cls:['1-2','2-4i','4o-3','3-6'].includes(a+'-'+b)?'r':''}));
edges.push({a:'b4i',b:'b4o',dir:1,cls:'r',label:'cap 1',lo:16});
drawGraph('c20-disj',{w:780,h:250,r:19,nodes,edges,notes:[{x:190,y:244,text:'2 edge-disjoint paths, both through node 4',c:'m'},{x:590,y:244,text:'node 4 split: maximum flow 1',r:1}],extra:`<line x1="370" y1="10" x2="370" y2="230" stroke="var(--line)"/>`});
document.querySelectorAll('#c20-disj line.ge').forEach(l=>{if(l.getAttribute('x1')>480&&l.getAttribute('x1')<560&&Math.abs(l.getAttribute('y1')-l.getAttribute('y2'))<1)l.setAttribute('stroke-dasharray','5 4');});
}

/* Figure 3: bipartite matching views */
{
const E=[[1,5],[2,7],[3,5],[3,6],[3,8],[4,7]],M=['1-5','2-7','3-8'];let mode='m';
const draw=()=>{const nodes=[],edges=[];const ly=i=>40+(i-1)*62;
  for(let i=1;i<=4;i++)nodes.push({id:String(i),x:220,y:ly(i),label:String(i),r:19,cls:mode==='h'&&(i===2||i===4)?'b':mode==='k'&&i===3?'h':mode==='k'?'b':''});
  for(let i=5;i<=8;i++)nodes.push({id:String(i),x:460,y:ly(i-4),label:String(i),r:19,cls:mode==='h'&&i===7?'h':mode==='k'&&(i===5||i===7)?'h':mode==='k'?'b':''});
  if(mode==='f'){nodes.push({id:'s',x:80,y:133,label:'s',r:19},{id:'t',x:600,y:133,label:'t',r:19});
    for(let i=1;i<=4;i++)edges.push({a:'s',b:String(i),dir:1,cls:i<4?'r':''});for(let i=5;i<=8;i++)edges.push({a:String(i),b:'t',dir:1,cls:i!==6?'r':''});}
  E.forEach(([a,b])=>{const k=a+'-'+b;edges.push({a:String(a),b:String(b),dir:mode==='f'?1:0,cls:(mode==='m'||mode==='f')&&M.includes(k)?'r':mode==='h'&&b===7?'r':''});});
  drawGraph('c20-bip',{w:680,h:270,r:19,nodes,edges,notes:mode==='f'?[]:[{x:220,y:262,text:'left group',c:'m'},{x:460,y:262,text:'right group',c:'m'}]});
  document.getElementById('c20-mlog').innerHTML={g:'Left group {1, 2, 3, 4}, right group {5, 6, 7, 8}; every edge runs between the groups.',
    m:'A maximum matching: 1–5, 2–7, 3–8, so <b>3 pairs</b>. Node 4 is left out: its only partner, 7, is taken.',
    f:'Add a source s and a sink t; every edge has capacity 1. The maximum flow is <b>3</b>, one unit per matched pair (red).',
    h:'Hall\'s condition fails for X = {2, 4}: their only neighbour is 7, so |f(X)| = 1 &lt; 2. <b>No perfect matching</b> exists.',
    k:'A minimum node cover {3, 5, 7} (red) touches every edge with <b>3 nodes</b>, equal to the maximum matching (Kőnig). The blue nodes {1, 2, 4, 6, 8} form a maximum independent set.'}[mode];};
document.querySelectorAll('[data-c20m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c20m;document.querySelectorAll('[data-c20m]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 4: node-disjoint path cover */
{
const D={1:[60,60],2:[175,60],3:[290,60],4:[60,195],5:[175,195],6:[290,195],7:[370,125]};
const E=[[1,2],[2,3],[4,5],[5,6],[1,5],[4,2],[7,3]],red=['1-2','2-3'],blue=['4-5','5-6'],M=['1-2','2-3','4-5','5-6'];
const nodes=Object.entries(D).map(([id,[x,y]])=>({id:'d'+id,x,y,label:id,r:19,cls:id==='7'?'h':''}));
const edges=E.map(([a,b])=>({a:'d'+a,b:'d'+b,dir:1,cls:red.includes(a+'-'+b)?'r':blue.includes(a+'-'+b)?'b':'g'}));
for(let i=1;i<=7;i++){nodes.push({id:'L'+i,x:500,y:22+(i-1)*33,label:String(i),r:13},{id:'R'+i,x:650,y:22+(i-1)*33,label:String(i),r:13});}
E.forEach(([a,b])=>edges.push({a:'L'+a,b:'R'+b,cls:M.includes(a+'-'+b)?'r':''}));
drawGraph('c20-pc',{w:720,h:262,r:19,nodes,edges,notes:[{x:500,y:256,text:'left copy',c:'m'},{x:650,y:256,text:'right copy',c:'m'},{x:210,y:256,text:'3 paths = 7 nodes − 4 matched edges',r:1}],
 extra:`<line x1="440" y1="8" x2="440" y2="240" stroke="var(--line)"/>`});
}
